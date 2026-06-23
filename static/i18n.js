// RadarAI — Frontend i18n engine
// Usage: data-i18n="key" for text, data-i18n-placeholder="key" for placeholders
let I18N = {};
let LANG = "en";

async function loadI18n(lang) {
    LANG = lang;
    try {
        const res = await fetch("/api/lang?lang=" + lang);
        I18N = await res.json();
    } catch(e) {
        I18N = {};
    }
    applyI18n();
}

function t(key) {
    return I18N[key] || key;
}

function applyI18n() {
    document.querySelectorAll("[data-i18n]").forEach(function(el) {
        var key = el.getAttribute("data-i18n");
        el.innerText = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function(el) {
        var key = el.getAttribute("data-i18n-placeholder");
        el.placeholder = t(key);
    });
}
