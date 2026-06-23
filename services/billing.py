import os
import time
from datetime import datetime

"""
RadarAI Billing & Plan System
----------
V2: Session-based with Lemon Squeezy placeholder.
Future: Replace set_user_plan() with Lemon Squeezy webhook logic.
"""

PLANS = {
    "free": 5,
    "pro": 100,
    "unlimited": 10**9,
}


def get_user_plan(session):
    return session.get("plan", "free")


def set_user_plan(session, plan):
    session["plan"] = plan
    session["used"] = 0
    session["upgraded_at"] = datetime.utcnow().isoformat()


def get_user(session):
    """Return the full user object for API responses."""
    return {
        "id": session.get("id", "anon"),
        "plan": get_user_plan(session),
        "used": session.get("used", 0),
        "remaining": remaining(session),
        "upgraded_at": session.get("upgraded_at"),
    }


def check_limit(session):
    plan = get_user_plan(session)
    used = session.get("used", 0)
    return used < PLANS[plan]


# Alias for readability in API code
can_use = check_limit


def increment(session):
    session["used"] = session.get("used", 0) + 1


def remaining(session):
    plan = get_user_plan(session)
    used = session.get("used", 0)
    return max(0, PLANS[plan] - used)
