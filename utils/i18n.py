import json
import os

_I18N_CACHE = {}

def load_lang(lang="en"):
    """Load a language JSON file with caching. Falls back to en on failure."""
    if lang in _I18N_CACHE:
        return _I18N_CACHE[lang]

    path = os.path.join(os.path.dirname(__file__), "..", "i18n", f"{lang}.json")

    try:
        with open(path, "r", encoding="utf-8-sig") as f:
            data = json.load(f)
            _I18N_CACHE[lang] = data
            return data
    except (FileNotFoundError, json.JSONDecodeError):
        en_path = os.path.join(os.path.dirname(__file__), "..", "i18n", "en.json")
        with open(en_path, "r", encoding="utf-8-sig") as f:
            data = json.load(f)
            _I18N_CACHE["en"] = data
            return data


def reload():
    """Clear cache (useful in development)."""
    _I18N_CACHE.clear()
