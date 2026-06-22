"""
GitHub trending repositories data service.
Fetches popular repos via GitHub Search API with caching support.
"""
import requests
from config import Config
from services.cache import get as cache_get, set as cache_set

CATEGORY_RULES = {
    "AI": [
        "ai", "machine learning", "deep learning", "llm", "gpt", "chatgpt",
        "openai", "neural", "transformer", "pytorch", "tensorflow", "rag",
        "langchain", "agent", "diffusion", "stable diffusion", "ml",
    ],
    "SaaS": [
        "saas", "stripe", "subscription", "billing", "payment", "dashboard",
        "crm", "erp", "project management", "team", "collaboration",
    ],
    "DevTools": [
        "cli", "framework", "library", "sdk", "api", "database", "compiler",
        "ide", "plugin", "extension", "docker", "kubernetes", "devops",
        "testing", "lint", "formatter", "debugger",
    ],
}


def classify_repo(repo):
    text = (repo.get("description") or "") + " " + (repo.get("name") or "")
    text = text.lower()

    for category, keywords in CATEGORY_RULES.items():
        for kw in keywords:
            if kw in text:
                return category
    return "Other"


def get_trending_repos(sort_by="stars", time_range="today"):
    """Fetch trending repos from GitHub Search API, with caching."""
    cache_key = f"trending:{sort_by}:{time_range}"

    cached = cache_get(cache_key)
    if cached:
        return cached

    sort_map = {"today": "stars:>1000", "7d": "stars:>5000", "30d": "stars:>10000"}
    query = sort_map.get(time_range, "stars:>1000")

    headers = {}
    token = Config.GITHUB_TOKEN
    if token:
        headers["Authorization"] = f"Bearer {token}"

    url = "https://api.github.com/search/repositories"
    params = {
        "q": query,
        "sort": "stars",
        "order": "desc",
        "per_page": Config.PER_PAGE,
    }

    res = requests.get(url, params=params, headers=headers)

    if res.status_code != 200:
        raise RuntimeError(f"GitHub API error {res.status_code}: {res.text}")

    items = res.json().get("items", [])
    repos = []

    for r in items:
        repo = {
            "name": r.get("name"),
            "full_name": r.get("full_name"),
            "stars": r.get("stargazers_count", 0),
            "forks": r.get("forks_count", 0),
            "open_issues": r.get("open_issues_count", 0),
            "language": r.get("language"),
            "url": r.get("html_url"),
            "description": r.get("description"),
            "category": classify_repo(r),
            "owner_avatar": (r.get("owner") or {}).get("avatar_url"),
        }
        repos.append(repo)

    cache_set(cache_key, repos, ttl_seconds=900)
    return repos
