import os
import json
import uuid
from flask import Flask, render_template, request, jsonify, session
from dotenv import load_dotenv

from services.github import get_repo, get_trending
from services.ai import analyze_repo
from services.billing import check_limit, can_use, increment, remaining, set_user_plan, get_user_plan, get_user

load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv("SECRET_KEY", "growth-mvp-dev-key")

# === DB: JSON file persistence ===
DB_PATH = os.path.join(os.path.dirname(__file__), "data", "db.json")
DB = {}
HAS_AI = bool(os.getenv("OPENAI_API_KEY"))

def load_db():
    global DB
    try:
        with open(DB_PATH, "r", encoding="utf-8") as f:
            DB = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        DB = {}

def save_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    with open(DB_PATH, "w", encoding="utf-8") as f:
        json.dump(DB, f, ensure_ascii=False, indent=2)

load_db()

@app.context_processor
def inject_globals():
    from datetime import datetime
    return {"current_year": datetime.now().year}

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/analyze", methods=["POST"])
def analyze():
    if not check_limit(session):
        return jsonify({"error": "Free limit reached", "upgrade": True, "plans": ["pro", "unlimited"]}), 403

    repo_url = request.json.get("repo_url", "").strip()
    if not repo_url:
        return jsonify({"error": "repo_url is required"}), 400

    repo_data = get_repo(repo_url)
    if "error" in repo_data:
        return jsonify({"error": repo_data["error"]}), 400

    analysis_text = analyze_repo(repo_data)
    idea_id = str(uuid.uuid4())[:8]

    DB[idea_id] = {
        "repo": repo_url,
        "analysis": analysis_text,
        "name": repo_data.get("name", ""),
        "stars": repo_data.get("stargazers_count", 0),
        "description": repo_data.get("description", ""),
        "language": repo_data.get("language", ""),
    }
    save_db()
    increment(session)

    return jsonify({"id": idea_id, "share_url": "/idea/" + idea_id})

@app.route("/idea/<idea_id>")
def idea(idea_id):
    data = DB.get(idea_id)
    if not data:
        return "Not Found", 404
    lang = request.args.get("lang", "en")
    trending = get_trending()[:4]
    return render_template(
        "idea.html",
        repo=data["repo"],
        analysis=data["analysis"],
        name=data.get("name", ""),
        stars=data.get("stars", 0),
        description=data.get("description", ""),
        language=data.get("language", ""),
        share_url=request.host_url.rstrip("/") + "/idea/" + idea_id,
        lang=lang,
        trending=trending,
    )

@app.route("/trending")
def trending():
    lang = request.args.get("lang", "en")
    return render_template("trending.html", lang=lang)

@app.route("/api/trending")
def api_trending():
    return jsonify(get_trending())

@app.route("/reddit")
def reddit():
    return render_template("reddit.html", domain=request.host_url.rstrip("/"))

@app.route("/api/quota")
def api_quota():
    return jsonify({"remaining": remaining(session), "has_ai": HAS_AI})

@app.route("/api/upgrade", methods=["POST"])
def upgrade():
    data = request.json
    plan = data.get("plan", "free")

    if plan not in ["free", "pro", "unlimited"]:
        return jsonify({"error": "invalid plan"}), 400

    set_user_plan(session, plan)

    return jsonify({
        "success": True,
        "plan": plan,
        "message": "Payment not connected yet — Lemon Squeezy placeholder"
    })


@app.route("/api/me")
def me():
    return jsonify(get_user(session))


@app.route("/api/lemon-webhook", methods=["POST"])
def lemon_webhook():
    """
    Lemon Squeezy webhook placeholder.
    TODO: Verify signature, get customer email, upgrade user plan.
    """
    event = request.json
    print(f"[LemonWebhook] Received: {event.get('type', 'unknown')}")

    # Future: handle subscription_created / subscription_updated
    return jsonify({"status": "ok", "message": "Webhook received (placeholder)"})


@app.route("/api/health")
def health():
    return jsonify({"status": "ok", "ai_enabled": HAS_AI, "stored_ideas": len(DB)})

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "1") == "1"
    print(f"[Growth MVP 2.0] Starting on port {port} | AI: {HAS_AI} | Debug: {debug}")
    app.run(debug=debug, host="0.0.0.0", port=port)

