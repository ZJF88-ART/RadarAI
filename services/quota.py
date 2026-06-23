def check_limit(session):
    """Check if session has remaining free analyses. Limit: 5 per session."""
    count = session.get("count", 0)
    return count < 5


def increment(session):
    """Increment the session analysis counter."""
    session["count"] = session.get("count", 0) + 1


def remaining(session):
    """Return remaining free analyses for the session."""
    used = session.get("count", 0)
    return max(0, 5 - used)
