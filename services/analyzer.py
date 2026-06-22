"""
AI business analysis service.
Uses OpenAI to analyze repos for SaaS potential and monetization.
"""
from openai import OpenAI
from config import Config

SYSTEM_PROMPT = (
    "You are a startup analyst and SaaS expert. "
    "Given a GitHub project, evaluate its commercial potential concisely."
)


def analyze_repo(repo):
    """Analyze one repo for business viability using OpenAI."""
    api_key = Config.OPENAI_API_KEY
    if not api_key:
        return _mock_analysis(repo)

    client = OpenAI(api_key=api_key)

    prompt = f"""
Analyze this open-source project for SaaS / business potential:

**Name:** {repo['name']}
**Description:** {repo.get('description', 'N/A')}
**Stars:** {repo['stars']}
**Language:** {repo.get('language', 'N/A')}

Return a structured analysis as plain text:

1. **What it does** (one short sentence)
2. **SaaS potential** (YES / NO / Maybe — with one-line reasoning)
3. **Monetization idea** (one concrete way to charge for it)
4. **Business score** (1–10, where 10 is most lucrative)
"""

    try:
        res = client.chat.completions.create(
            model=Config.OPENAI_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": prompt},
            ],
            temperature=0.3,
            max_tokens=300,
        )
        return res.choices[0].message.content.strip()
    except Exception as e:
        return f"❌ Analysis failed: {e}"


def _mock_analysis(repo):
    """Fallback analysis when no OPENAI_API_KEY is set."""
    name = repo["name"]
    stars = repo["stars"]
    desc = (repo.get("description") or "").lower()
    lang = repo.get("language") or "Unknown"

    # Basic rule-based mock
    saas_keywords = ["api", "platform", "cloud", "analytics", "monitoring", "saas", "dashboard"]
    is_saas = any(kw in desc for kw in saas_keywords)

    score = min(10, max(1, stars // 2000)) if is_saas else min(5, max(1, stars // 5000))

    lines = [
        f"1. **What it does** — {desc[:80] if desc else 'A tool/utility project'}",
        f"2. **SaaS potential** — {'YES' if is_saas else 'Maybe' if score > 3 else 'NO'}",
        f"3. **Monetization idea** — {'Hosted cloud tier or premium features' if is_saas else 'Sponsorship / consulting / enterprise support'}",
        f"4. **Business score** — {score}/10",
    ]
    return "\n".join(lines)
