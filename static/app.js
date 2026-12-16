"use strict";

const $ = (id) => document.getElementById(id);

const THEME_ICONS = {
  light:
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  dark:
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
};

const STAR_SVG =
  '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';

const I18N = {
  en: {
    pageTitle: "feedparse",
    langLabel: "Language",
    toggleTheme: "Toggle theme",
    dismiss: "Dismiss",
    addFeed: "+ add feed",
    filterAll: "All",
    filterUnread: "Unread",
    filterStarred: "Starred",
    allFeeds: "All feeds",
    emptyFeeds: "No feeds yet — add one above.",
    emptyArticles: "No articles yet.",
    refreshFeeds: "refresh feeds",
    refreshing: "refreshing...",
    back: "back",
    star: "star",
    unstar: "unstar",
    open: "open",
    addModalTitle: "Add RSS Feed",
    cancel: "cancel",
    add: "add",
    adding: "adding...",
    untitled: "Untitled",
    unknownAuthor: "unknown",
    removeFeedAria: "Remove feed",
    requestFailed: (status) => `Request failed (${status})`,
    enterValidUrl: "Please enter a valid feed URL.",
  },
  uk: {
    pageTitle: "feedparse — RSS-читач",
    langLabel: "Мова",
    toggleTheme: "Змінити тему",
    dismiss: "Закрити",
    addFeed: "+ додати стрічку",
    filterAll: "Усі",
    filterUnread: "Непрочитані",
    filterStarred: "Обрані",
    allFeeds: "Усі стрічки",
    emptyFeeds: "Стрічок ще немає — додайте першу вище.",
    emptyArticles: "Статей поки немає.",
    refreshFeeds: "оновити стрічки",
    refreshing: "оновлення...",
    back: "назад",
    star: "в обране",
    unstar: "прибрати з обраного",
    open: "відкрити",
    addModalTitle: "Додати RSS-стрічку",
    cancel: "скасувати",
    add: "додати",
    adding: "додавання...",
    untitled: "Без назви",
    unknownAuthor: "невідомо",
    removeFeedAria: "Видалити стрічку",
    requestFailed: (status) => `Помилка запиту (${status})`,
    enterValidUrl: "Введіть коректну URL-адресу стрічки.",
  },
};

let activeFeedId = null;
let activeFilter = "all";
let activeArticle = null;
let currentLang = "en";
let errorTimer = null;

function getStoredLang() {
  const stored = localStorage.getItem("lang");
  return stored === "uk" || stored === "en" ? stored : "en";
}

function t(key, ...args) {
  const dict = I18N[currentLang] || I18N.en;
  const val = dict[key] !== undefined ? dict[key] : I18N.en[key];
  return typeof val === "function" ? val(...args) : val;
}

// ---------- Theme ----------
function applyTheme(theme) {
  const normalized = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", normalized);
  localStorage.setItem("theme", normalized);
  $("themeToggle").querySelector(".theme-icon").innerHTML = THEME_ICONS[normalized];
}

$("themeToggle").addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});
applyTheme(localStorage.getItem("theme") || "light");

// ---------- Errors ----------
function showError(message) {
  const banner = $("errorBanner");
  $("errorText").textContent = message;
  banner.classList.remove("hidden");
  clearTimeout(errorTimer);
  errorTimer = setTimeout(clearError, 6000);
}

function clearError() {
  clearTimeout(errorTimer);
  $("errorBanner").classList.add("hidden");
  $("errorText").textContent = "";
}

$("errorDismiss").addEventListener("click", clearError);

// ---------- Localization ----------
function applyLanguage(lang) {
  currentLang = lang === "uk" ? "uk" : "en";
  localStorage.setItem("lang", currentLang);
  document.documentElement.lang = currentLang;
  document.title = t("pageTitle");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.getAttribute("data-i18n"));
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
  });

  $("themeToggle").setAttribute("title", t("toggleTheme"));
  $("themeToggle").setAttribute("aria-label", t("toggleTheme"));
  $("errorDismiss").setAttribute("aria-label", t("dismiss"));

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const active = btn.dataset.lang === currentLang;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  if (activeArticle && !$("reader").classList.contains("hidden")) {
    renderReader(activeArticle);
  }
}

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.dataset.lang === currentLang) return;
    applyLanguage(btn.dataset.lang);
    loadFeeds();
    loadArticles();
  });
});

// ---------- Helpers ----------
function stripHtml(html) {
  const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
  return (doc.body && doc.body.textContent) || "";
}

function safeHref(url) {
  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "#";
  } catch {
    return "#";
  }
}

async function api(url, opts = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  if (!res.ok) {
    let detail = res.statusText || t("requestFailed", res.status);
    try {
      const body = await res.json();
      if (body && body.detail) {
        detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
      }
    } catch (_) {}
    throw new Error(detail);
  }
  return res.status === 204 ? null : res.json();
}

// ---------- Feeds & Articles ----------
async function loadFeeds() {
  const list = $("feedList");
  try {
    const feeds = await api("/api/feeds");
    list.innerHTML = "";

    const allItem = document.createElement("div");
    allItem.className = "feed-item" + (!activeFeedId ? " active" : "");
    allItem.textContent = t("allFeeds");
    allItem.onclick = () => {
      activeFeedId = null;
      loadFeeds();
      loadArticles();
    };
    list.appendChild(allItem);

    if (!feeds.length) {
      const empty = document.createElement("div");
      empty.className = "feed-empty";
      empty.textContent = t("emptyFeeds");
      list.appendChild(empty);
      return;
    }

    feeds.forEach((f) => {
      const div = document.createElement("div");
      div.className = "feed-item" + (activeFeedId === f.id ? " active" : "");

      const label = document.createElement("span");
      label.className = "feed-label";
      label.textContent = f.title || f.url;

      const btn = document.createElement("button");
      btn.className = "remove";
      btn.type = "button";
      btn.setAttribute("aria-label", t("removeFeedAria"));
      btn.innerHTML = "&times;";
      btn.onclick = (e) => {
        e.stopPropagation();
        removeFeed(f.id);
      };

      div.appendChild(label);
      div.appendChild(btn);
      div.onclick = () => {
        activeFeedId = f.id;
        loadFeeds();
        loadArticles();
      };
      list.appendChild(div);
    });
  } catch (err) {
    showError(err.message);
  }
}

