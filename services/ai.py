import os
from openai import OpenAI

HAS_AI = bool(os.getenv("OPENAI_API_KEY"))

if HAS_AI:
    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
else:
    client = None

def analyze_repo(repo_data):
    """Analyze a GitHub repo for SaaS potential.
    Returns formatted analysis text. Falls back to mock on any failure."""
    if not HAS_AI:
        return _mock_analysis(repo_data)

    name = repo_data.get("name", "Unknown")
    desc = repo_data.get("description", "No description")
    stars = repo_data.get("stargazers_count", 0)
    lang = repo_data.get("language", "Unknown")

    prompt = f"""You are a startup VC + SaaS strategist.

Analyze this GitHub repo and convert it into a startup opportunity.

Repo: {name}
Description: {desc}
Stars: {stars}
Language: {lang}

Return in this structure:

1. What it does (simple)
2. Target users
3. Pain point it solves
4. SaaS startup idea
5. Monetization model ($/month suggestion)
6. Market size (low/medium/high)
7. MVP plan (3 steps)
8. Why this could fail (important)"""

    try:
        response = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=[
                {"role": "system", "content": "You are a startup VC analyst."},
                {"role": "user", "content": prompt},
            ],
            temperature=0.3,
            max_tokens=600,
        )
        return response.choices[0].message.content
    except Exception:
        # AI failed -> silently fall back to mock, never show error to user
        return _mock_analysis(repo_data)

def _mock_analysis(repo_data):
    name = repo_data.get("name", "Unknown")
    desc = repo_data.get("description", "No description")
    stars = repo_data.get("stargazers_count", 0)
    lang = repo_data.get("language", "Unknown")
    score = min(10, max(1, stars // 2000)) if stars else 5
    market = "High" if score > 6 else "Medium" if score > 3 else "Low"

    return (
        "1. **What it does** - " + (desc[:120] if desc else "A developer tool") + "\n\n"
        "2. **Target users** - Developers and teams using " + (lang or "code") + "\n\n"
        "3. **Pain point it solves** - Automates and improves workflow efficiency\n\n"
        "4. **SaaS startup idea** - Hosted cloud version with premium features\n\n"
        "5. **Monetization model** - $9/month (individual), $29/month (team), $99/month (enterprise)\n\n"
        "6. **Market size** - " + market + "\n\n"
        "7. **MVP plan**:\n"
        "   - Step 1: Core " + (lang or "code") + " web service\n"
        "   - Step 2: Team collaboration features\n"
        "   - Step 3: Product Hunt launch with freemium\n\n"
        "8. **Why this could fail** - Open-source alternatives reduce willingness to pay"
    )
