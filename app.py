"""
GitHub Radar MVP — Flask main entry point.
"""
from flask import Flask, jsonify, render_template, request
from config import Config
from services.github_service import get_trending_repos
from services.analyzer import analyze_repo
from services.cache import get as cache_get, set as cache_set

app = Flask(__name__)
app.config.from_object(Config)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/repos")
def repos():
    sort_by = request.args.get("sort", "stars")
    time_range = request.args.get("range", "today")

    try:
        data = get_trending_repos(sort_by=sort_by, time_range=time_range)

        # Analyze repos in parallel-like loop (sequential for MVP simplicity)
        for repo in data:
            cache_key = f"analysis:{repo['full_name']}"
            cached = cache_get(cache_key)
            if cached:
                repo["analysis"] = cached
            else:
                analysis = analyze_repo(repo)
                repo["analysis"] = analysis
                cache_set(cache_key, analysis, ttl_seconds=3600 * 24)  # cache analysis for 24h

        return jsonify({"repos": data, "count": len(data)})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/health")
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(debug=Config.DEBUG, host="0.0.0.0", port=Config.PORT)