async function removeFeed(id) {
  try {
    await api(`/api/feeds/${id}`, { method: "DELETE" });
    if (activeFeedId === id) activeFeedId = null;
    await loadFeeds();
    await loadArticles();
  } catch (err) {
    showError(err.message);
  }
}

async function loadArticles() {
  let url = "/api/articles?limit=100";
  if (activeFeedId) url += `&feed_id=${activeFeedId}`;
  if (activeFilter === "unread") url += "&unread=true";
  if (activeFilter === "starred") url += "&starred=true";

  const list = $("articleList");
  try {
    const articles = await api(url);
    list.innerHTML = "";

    if (articles.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-articles";
      empty.textContent = t("emptyArticles");
      list.appendChild(empty);
      return;
    }

    const locale = currentLang === "uk" ? "uk-UA" : "en-US";
    articles.forEach((a) => {
      const div = document.createElement("div");
      div.className = "article-card" + (a.is_read ? " read" : "");
      const date = a.published ? new Date(a.published).toLocaleDateString(locale) : "";
      const cleanSummary = stripHtml(a.summary).substring(0, 200);

      const h3 = document.createElement("h3");
      if (a.is_starred) {
        const star = document.createElement("span");
        star.className = "star";
        star.innerHTML = STAR_SVG;
        h3.appendChild(star);
        h3.appendChild(document.createTextNode(" "));
      }
      h3.appendChild(document.createTextNode(a.title || t("untitled")));

      const meta = document.createElement("div");
      meta.className = "meta";
      meta.textContent = `${a.author || t("unknownAuthor")} · ${date}`;

      const preview = document.createElement("div");
      preview.className = "preview";
      preview.textContent = cleanSummary;

      div.appendChild(h3);
      div.appendChild(meta);
      div.appendChild(preview);
      div.onclick = () => openArticle(a);
      list.appendChild(div);
    });
  } catch (err) {
    showError(err.message);
  }
}

function renderReader(a) {
  const locale = currentLang === "uk" ? "uk-UA" : "en-US";
  $("openLink").href = safeHref(a.url);
  $("starBtn").textContent = a.is_starred ? t("unstar") : t("star");
  $("starBtn").onclick = async () => {
    try {
      await api(`/api/articles/${a.id}?is_starred=${!a.is_starred}`, { method: "PATCH" });
      a.is_starred = !a.is_starred;
      $("starBtn").textContent = a.is_starred ? t("unstar") : t("star");
      loadArticles();
    } catch (err) {
      showError(err.message);
    }
  };

  const date = a.published ? new Date(a.published).toLocaleString(locale) : "";
  const container = $("readerContent");
  container.innerHTML = "";

  const h2 = document.createElement("h2");
  h2.textContent = a.title || t("untitled");
  const meta = document.createElement("div");
  meta.className = "article-meta";
  meta.textContent = `${a.author || t("unknownAuthor")} · ${date}`;
  const body = document.createElement("div");
  body.className = "article-body";
  body.textContent = stripHtml(a.summary);

  container.appendChild(h2);
  container.appendChild(meta);
  container.appendChild(body);
}

async function openArticle(a) {
  activeArticle = a;
  $("reader").classList.remove("hidden");
  renderReader(a);

  if (!a.is_read) {
    try {
      await api(`/api/articles/${a.id}?is_read=true`, { method: "PATCH" });
      a.is_read = true;
    } catch (err) {
      showError(err.message);
    }
  }
}

$("closeReader").onclick = () => {
  activeArticle = null;
  $("reader").classList.add("hidden");
  loadArticles();
};

// ---------- Modal ----------
$("addFeedBtn").onclick = () => {
  $("addModal").classList.remove("hidden");
  $("feedUrl").focus();
};

$("modalCancel").onclick = () => {
  $("addModal").classList.add("hidden");
};

$("addFeedForm").onsubmit = async (e) => {
  e.preventDefault();
  const url = $("feedUrl").value.trim();
  if (!url) {
    showError(t("enterValidUrl"));
    return;
  }
  const addBtn = $("modalAdd");
  addBtn.disabled = true;
  addBtn.textContent = t("adding");
  try {
    await api("/api/feeds", { method: "POST", body: JSON.stringify({ url }) });
    $("feedUrl").value = "";
    $("addModal").classList.add("hidden");
    await loadFeeds();
    await loadArticles();
  } catch (err) {
    showError(err.message);
  } finally {
    addBtn.disabled = false;
    addBtn.textContent = t("add");
  }
};

// ---------- Filters & Refresh ----------
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.onclick = () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    loadArticles();
  };
});

$("refreshBtn").onclick = async () => {
  const btn = $("refreshBtn");
  btn.disabled = true;
  btn.textContent = t("refreshing");
  try {
    await api("/api/feeds/refresh", { method: "POST" });
    await loadArticles();
  } catch (err) {
    showError(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = t("refreshFeeds");
  }
};

applyLanguage(getStoredLang());
loadFeeds();
loadArticles();
