/* GitHub Radar MVP — Frontend App with auth, plan/usage, bilingual */
(() => {
  // ---- Translations ----
  const LANG = {
    zh: {
      title: "🔥 GitHub 热门项目雷达",
      tagline: "热门开源项目 + AI 商业分析",
      rangeToday: "今天",
      range7d: "近 7 天",
      range30d: "近 30 天",
      labelRange: "时间范围",
      labelCat: "分类",
      catAll: "全部",
      refresh: " Refresh",
      loading: "加载中",
      error: "获取失败，请确认服务器是否运行",
      noMatch: "没有匹配该分类的项目",
      noDesc: "暂无描述",
      pending: "分析中",
      stats: (n, total) => `显示 ${n} / ${total} 个热门仓库`,
      footer: "数据来源: GitHub API + OpenAI",
      view: "查看项目",
      analysis: "AI 商业分析",
      loginTitle: "登录",
      loginBtn: "登录",
      registerTitle: "注册",
      registerBtn: "注册",
      noAccount: "没有账号？",
      hasAccount: "已有账号？",
      registerLink: "注册",
      loginLink: "登录",
      logoutBtn: "登出",
      upgradeBtn: "Upgrade to Pro",
      planFree: "免费版",
      planPro: "Pro 🚀",
      usageLeft: (n) => `剩余 ${n} 次分析`,
      usageUnlimited: "无限使用",
      limitTitle: "免费次数已用完 🚀",
      limitDesc: "免费用户可使用 5 次 AI 分析。升级到 Pro 获得无限使用。",
      upgradeTitle: "🚀 Upgrade to Pro",
      perk1: "✅ 无限 AI 分析次数",
      perk2: "✅ 优先数据更新",
      perk3: "✅ 未来更多 Pro 功能",
      comingSoon: "🔜 支付系统即将上线",
      contactAdmin: "联系管理员：24254430722@qq.com",
      requestUpgradeBtn: "申请手动升级（免费）",
      laterBtn: "稍后再说",
      upgradeSuccess: "已升级到 Pro！刷新页面生效",
      loginRequired: "请先登录",
    },
    en: {
      title: "🔥 Trending Open Source Radar",
      tagline: "Trending open-source projects + AI business analysis",
      rangeToday: "Today",
      range7d: "Last 7 days",
      range30d: "Last 30 days",
      labelRange: "Time range",
      labelCat: "Category",
      catAll: "All",
      refresh: " Refresh",
      loading: "Loading trending repos",
      error: "Failed to fetch repos. Is the server running?",
      noMatch: "No repos match this category.",
      noDesc: "No description.",
      pending: "Analysis pending",
      stats: (n, total) => `Showing ${n} of ${total} trending repos`,
      footer: "Powered by GitHub API + OpenAI",
      view: "View",
      analysis: "AI Analysis",
      loginTitle: "Login",
      loginBtn: "Login",
      registerTitle: "Register",
      registerBtn: "Register",
      noAccount: "No account?",
      hasAccount: "Already have an account?",
      registerLink: "Register",
      loginLink: "Login",
      logoutBtn: "Logout",
      upgradeBtn: "Upgrade to Pro",
      planFree: "Free",
      planPro: "Pro 🚀",
      usageLeft: (n) => `${n} analyses left`,
      usageUnlimited: "Unlimited",
      limitTitle: "Free limit reached 🚀",
      limitDesc: "Free users get 5 AI analyses. Upgrade to Pro for unlimited access.",
      upgradeTitle: "🚀 Upgrade to Pro",
      perk1: "✅ Unlimited AI analyses",
      perk2: "✅ Priority data updates",
      perk3: "✅ Future Pro features",
      comingSoon: "🔜 Payment system coming soon",
      contactAdmin: "Contact admin: 24254430722@qq.com",
      requestUpgradeBtn: "Request manual upgrade (free)",
      laterBtn: "Later",
      upgradeSuccess: "Upgraded to Pro! Refresh to see changes",
      loginRequired: "Please login first",
    },
  };

  let currentLang = "zh";

  // ---- DOM refs ----
  const listEl = document.getElementById("list");
  const loadingEl = document.getElementById("loading");
  const errorEl = document.getElementById("error");
  const statsEl = document.getElementById("stats-bar");
  const rangeSelect = document.getElementById("range-select");
  const catFilter = document.getElementById("cat-filter");
  const refreshBtn = document.getElementById("refresh-btn");
  const userArea = document.getElementById("user-area");
  const guestArea = document.getElementById("guest-area");
  const planBar = document.getElementById("plan-bar");
  const planBadge = document.getElementById("plan-badge");
  const usageText = document.getElementById("usage-text");
  const upgradeBtn = document.getElementById("upgrade-btn");
  const userBadge = document.getElementById("user-badge");
  const userEmail = document.getElementById("user-email");
  const limitOverlay = document.getElementById("limit-overlay");
  const toastEl = document.getElementById("toast");

  // Auth modal
  const authModal = document.getElementById("auth-modal");
  const authLogin = document.getElementById("auth-login");
  const authRegister = document.getElementById("auth-register");
  const loginEmail = document.getElementById("login-email");
  const loginPassword = document.getElementById("login-password");
  const loginError = document.getElementById("login-error");
  const regEmail = document.getElementById("reg-email");
  const regPassword = document.getElementById("reg-password");
  const regError = document.getElementById("reg-error");

  // Upgrade modal
  const upgradeModal = document.getElementById("upgrade-modal");

  // Static i18n elements
  const titleEl = document.getElementById("title");
  const taglineEl = document.getElementById("tagline");
  const labelRange = document.getElementById("label-range");
  const labelCat = document.getElementById("label-cat");
  const footerText = document.getElementById("footer-text");
  const rangeOpts = {
    today: rangeSelect.querySelector('[value="today"]'),
    "7d": rangeSelect.querySelector('[value="7d"]'),
    "30d": rangeSelect.querySelector('[value="30d"]'),
  };
  const catOptAll = catFilter.querySelector('[value="all"]');

  let currentRepos = [];
  let currentUser = null;

  // ---- i18n helpers ----
  function tr(key) {
    const val = LANG[currentLang][key];
    return typeof val === "function" ? val : val;
  }

  function updateStaticText() {
    document.documentElement.lang = currentLang === "zh" ? "zh" : "en";
    titleEl.innerText = tr("title");
    taglineEl.innerText = tr("tagline");
    labelRange.innerText = tr("labelRange");
    labelCat.innerText = tr("labelCat");
    refreshBtn.textContent = tr("refresh");
    loadingEl.textContent = tr("loading");
    footerText.innerText = tr("footer");
    if (rangeOpts.today) rangeOpts.today.textContent = tr("rangeToday");
    if (rangeOpts["7d"]) rangeOpts["7d"].textContent = tr("range7d");
    if (rangeOpts["30d"]) rangeOpts["30d"].textContent = tr("range30d");
    if (catOptAll) catOptAll.textContent = tr("catAll");
  }

  function updateAuthText() {
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (LANG[currentLang][key]) {
        el.textContent = LANG[currentLang][key];
      }
    });
    upgradeBtn.textContent = tr("upgradeBtn");
  }

  // ---- Toast ----
  function showToast(msg, duration) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    setTimeout(() => toastEl.classList.add("hidden"), duration || 3000);
  }

  // ---- Auth ----
  function showAuth(mode) {
    authModal.classList.remove("hidden");
    authLogin.classList.toggle("hidden", mode !== "login");
    authRegister.classList.toggle("hidden", mode !== "register");
    loginError.classList.add("hidden");
    regError.classList.add("hidden");
  }

  function hideAuth() {
    authModal.classList.add("hidden");
  }

  async function login() {
    const email = loginEmail.value.trim();
    const password = loginPassword.value.trim();
    loginError.classList.add("hidden");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({email, password}),
      });
      const json = await res.json();
      if (json.ok) {
        hideAuth();
        await fetchUser();
      } else {
        loginError.textContent = json.error;
        loginError.classList.remove("hidden");
      }
    } catch {
      loginError.textContent = "Network error";
      loginError.classList.remove("hidden");
    }
  }

  async function register() {
    const email = regEmail.value.trim();
    const password = regPassword.value.trim();
    regError.classList.add("hidden");
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({email, password}),
      });
      const json = await res.json();
      if (json.ok) {
        regEmail.value = "";
        regPassword.value = "";
        loginEmail.value = email;
        loginPassword.value = password;
        await login();
      } else {
        regError.textContent = json.error;
        regError.classList.remove("hidden");
      }
    } catch {
      regError.textContent = "Network error";
      regError.classList.remove("hidden");
    }
  }

  async function logout() {
    await fetch("/api/logout", {method: "POST"});
    currentUser = null;
    renderUser(null);
    currentRepos = [];
    listEl.innerHTML = "";
    statsEl.textContent = "";
  }

  // ---- Upgrade ----
  function showUpgrade() {
    hideLimit();
    upgradeModal.classList.remove("hidden");
  }

  function hideUpgrade() {
    upgradeModal.classList.add("hidden");
  }

  async function requestUpgrade() {
    try {
      const res = await fetch("/api/upgrade", {method: "POST"});
      const json = await res.json();
      hideUpgrade();
      showToast(json.message || "Upgrade success", 4000);
      if (json.ok) await fetchUser();
    } catch {
      showToast("Error", 3000);
    }
  }

  function hideLimit() {
    limitOverlay.classList.add("hidden");
  }

  // ---- User state ----
  async function fetchUser() {
    try {
      const res = await fetch("/api/me");
      if (res.status === 401) {
        renderUser(null);
        return;
      }
      const json = await res.json();
      if (json.user) {
        currentUser = json.user;
        renderUser(json.user);
        fetchRepos();
      } else {
        renderUser(null);
      }
    } catch {
      renderUser(null);
    }
  }

  function renderUser(user) {
    if (user) {
      guestArea.classList.add("hidden");
      userArea.classList.remove("hidden");
      userBadge.textContent = user.plan === "pro" ? "🚀" : "🔓";
      userEmail.textContent = user.email;

      planBar.classList.remove("hidden");
      planBadge.textContent = user.plan === "pro" ? tr("planPro") : tr("planFree");
      planBadge.classList.toggle("plan-badge-pro", user.plan === "pro");
      if (user.usage) {
        usageText.textContent = user.plan === "pro"
          ? tr("usageUnlimited")
          : tr("usageLeft")(user.usage.remaining);
      }
      upgradeBtn.classList.toggle("hidden", user.plan === "pro");
    } else {
      guestArea.classList.remove("hidden");
      userArea.classList.add("hidden");
      planBar.classList.add("hidden");
    }
  }

  // ---- Show / hide ----
  function showLoading() {
    loadingEl.classList.remove("hidden");
    errorEl.classList.add("hidden");
    listEl.innerHTML = "";
  }

  function hideLoading() {
    loadingEl.classList.add("hidden");
  }

  function showError(msg) {
    errorEl.classList.remove("hidden");
    errorEl.textContent = msg || tr("error");
    hideLoading();
  }

  function badgeClass(cat) {
    return "badge badge-" + (cat ? cat.toLowerCase() : "other");
  }

  // ---- Render ----
  function render(repos, usage) {
    currentRepos = repos;
    const category = catFilter.value;
    const filtered =
      category === "all"
        ? repos
        : repos.filter((r) => (r.category || "Other") === category);

    statsEl.textContent = tr("stats")(filtered.length, repos.length);

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="loading">${tr("noMatch")}</div>`;
      return;
    }

    let html = "";
    for (const repo of filtered) {
      const cat = repo.category || "Other";
      const analysis = repo.analysis || tr("pending");

      html += `
        <div class="repo-card">
          <div class="repo-card-header">
            <h3><a href="${repo.url}" target="_blank" rel="noopener">${repo.name}</a></h3>
            <span class="${badgeClass(cat)}">${cat}</span>
            <span class="stars">⭐ ${repo.stars.toLocaleString()}</span>
          </div>
          <div class="meta-row">
            ${repo.language ? `<span class="lang">${repo.language}</span>` : ""}
            <span>🍴 ${repo.forks.toLocaleString()}</span>
            <span>🔧 ${repo.open_issues.toLocaleString()}</span>
          </div>
          <p class="repo-desc">${repo.description || tr("noDesc")}</p>
          <div class="analysis-label">${tr("analysis")}</div>
          <div class="analysis-box">${analysis}</div>
          <a href="${repo.url}" target="_blank" rel="noopener" class="view-link">${tr("view")} ↗</a>
        </div>
      `;
    }
    listEl.innerHTML = html;

    if (usage && currentUser) {
      currentUser.usage = usage;
      renderUser(currentUser);
    }
  }

  // ---- Fetch ----
  async function fetchRepos() {
    const range = rangeSelect.value;
    const url = `/api/repos?range=${range}`;

    showLoading();

    try {
      const res = await fetch(url);

      if (res.status === 401) {
        hideLoading();
        fetchUser();
        return;
      }

      if (res.status === 403) {
        const json = await res.json();
        hideLoading();
        if (json.error === "limit_reached") {
          limitOverlay.classList.remove("hidden");
          if (json.usage) currentUser.usage = json.usage;
          renderUser(currentUser);
          if (currentRepos.length > 0) render(currentRepos);
        } else {
          showError(json.error);
        }
        return;
      }

      const json = await res.json();

      if (json.error) {
        showError(json.error);
        return;
      }

      hideLoading();
      render(json.repos, json.usage);
    } catch (err) {
      showError();
    }
  }

  // ---- Language switching ----
  window.setLang = function (lang) {
    currentLang = lang;
    updateStaticText();
    updateAuthText();
    if (currentRepos.length > 0) render(currentRepos, currentUser?.usage);
    if (currentUser) renderUser(currentUser);
  };

  // ---- Events ----
  catFilter.addEventListener("change", () => {
    if (currentRepos.length > 0) render(currentRepos, currentUser?.usage);
  });
  refreshBtn.addEventListener("click", fetchRepos);
  rangeSelect.addEventListener("change", fetchRepos);

  loginPassword.addEventListener("keydown", (e) => { if (e.key === "Enter") login(); });
  regPassword.addEventListener("keydown", (e) => { if (e.key === "Enter") register(); });

  // ---- Init ----
  updateStaticText();
  updateAuthText();
  fetchUser();
})();
