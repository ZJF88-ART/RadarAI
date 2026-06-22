/* GitHub Radar MVP — Frontend App with zh/en bilingual support */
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
      refresh: "⟳ 刷新",
      loading: "加载中…",
      error: "获取失败，请确认服务器是否运行",
      noMatch: "没有匹配该分类的项目",
      noDesc: "暂无描述",
      pending: "分析中…",
      stats: (n, total) => `显示 ${n} / ${total} 个热门仓库`,
      footer: "数据来源: GitHub API + OpenAI",
      view: "查看项目",
      analysis: "AI 商业分析",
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
      refresh: "⟳ Refresh",
      loading: "Loading trending repos…",
      error: "Failed to fetch repos. Is the server running?",
      noMatch: "No repos match this category.",
      noDesc: "No description.",
      pending: "Analysis pending…",
      stats: (n, total) => `Showing ${n} of ${total} trending repos`,
      footer: "Powered by GitHub API + OpenAI",
      view: "View",
      analysis: "AI Analysis",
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

  // Static i18n elements
  const titleEl = document.getElementById("title");
  const taglineEl = document.getElementById("tagline");
  const labelRange = document.getElementById("label-range");
  const labelCat = document.getElementById("label-cat");
  const footerText = document.getElementById("footer-text");

  // Range option elements
  const rangeOpts = {
    today: rangeSelect.querySelector('[value="today"]'),
    "7d": rangeSelect.querySelector('[value="7d"]'),
    "30d": rangeSelect.querySelector('[value="30d"]'),
  };
  const catOptAll = catFilter.querySelector('[value="all"]');

  let currentRepos = [];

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

    // Option text
    if (rangeOpts.today) rangeOpts.today.textContent = tr("rangeToday");
    if (rangeOpts["7d"]) rangeOpts["7d"].textContent = tr("range7d");
    if (rangeOpts["30d"]) rangeOpts["30d"].textContent = tr("range30d");
    if (catOptAll) catOptAll.textContent = tr("catAll");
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
  function render(repos) {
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
            ${
              repo.language
                ? `<span class="lang">${repo.language}</span>`
                : ""
            }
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
  }

  // ---- Fetch ----
  async function fetchRepos() {
    showLoading();
    const range = rangeSelect.value;
    const url = `/api/repos?range=${range}`;

    try {
      const res = await fetch(url);
      const json = await res.json();

      if (json.error) {
        showError(json.error);
        return;
      }

      hideLoading();
      render(json.repos);
    } catch (err) {
      showError();
    }
  }

  // ---- Language switching ----
  window.setLang = function (lang) {
    currentLang = lang;
    updateStaticText();
    // Re-render repo cards if data exists
    if (currentRepos.length > 0) render(currentRepos);
  };

  // ---- Events ----
  catFilter.addEventListener("change", () => {
    if (currentRepos.length > 0) render(currentRepos);
  });
  refreshBtn.addEventListener("click", fetchRepos);
  rangeSelect.addEventListener("change", fetchRepos);

  // ---- Init ----
  updateStaticText();
  fetchRepos();
})();
