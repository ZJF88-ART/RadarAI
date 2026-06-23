import os
import time
import requests

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")

# Simple in-memory cache
_CACHE = {}
_CACHE_TTL = 600  # 10 minutes


def _cached(key, ttl=_CACHE_TTL):
    """Get cached value if not expired."""
    entry = _CACHE.get(key)
    if entry and entry["expires"] > time.time():
        return entry["value"]
    return None


def _set_cache(key, value, ttl=_CACHE_TTL):
    _CACHE[key] = {"value": value, "expires": time.time() + ttl}


def _github_headers():
    headers = {"Accept": "application/vnd.github.v3+json"}
    if GITHUB_TOKEN:
        headers["Authorization"] = f"token {GITHUB_TOKEN}"
    return headers


def get_repo(url):
    """Fetch a single GitHub repo by URL. Returns JSON dict."""
    cached = _cached(f"repo:{url}")
    if cached:
        return cached

    try:
        parts = url.replace("https://github.com/", "").split("/")
        owner, repo_name = parts[0], parts[1]

        r = requests.get(
            f"https://api.github.com/repos/{owner}/{repo_name}",
            headers=_github_headers(),
            timeout=10,
        )

        if r.status_code == 403:
            return {"error": "GitHub API rate limit reached. Try again later."}
        if r.status_code == 404:
            return {"error": "Repository not found. Check the URL."}
        if r.status_code != 200:
            return {"error": f"GitHub API error {r.status_code}"}

        data = r.json()
        _set_cache(f"repo:{url}", data, ttl=120)
        return data
    except requests.Timeout:
        return {"error": "GitHub API timed out. Try again."}
    except Exception as e:
        return {"error": str(e)}


def get_trending():
    """Fetch top trending repos from GitHub Search API."""
    cached = _cached("trending")
    if cached:
        return cached

    try:
        r = requests.get(
            "https://api.github.com/search/repositories",
            params={"q": "stars:>5000", "sort": "stars", "order": "desc", "per_page": 10},
            headers=_github_headers(),
            timeout=10,
        )

        if r.status_code in (403, 429):
            return []

        if r.status_code != 200:
            return []

        items = r.json().get("items", [])
        result = [{
            "full_name": i["full_name"], "name": i["name"],
            "stars": i["stargazers_count"], "url": i["html_url"],
            "description": i.get("description", ""),
            "language": i.get("language", ""),
        } for i in items[:10]]

        _set_cache("trending", result)
        return result
    except Exception:
        return []
