"use strict";

/* =====================================================================
   StreamTube v3
   ---------------------------------------------------------------------
   Paste your YouTube Data API v3 key between the quotes below.
   With a key here the app connects by itself on every device and the
   "API key" button is hidden from visitors.
   ===================================================================== */
const DEFAULT_API_KEY = "AIzaSyDD5bSAHQx0ClaAA7hLtpi4_kbuyhBMp3k";

const API_BASE = "https://www.googleapis.com/youtube/v3";
const BUILT_IN_KEY = /PASTE_|YOUR_/.test(DEFAULT_API_KEY) ? "" : DEFAULT_API_KEY.trim();
const CACHE_MINUTES = 15; // repeat visits to the same page cost no API quota

const STORAGE = {
    apiKey: "streamtube_api_key",
    history: "streamtube_history",
    later: "streamtube_watch_later",
    liked: "streamtube_liked",
    playlists: "streamtube_playlists",
    searches: "streamtube_recent_searches",
    theme: "streamtube_theme",
    accent: "streamtube_accent",
    region: "streamtube_region",
    progress: "streamtube_progress",
    follows: "streamtube_follows",
    autoplay: "streamtube_autoplay",
};

// categoryId = YouTube's own category, loaded from the trending chart (very cheap on quota)
const CATEGORIES = [
    { label: "All", categoryId: "" },
    { label: "Music", categoryId: "10" },
    { label: "Gaming", categoryId: "20" },
    { label: "Movies", categoryId: "1" },
    { label: "Entertainment", categoryId: "24" },
    { label: "Sports", categoryId: "17" },
    { label: "Comedy", categoryId: "23" },
    { label: "News", categoryId: "25" },
    { label: "Tech", categoryId: "28" },
    { label: "Learning", categoryId: "27" },
    { label: "How-to", categoryId: "26" },
    { label: "Cars", categoryId: "2" },
    { label: "Animals", categoryId: "15" },
];

const REGIONS = [
    ["IN", "India"], ["US", "United States"], ["GB", "United Kingdom"], ["CA", "Canada"], ["AU", "Australia"],
    ["AE", "UAE"], ["SA", "Saudi Arabia"], ["PK", "Pakistan"], ["BD", "Bangladesh"], ["NP", "Nepal"],
    ["LK", "Sri Lanka"], ["SG", "Singapore"], ["MY", "Malaysia"], ["ID", "Indonesia"], ["PH", "Philippines"],
    ["JP", "Japan"], ["KR", "South Korea"], ["DE", "Germany"], ["FR", "France"], ["ES", "Spain"],
    ["IT", "Italy"], ["NL", "Netherlands"], ["BR", "Brazil"], ["MX", "Mexico"], ["TR", "Türkiye"],
    ["RU", "Russia"], ["ZA", "South Africa"], ["NG", "Nigeria"], ["EG", "Egypt"],
];

const ACCENTS = [
    { name: "Crimson", a: "#ff2a55", b: "#ff5e3a" },
    { name: "Violet", a: "#8b5cf6", b: "#6366f1" },
    { name: "Ocean", a: "#0ea5e9", b: "#3b82f6" },
    { name: "Emerald", a: "#10b981", b: "#14b8a6" },
    { name: "Sunset", a: "#f59e0b", b: "#f97316" },
    { name: "Candy", a: "#ec4899", b: "#a855f7" },
];

const VIEW_META = {
    home: { title: "Discover", subtitle: "" },
    shorts: { title: "Shorts", subtitle: "Swipe through quick vertical videos" },
    history: { title: "Watch History", subtitle: "Videos you watched on this device" },
    later: { title: "Watch Later", subtitle: "Your personal queue" },
    liked: { title: "Liked Videos", subtitle: "Your favourites" },
};

const AVATAR_GRADIENTS = [
    "linear-gradient(135deg, #ff2a55, #ff7b54)",
    "linear-gradient(135deg, #6366f1, #8b5cf6)",
    "linear-gradient(135deg, #06b6d4, #3b82f6)",
    "linear-gradient(135deg, #10b981, #059669)",
    "linear-gradient(135deg, #f59e0b, #ef4444)",
    "linear-gradient(135deg, #ec4899, #a855f7)",
];

// ---------- Icons ----------
const ICON_DEFS = {
    play: { fill: true, d: '<path d="M7 5.2v13.6c0 .8.9 1.3 1.6.9l10.8-6.8c.7-.4.7-1.4 0-1.8L8.6 4.3C7.9 3.9 7 4.4 7 5.2z"/>' },
    heartFilled: { fill: true, d: '<path d="M12 20.5s-7.5-4.6-9.5-9A5.4 5.4 0 0 1 12 6.8a5.4 5.4 0 0 1 9.5 4.7c-2 4.4-9.5 9-9.5 9z"/>' },
    heart: { d: '<path d="M12 20.5s-7.5-4.6-9.5-9A5.4 5.4 0 0 1 12 6.8a5.4 5.4 0 0 1 9.5 4.7c-2 4.4-9.5 9-9.5 9z"/>' },
    clock: { d: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
    check: { d: '<path d="M20 6L9 17l-5-5"/>' },
    external: { d: '<path d="M14 4h6v6"/><path d="M10 14L20 4"/><path d="M19 14v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>' },
    list: { d: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="4" y1="6" x2="4.01" y2="6"/><line x1="4" y1="12" x2="4.01" y2="12"/><line x1="4" y1="18" x2="4.01" y2="18"/>' },
    listPlus: { d: '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="12" y2="18"/><line x1="18" y1="15" x2="18" y2="21"/><line x1="15" y1="18" x2="21" y2="18"/>' },
    menu: { d: '<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="15" y2="17"/>' },
    search: { d: '<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/>' },
    mic: { d: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><line x1="12" y1="18" x2="12" y2="21"/>' },
    shuffle: { d: '<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>' },
    palette: { d: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.9 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/>' },
    sun: { d: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>' },
    moon: { d: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>' },
    keyboard: { d: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><line x1="7" y1="10" x2="7.01" y2="10"/><line x1="11" y1="10" x2="11.01" y2="10"/><line x1="15" y1="10" x2="15.01" y2="10"/><line x1="8" y1="14" x2="16" y2="14"/>' },
    home: { d: '<path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6h-6v6H4.5A1.5 1.5 0 0 1 3 20v-9.5z"/>' },
    bolt: { d: '<path d="M13 2L4.5 13h6.5l-1 9L19.5 11H13V2z"/>' },
    history: { d: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3.5 2"/>' },
    plus: { d: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>' },
    x: { d: '<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>' },
    chevLeft: { d: '<path d="M15 18l-6-6 6-6"/>' },
    chevRight: { d: '<path d="M9 18l6-6-6-6"/>' },
    chevUp: { d: '<path d="M18 15l-6-6-6 6"/>' },
    flame: { d: '<path d="M12 3c1 3 4 4.500 4 8.500a4 4 0 0 1-8 0c0-1.200.4-2 .9-2.800C9.500 10.500 11 9 12 3z"/><path d="M6.500 14a5.500 5.500 0 0 0 11 0"/>' },
    mini: { d: '<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="12" y="12" width="6" height="5" rx="1"/>' },
    expand: { d: '<polyline points="15 3 21 3 21 9"/><line x1="21" y1="3" x2="14" y2="10"/><polyline points="9 21 3 21 3 15"/><line x1="3" y1="21" x2="10" y2="14"/>' },
    next: { d: '<path d="M5 5l10 7-10 7V5z"/><line x1="19" y1="5" x2="19" y2="19"/>' },
    gauge: { d: '<path d="M4 16a8 8 0 1 1 16 0"/><line x1="12" y1="16" x2="16" y2="10"/>' },
    repeat: { d: '<polyline points="17 2 21 6 17 10"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><polyline points="7 22 3 18 7 14"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>' },
    share: { d: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.600" y1="13.500" x2="15.400" y2="17.500"/><line x1="15.400" y1="6.500" x2="8.600" y2="10.500"/>' },
    key: { d: '<circle cx="8" cy="15" r="4"/><path d="M10.800 12.200L20 3"/><path d="M16 7l3 3"/>' },
    trend: { d: '<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>' },
    film: { d: '<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="8" y1="4" x2="8" y2="20"/><line x1="16" y1="4" x2="16" y2="20"/><line x1="3" y1="12" x2="21" y2="12"/>' },
};
function icon(name, size = 18) {
    const def = ICON_DEFS[name];
    if (!def) return "";
    const paint = def.fill
        ? 'fill="currentColor"'
        : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
    return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" ${paint} aria-hidden="true">${def.d}</svg>`;
}
document.querySelectorAll("[data-icon]").forEach((el) => {
    el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon, Number(el.dataset.iconSize) || 18));
});

// ---------- Elements (looked up by id on first use) ----------
const els = new Proxy({}, {
    get(cache, id) {
        if (!(id in cache)) cache[id] = document.getElementById(id);
        return cache[id];
    },
});

// ---------- Storage ----------
function readJSON(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
}
function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
}
function readList(key) {
    const v = readJSON(key, []);
    return Array.isArray(v) ? v : [];
}
function writeList(key, list) {
    writeJSON(key, list);
    updateSidebarCounts();
}
function hasVideo(key, id) { return readList(key).some((v) => v.id === id); }
function toggleVideo(key, video) {
    const list = readList(key);
    const exists = list.some((v) => v.id === video.id);
    const next = exists ? list.filter((v) => v.id !== video.id) : [video, ...list];
    writeList(key, next.slice(0, 200));
    return !exists;
}
function pushHistory(video) {
    const list = readList(STORAGE.history).filter((v) => v.id !== video.id);
    writeList(STORAGE.history, [video, ...list].slice(0, 200));
}
function saveSearchTerm(term) {
    if (!term) return;
    const list = readList(STORAGE.searches).filter((q) => q.toLowerCase() !== term.toLowerCase());
    writeJSON(STORAGE.searches, [term, ...list].slice(0, 8));
}

// Watch progress: { videoId: { t: seconds, d: duration, at: timestamp } }
function getProgressMap() {
    const v = readJSON(STORAGE.progress, {});
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
}
function setProgress(id, t, d) {
    if (!id || !(d > 0)) return;
    const map = getProgressMap();
    map[id] = { t: Math.floor(t), d: Math.floor(d), at: Date.now() };
    const keys = Object.keys(map);
    if (keys.length > 300) {
        keys.sort((a, b) => map[a].at - map[b].at).slice(0, keys.length - 300).forEach((k) => delete map[k]);
    }
    writeJSON(STORAGE.progress, map);
}
function progressRatio(id) {
    const p = getProgressMap()[id];
    return p && p.d > 0 ? Math.min(1, p.t / p.d) : 0;
}
function resumePoint(id) {
    const p = getProgressMap()[id];
    if (!p || !(p.d > 0)) return 0;
    const r = p.t / p.d;
    return r > 0.03 && r < 0.95 && p.t > 10 ? p.t : 0;
}

// ---------- State ----------
function detectRegion() {
    const saved = localStorage.getItem(STORAGE.region);
    if (saved && REGIONS.some(([c]) => c === saved)) return saved;
    try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
        if (/Kolkata|Calcutta/.test(tz)) return "IN";
        const lang = (navigator.language || "").split("-")[1];
        if (lang && REGIONS.some(([c]) => c === lang.toUpperCase())) return lang.toUpperCase();
    } catch { /* ignore */ }
    return "US";
}

const state = {
    apiKey: BUILT_IN_KEY || localStorage.getItem(STORAGE.apiKey) || "",
    view: "home",
    activePlaylistId: null,
    channel: null, // { id, title }
    category: "All",
    searchQuery: "",
    sortOrder: "relevance",
    durationFilter: "any",
    region: detectRegion(),
    videos: [],
    shorts: [],
    queue: [],
    nextPageToken: null,
    isLoading: false,
    reqId: 0,
    currentVideo: null,
    mini: false,
    autoplay: localStorage.getItem(STORAGE.autoplay) !== "off",
    loop: false,
    rate: 1,
    commentsToken: null,
};

let toastTimer = null;

// ---------- Formatting ----------
function formatCount(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return "";
    const trim = (n) => n.toFixed(1).replace(/\.0$/, "");
    if (num >= 1e9) return `${trim(num / 1e9)}B`;
    if (num >= 1e6) return `${trim(num / 1e6)}M`;
    if (num >= 1e3) return `${trim(num / 1e3)}K`;
    return String(num);
}
function formatViews(value) {
    if (value === "" || value === undefined || value === null) return "";
    const c = formatCount(value);
    return c ? `${c} views` : "";
}
function formatRelativeTime(iso) {
    if (!iso) return "";
    const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (!Number.isFinite(s)) return "";
    if (s < 60) return "Just now";
    const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24); if (d < 7) return `${d}d ago`;
    const w = Math.floor(d / 7); if (w < 5) return `${w}w ago`;
    const mo = Math.floor(d / 30); if (mo < 12) return `${mo}mo ago`;
    return `${Math.floor(d / 365)}y ago`;
}
function parseDurationSec(iso) {
    const m = (iso || "").match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!m) return 0;
    return Number(m[1] || 0) * 86400 + Number(m[2] || 0) * 3600 + Number(m[3] || 0) * 60 + Number(m[4] || 0);
}
function formatClock(total) {
    if (!(total > 0)) return "";
    const h = Math.floor(total / 3600), min = Math.floor((total % 3600) / 60), sec = Math.floor(total % 60);
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(min)}:${pad(sec)}` : `${min}:${pad(sec)}`;
}
function metaLine(video) {
    return [formatViews(video.viewCount), formatRelativeTime(video.publishedAt)].filter(Boolean).join(" • ");
}
function regionName(code = state.region) {
    return (REGIONS.find(([c]) => c === code) || [code, code])[1];
}
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

// ---------- Theme & colour ----------
function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE.theme, theme);
    const isLight = theme === "light";
    els.themeIconSun.classList.toggle("hidden", isLight);
    els.themeIconMoon.classList.toggle("hidden", !isLight);
}
function applyAccent(name) {
    const accent = ACCENTS.find((a) => a.name === name) || ACCENTS[0];
    document.documentElement.style.setProperty("--accent", accent.a);
    document.documentElement.style.setProperty("--accent-2", accent.b);
    localStorage.setItem(STORAGE.accent, accent.name);
    els.accentPopover.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("active", s.dataset.name === accent.name));
}
function renderAccentPicker() {
    els.accentPopover.innerHTML = "";
    ACCENTS.forEach((accent) => {
        const b = el("button", "swatch");
        b.type = "button";
        b.dataset.name = accent.name;
        b.title = accent.name;
        b.setAttribute("aria-label", accent.name);
        b.style.background = `linear-gradient(135deg, ${accent.a}, ${accent.b})`;
        b.addEventListener("click", () => { applyAccent(accent.name); els.accentPopover.classList.add("hidden"); });
        els.accentPopover.appendChild(b);
    });
}

// ---------- UI helpers ----------
function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2400);
}
function updateApiIndicator() {
    const connected = Boolean(state.apiKey);
    els.apiDot.classList.toggle("connected", connected);
    els.apiBtnLabel.textContent = connected ? "API connected" : "Connect API";
    els.apiKeyBtn.classList.toggle("hidden", Boolean(BUILT_IN_KEY));
}
function updateSidebarCounts() {
    els.countHistory.textContent = readList(STORAGE.history).length || "";
    els.countLater.textContent = readList(STORAGE.later).length || "";
    els.countLiked.textContent = readList(STORAGE.liked).length || "";
}
function getChannelInitials(name = "YT") {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "YT";
    return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[1][0]).toUpperCase();
}
function getAvatarGradient(name = "") {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 997;
    return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

// Real channel pictures
const channelCache = new Map(); // channelId -> { title, thumb, subs }
function paintAvatar(node, name, channelId, thumb) {
    node.style.background = getAvatarGradient(name || "");
    node.textContent = getChannelInitials(name);
    node.classList.remove("has-img");
    if (channelId) node.dataset.cid = channelId; else delete node.dataset.cid;
    const url = thumb || channelCache.get(channelId)?.thumb;
    if (url) {
        node.style.backgroundImage = `url("${url}")`;
        node.textContent = "";
        node.classList.add("has-img");
    }
}
function createAvatar(name, size = "", channelId = "", thumb = "") {
    const node = el("div", `avatar ${size}`.trim());
    paintAvatar(node, name, channelId, thumb);
    return node;
}
async function hydrateChannels(videos) {
    const ids = [...new Set(videos.map((v) => v.channelId).filter((id) => id && !channelCache.has(id)))];
    if (!ids.length || !state.apiKey) return;
    try {
        for (let i = 0; i < ids.length; i += 50) {
            const data = await ytFetch("channels", { part: "snippet,statistics", id: ids.slice(i, i + 50).join(","), maxResults: 50 });
            (data.items || []).forEach((c) => {
                const t = c.snippet?.thumbnails || {};
                channelCache.set(c.id, {
                    title: c.snippet?.title || "",
                    thumb: t.medium?.url || t.default?.url || t.high?.url || "",
                    subs: c.statistics?.hiddenSubscriberCount ? "" : c.statistics?.subscriberCount || "",
                });
            });
        }
        document.querySelectorAll(".avatar[data-cid]").forEach((node) => {
            const c = channelCache.get(node.dataset.cid);
            if (c?.thumb && !node.classList.contains("has-img")) {
                node.style.backgroundImage = `url("${c.thumb}")`;
                node.textContent = "";
                node.classList.add("has-img");
            }
        });
        if (state.currentVideo) updateWatchStats();
    } catch { /* pictures are a nice-to-have */ }
}

function setStatus(message, isError = false, actionLabel = "", onAction = null) {
    if (!message) {
        els.statusBar.classList.add("hidden");
        els.statusBar.innerHTML = "";
        return;
    }
    els.statusBar.classList.remove("hidden");
    els.statusBar.classList.toggle("error", isError);
    els.statusBar.innerHTML = "";
    els.statusBar.appendChild(el("span", "", message));
    if (actionLabel && onAction) {
        const btn = el("button", "btn-primary", actionLabel);
        btn.addEventListener("click", onAction);
        els.statusBar.appendChild(btn);
    }
}
function renderSkeletons(count = 8) {
    els.feedView.innerHTML = "";
    for (let i = 0; i < count; i++) {
        const card = el("div", "skeleton-card");
        card.innerHTML = `
      <div class="skeleton-thumb shimmer"></div>
      <div class="skeleton-row">
        <div class="skeleton-avatar shimmer"></div>
        <div class="skeleton-lines">
          <div class="skeleton-line shimmer"></div>
          <div class="skeleton-line short shimmer"></div>
        </div>
      </div>`;
        els.feedView.appendChild(card);
    }
}
function renderEmptyState(iconName, title, text) {
    els.feedView.innerHTML = "";
    const box = el("div", "empty-state");
    box.innerHTML = icon(iconName, 40);
    box.append(el("h3", "", title), el("p", "", text));
    els.feedView.appendChild(box);
}

// ---------- YouTube API (with a small cache to save quota) ----------
const memoryCache = new Map();
function cacheGet(key) {
    const hit = memoryCache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MINUTES * 60000) return hit.data;
    try {
        const raw = sessionStorage.getItem(`st_cache:${key}`);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Date.now() - parsed.at < CACHE_MINUTES * 60000) { memoryCache.set(key, parsed); return parsed.data; }
            sessionStorage.removeItem(`st_cache:${key}`);
        }
    } catch { /* ignore */ }
    return null;
}
function cacheSet(key, data) {
    const entry = { at: Date.now(), data };
    memoryCache.set(key, entry);
    try { sessionStorage.setItem(`st_cache:${key}`, JSON.stringify(entry)); }
    catch {
        try {
            Object.keys(sessionStorage).filter((k) => k.startsWith("st_cache:")).forEach((k) => sessionStorage.removeItem(k));
        } catch { /* ignore */ }
    }
}
function friendlyApiError(message, status) {
    const msg = String(message || "");
    if (/quota/i.test(msg)) return "Today's free YouTube limit has been used up. Videos will load again after it resets (midnight Pacific time).";
    if (/API key not valid|permission denied|referer|blocked|forbidden/i.test(msg) || status === 403 || status === 400 && /key/i.test(msg)) {
        return `YouTube refused the API key: ${msg.replace(/<[^>]+>/g, "")}`;
    }
    return msg.replace(/<[^>]+>/g, "") || `YouTube error (${status})`;
}
async function ytFetch(endpoint, params) {
    if (!state.apiKey) throw new Error("NO_API_KEY");
    const url = new URL(`${API_BASE}/${endpoint}`);
    Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });
    const cacheKey = url.pathname.split("/").pop() + url.search;
    const cached = cacheGet(cacheKey);
    if (cached) return cached;
    url.searchParams.set("key", state.apiKey);
    let res, data;
    try {
        res = await fetch(url);
        data = await res.json();
    } catch {
        throw new Error("Can't reach YouTube. Check your internet connection and try again.");
    }
    if (!res.ok) {
        const err = new Error(friendlyApiError(data?.error?.message, res.status));
        err.reason = data?.error?.errors?.[0]?.reason || "";
        err.status = res.status;
        throw err;
    }
    cacheSet(cacheKey, data);
    return data;
}

function normalizeVideo(item) {
    const id = typeof item.id === "string" ? item.id : item.id?.videoId;
    const s = item.snippet || {};
    const t = s.thumbnails || {};
    const durationSec = parseDurationSec(item.contentDetails?.duration || "");
    const isLive = s.liveBroadcastContent === "live";
    return {
        id,
        title: s.title || "Untitled video",
        channel: s.channelTitle || "Unknown channel",
        channelId: s.channelId || "",
        description: s.description || "",
        publishedAt: s.publishedAt || "",
        thumbnail: t.maxres?.url || t.standard?.url || t.high?.url || t.medium?.url || t.default?.url || "",
        viewCount: item.statistics?.viewCount || "",
        likeCount: item.statistics?.likeCount || "",
        commentCount: item.statistics?.commentCount || "",
        durationSec,
        duration: isLive ? "" : formatClock(durationSec),
        isLive,
    };
}
async function fetchVideosByIds(ids) {
    if (!ids.length) return [];
    const data = await ytFetch("videos", { part: "snippet,statistics,contentDetails", id: ids.join(","), maxResults: 50 });
    const map = new Map((data.items || []).map((i) => [i.id, normalizeVideo(i)]));
    return ids.map((id) => map.get(id)).filter(Boolean);
}
async function fetchPopularVideos(pageToken = "", categoryId = "") {
    const data = await ytFetch("videos", {
        part: "snippet,statistics,contentDetails",
        chart: "mostPopular",
        maxResults: 24,
        regionCode: state.region,
        videoCategoryId: categoryId,
        pageToken,
    });
    return { items: (data.items || []).map(normalizeVideo), nextPageToken: data.nextPageToken || null };
}
async function searchVideos(query, { shorts = false, pageToken = "" } = {}) {
    const searchData = await ytFetch("search", {
        part: "snippet",
        type: "video",
        maxResults: 24,
        q: query,
        regionCode: state.region,
        safeSearch: "moderate",
        order: shorts ? "relevance" : state.sortOrder,
        videoDuration: shorts ? "short" : state.durationFilter !== "any" ? state.durationFilter : undefined,
        pageToken,
    });
    const ids = (searchData.items || []).map((i) => i.id?.videoId).filter(Boolean);
    return { items: await fetchVideosByIds(ids), nextPageToken: searchData.nextPageToken || null };
}
async function getChannelInfo(channelId) {
    const data = await ytFetch("channels", { part: "snippet,statistics,brandingSettings,contentDetails", id: channelId });
    const c = (data.items || [])[0];
    if (!c) throw new Error("This channel could not be found.");
    const t = c.snippet?.thumbnails || {};
    const info = {
        id: c.id,
        title: c.snippet?.title || "Channel",
        description: c.snippet?.description || "",
        thumb: t.medium?.url || t.high?.url || t.default?.url || "",
        banner: c.brandingSettings?.image?.bannerExternalUrl || "",
        subs: c.statistics?.hiddenSubscriberCount ? "" : c.statistics?.subscriberCount || "",
        videoCount: c.statistics?.videoCount || "",
        uploads: c.contentDetails?.relatedPlaylists?.uploads || "",
    };
    channelCache.set(info.id, { title: info.title, thumb: info.thumb, subs: info.subs });
    return info;
}
async function fetchChannelVideos(channelId, pageToken = "") {
    const info = await getChannelInfo(channelId);
    if (!info.uploads) return { items: [], nextPageToken: null };
    const data = await ytFetch("playlistItems", { part: "contentDetails", playlistId: info.uploads, maxResults: 24, pageToken });
    const ids = (data.items || []).map((i) => i.contentDetails?.videoId).filter(Boolean);
    return { items: await fetchVideosByIds(ids), nextPageToken: data.nextPageToken || null };
}

// ---------- Following ----------
function isFollowing(id) { return readList(STORAGE.follows).some((c) => c.id === id); }
function toggleFollow(channel) {
    if (!channel?.id) return false;
    const list = readList(STORAGE.follows);
    const exists = list.some((c) => c.id === channel.id);
    writeJSON(STORAGE.follows, exists ? list.filter((c) => c.id !== channel.id) : [{ id: channel.id, title: channel.title, thumb: channel.thumb || channelCache.get(channel.id)?.thumb || "" }, ...list].slice(0, 100));
    renderFollowNav();
    showToast(exists ? `Unfollowed ${channel.title}` : `Following ${channel.title}`);
    return !exists;
}
function paintFollowBtn(btn, channelId) {
    if (!channelId) { btn.textContent = ""; return; }
    const on = isFollowing(channelId);
    btn.textContent = on ? "Following" : "Follow";
    btn.classList.toggle("following", on);
}
function renderFollowNav() {
    const list = readList(STORAGE.follows);
    els.followNavList.innerHTML = "";
    if (!list.length) {
        els.followNavList.appendChild(el("div", "nav-empty", "Follow channels you love and they'll appear here."));
        return;
    }
    list.forEach((c) => {
        const btn = el("button", `nav-item ${state.view === "channel" && state.channel?.id === c.id ? "active" : ""}`.trim());
        btn.title = c.title;
        btn.append(createAvatar(c.title, "follow-avatar", c.id, c.thumb), el("span", "", c.title));
        btn.addEventListener("click", () => openChannel(c.id, c.title));
        els.followNavList.appendChild(btn);
    });
}

// ---------- Playlists ----------
function renderPlaylistNav() {
    const playlists = readList(STORAGE.playlists);
    els.playlistNavList.innerHTML = "";
    playlists.forEach((pl) => {
        const btn = el("button", `nav-item ${state.view === "playlist" && state.activePlaylistId === pl.id ? "active" : ""}`.trim());
        btn.innerHTML = icon("list", 18);
        const count = el("em", "nav-count", String(pl.videos.length || ""));
        btn.append(el("span", "", pl.name), count);
        btn.addEventListener("click", () => {
            state.activePlaylistId = pl.id;
            switchView("playlist");
        });
        els.playlistNavList.appendChild(btn);
    });
}
function createPlaylist(name) {
    const clean = name.trim();
    if (!clean) return null;
    const list = readList(STORAGE.playlists);
    const pl = { id: `pl_${Date.now()}`, name: clean, videos: [] };
    list.push(pl);
    writeJSON(STORAGE.playlists, list);
    renderPlaylistNav();
    return pl;
}
function toggleVideoInPlaylist(playlistId, video) {
    const list = readList(STORAGE.playlists);
    const pl = list.find((p) => p.id === playlistId);
    if (!pl) return false;
    const exists = pl.videos.some((v) => v.id === video.id);
    pl.videos = exists ? pl.videos.filter((v) => v.id !== video.id) : [video, ...pl.videos];
    writeJSON(STORAGE.playlists, list);
    renderPlaylistNav();
    return !exists;
}
function openPlaylistPicker(video) {
    if (!video) return;
    const playlists = readList(STORAGE.playlists);
    els.playlistPickerList.innerHTML = "";
    if (!playlists.length) {
        els.playlistPickerList.appendChild(el("div", "comments-empty", "Create your first playlist below."));
    } else {
        playlists.forEach((pl) => {
            const inList = pl.videos.some((v) => v.id === video.id);
            const item = el("button", `playlist-picker-item ${inList ? "in-list" : ""}`.trim());
            item.type = "button";
            item.append(el("span", "", pl.name), el("span", "", inList ? "✓ Added" : "+ Add"));
            item.addEventListener("click", () => {
                const added = toggleVideoInPlaylist(pl.id, video);
                showToast(added ? `Saved to "${pl.name}"` : `Removed from "${pl.name}"`);
                openPlaylistPicker(video);
            });
            els.playlistPickerList.appendChild(item);
        });
    }
    els.playlistModal.classList.remove("hidden");
}

// ---------- Header ----------
function usingSearch() {
    return Boolean(state.searchQuery) || state.sortOrder !== "relevance" || state.durationFilter !== "any";
}
function renderHeaderMeta() {
    els.headerActions.innerHTML = "";
    els.sectionHeader.classList.toggle("hidden", state.view === "channel");
    if (state.view === "channel") return;

    if (state.view === "playlist") {
        const pl = readList(STORAGE.playlists).find((p) => p.id === state.activePlaylistId);
        els.pageTitle.textContent = pl ? pl.name : "Playlist";
        els.pageSubtitle.textContent = pl ? `${pl.videos.length} saved video${pl.videos.length === 1 ? "" : "s"}` : "";
        if (pl) {
            if (pl.videos.length) {
                const playAll = el("button", "btn-primary");
                playAll.innerHTML = `${icon("play", 16)}<span>Play all</span>`;
                playAll.addEventListener("click", () => { state.queue = pl.videos.slice(); openWatchModal(pl.videos[0]); });
                els.headerActions.appendChild(playAll);
            }
            const del = el("button", "btn-secondary", "Delete playlist");
            del.addEventListener("click", () => {
                writeJSON(STORAGE.playlists, readList(STORAGE.playlists).filter((p) => p.id !== pl.id));
                renderPlaylistNav();
                showToast(`Deleted "${pl.name}"`);
                switchView("home");
            });
            els.headerActions.appendChild(del);
        }
        return;
    }

    const meta = VIEW_META[state.view] || VIEW_META.home;
    if (state.view === "home" && state.searchQuery) {
        els.pageTitle.textContent = `Results for "${state.searchQuery}"`;
        els.pageSubtitle.textContent = "Live from YouTube — keep scrolling for more";
    } else if (state.view === "home") {
        els.pageTitle.textContent = state.category === "All" ? "Discover" : state.category;
        els.pageSubtitle.textContent = `Trending in ${regionName()} right now`;
    } else {
        els.pageTitle.textContent = meta.title;
        els.pageSubtitle.textContent = meta.subtitle;
    }

    if (["history", "later", "liked"].includes(state.view)) {
        const keyMap = { history: STORAGE.history, later: STORAGE.later, liked: STORAGE.liked };
        const list = readList(keyMap[state.view]);
        if (list.length) {
            if (state.view !== "history") {
                const playAll = el("button", "btn-primary");
                playAll.innerHTML = `${icon("play", 16)}<span>Play all</span>`;
                playAll.addEventListener("click", () => { state.queue = list.slice(); openWatchModal(list[0]); });
                els.headerActions.appendChild(playAll);
            }
            const clearBtn = el("button", "btn-secondary", "Clear all");
            const view = state.view;
            clearBtn.addEventListener("click", () => {
                writeList(keyMap[view], []);
                if (view === "history") writeJSON(STORAGE.progress, {});
                showToast("List cleared");
                switchView(view);
            });
            els.headerActions.appendChild(clearBtn);
        }
    }
}
function renderChips() {
    els.chipsBar.innerHTML = "";
    CATEGORIES.forEach((cat) => {
        const btn = el("button", `chip ${state.category === cat.label && !state.searchQuery ? "active" : ""}`.trim(), cat.label);
        btn.addEventListener("click", () => {
            state.category = cat.label;
            state.searchQuery = "";
            els.searchInput.value = "";
            renderChips();
            renderHeaderMeta();
            loadFeed(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
        els.chipsBar.appendChild(btn);
    });
}
function renderRegionSelect() {
    els.regionSelect.innerHTML = "";
    REGIONS.forEach(([code, name]) => {
        const opt = el("option", "", name);
        opt.value = code;
        els.regionSelect.appendChild(opt);
    });
    els.regionSelect.value = state.region;
}

// ---------- Hero carousel ----------
const hero = { slides: [], index: 0, timer: null };
function stopHero() {
    clearInterval(hero.timer);
    hero.timer = null;
}
function renderHero(videos) {
    stopHero();
    hero.slides = (videos || []).filter((v) => v && v.thumbnail);
    hero.index = 0;
    if (!hero.slides.length) {
        els.heroSection.classList.add("hidden");
        els.heroSection.innerHTML = "";
        return;
    }
    els.heroSection.classList.remove("hidden");
    paintHeroSlide();
    if (hero.slides.length > 1) {
        hero.timer = setInterval(() => {
            const busy = document.hidden || els.heroSection.matches(":hover") || (state.currentVideo && !state.mini) || state.view !== "home";
            if (!busy) showHeroSlide((hero.index + 1) % hero.slides.length);
        }, 7000);
    }
}
function showHeroSlide(index) {
    els.heroSection.classList.add("swapping");
    setTimeout(() => {
        hero.index = index;
        paintHeroSlide();
        els.heroSection.classList.remove("swapping");
    }, 320);
}
function paintHeroSlide() {
    const video = hero.slides[hero.index];
    if (!video) return;
    const root = els.heroSection;
    root.innerHTML = "";

    const backdrop = el("div", "hero-backdrop");
    backdrop.style.backgroundImage = `url("${video.thumbnail}")`;

    const content = el("div", "hero-content");
    const badge = el("div", "hero-badge", state.searchQuery ? "Top match" : `#${hero.index + 1} trending in ${regionName()}`);
    const title = el("h2", "hero-title", video.title);
    const desc = el("p", "hero-desc", video.description.split("\n").find((l) => l.trim()) || "");
    const meta = el("div", "hero-meta");
    meta.append(createAvatar(video.channel, "avatar-sm", video.channelId), el("strong", "", video.channel));
    const line = metaLine(video);
    if (line) meta.append(document.createTextNode(`• ${line}`));

    const actions = el("div", "hero-actions");
    const playBtn = el("button", "btn-primary");
    playBtn.innerHTML = `${icon("play", 18)}<span>${resumePoint(video.id) ? "Resume" : "Play"}</span>`;
    playBtn.addEventListener("click", (e) => { e.stopPropagation(); openWatchModal(video); });
    const saveBtn = el("button", "btn-secondary");
    const syncSave = () => {
        const saved = hasVideo(STORAGE.later, video.id);
        saveBtn.classList.toggle("active", saved);
        saveBtn.innerHTML = saved ? `${icon("check", 16)}<span>Saved</span>` : `${icon("clock", 16)}<span>Watch later</span>`;
    };
    syncSave();
    saveBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const saved = toggleVideo(STORAGE.later, video);
        syncSave();
        showToast(saved ? "Added to Watch Later" : "Removed from Watch Later");
    });
    actions.append(playBtn, saveBtn);
    content.append(badge, title);
    if (desc.textContent) content.append(desc);
    content.append(meta, actions);
    root.append(backdrop, content);

    if (hero.slides.length > 1) {
        const dots = el("div", "hero-dots");
        hero.slides.forEach((_, i) => {
            const dot = el("button", `hero-dot ${i === hero.index ? "active" : ""}`.trim());
            dot.setAttribute("aria-label", `Show featured video ${i + 1}`);
            dot.addEventListener("click", (e) => { e.stopPropagation(); if (i !== hero.index) showHeroSlide(i); });
            dots.appendChild(dot);
        });
        root.appendChild(dots);
    }
}
els.heroSection.addEventListener("click", () => {
    const video = hero.slides[hero.index];
    if (video) openWatchModal(video);
});

// ---------- Cards ----------
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
let previewTimer = null;
let previewFrame = null;
function removePreview() {
    clearTimeout(previewTimer);
    if (previewFrame) {
        previewFrame.parentElement?.classList.remove("previewing");
        previewFrame.remove();
        previewFrame = null;
    }
}
function attachHoverPreview(thumbWrap, video) {
    if (!canHover) return;
    thumbWrap.addEventListener("mouseenter", () => {
        clearTimeout(previewTimer);
        previewTimer = setTimeout(() => {
            removePreview();
            if (state.currentVideo && !state.mini) return;
            const frame = document.createElement("iframe");
            frame.className = "hover-preview";
            frame.src = `https://www.youtube.com/embed/${encodeURIComponent(video.id)}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1`;
            frame.allow = "autoplay; encrypted-media";
            frame.tabIndex = -1;
            frame.setAttribute("aria-hidden", "true");
            thumbWrap.appendChild(frame);
            thumbWrap.classList.add("previewing");
            previewFrame = frame;
        }, 900);
    });
    thumbWrap.addEventListener("mouseleave", removePreview);
}
function setProgressBar(thumbWrap, id) {
    const ratio = progressRatio(id);
    let track = thumbWrap.querySelector(".progress-track");
    if (ratio < 0.02) { track?.remove(); return; }
    if (!track) {
        track = el("div", "progress-track");
        track.appendChild(el("div", "progress-bar"));
        thumbWrap.appendChild(track);
    }
    track.firstChild.style.width = `${Math.round(ratio * 100)}%`;
}
function refreshProgressBars(id) {
    document.querySelectorAll(`.video-card[data-vid="${CSS.escape(id)}"] .thumb-wrap`).forEach((w) => setProgressBar(w, id));
}
function createVideoCard(video, { onRemove = null } = {}) {
    const card = el("article", "video-card");
    card.dataset.vid = video.id;

    const thumbWrap = el("div", "thumb-wrap");
    const img = document.createElement("img");
    img.src = video.thumbnail;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    const scrim = el("div", "thumb-scrim");
    const playOverlay = el("div", "play-overlay");
    playOverlay.innerHTML = `<div class="play-overlay-circle">${icon("play", 20)}</div>`;

    const saveBtn = el("button", `quick-save-btn ${hasVideo(STORAGE.later, video.id) ? "saved" : ""}`.trim());
    saveBtn.title = "Watch later";
    saveBtn.setAttribute("aria-label", "Save to Watch Later");
    saveBtn.innerHTML = hasVideo(STORAGE.later, video.id) ? icon("check", 16) : icon("clock", 16);
    saveBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const saved = toggleVideo(STORAGE.later, video);
        saveBtn.classList.toggle("saved", saved);
        saveBtn.innerHTML = saved ? icon("check", 16) : icon("clock", 16);
        showToast(saved ? "Added to Watch Later" : "Removed from Watch Later");
    });
    thumbWrap.append(img, scrim, playOverlay, saveBtn);

    if (onRemove) {
        const rm = el("button", "quick-save-btn remove-btn");
        rm.title = "Remove from this list";
        rm.setAttribute("aria-label", "Remove from this list");
        rm.innerHTML = icon("x", 16);
        rm.addEventListener("click", (e) => { e.stopPropagation(); onRemove(video); card.remove(); });
        thumbWrap.appendChild(rm);
    }
    if (video.isLive) thumbWrap.appendChild(el("span", "live-badge", "LIVE"));
    else if (video.duration) thumbWrap.appendChild(el("span", "duration", video.duration));
    setProgressBar(thumbWrap, video.id);
    attachHoverPreview(thumbWrap, video);

    const body = el("div", "card-body");
    const avatar = createAvatar(video.channel, "", video.channelId);
    const text = el("div", "card-text");
    const title = el("h3", "video-title", video.title);
    const channel = el("button", "video-channel link-btn", video.channel);
    const goChannel = (e) => { e.stopPropagation(); openChannel(video.channelId, video.channel); };
    if (video.channelId) {
        avatar.classList.add("clickable");
        avatar.addEventListener("click", goChannel);
        channel.addEventListener("click", goChannel);
    }
    const meta = el("div", "video-meta", metaLine(video));
    text.append(title, channel, meta);
    body.append(avatar, text);
    card.append(thumbWrap, body);
    card.addEventListener("click", () => openWatchModal(video));
    return card;
}
function createTopCard(video, rank) {
    const card = el("article", "top-card");
    const num = el("div", "top-num", String(rank));
    const thumb = el("div", "top-thumb");
    const img = document.createElement("img");
    img.src = video.thumbnail; img.alt = ""; img.loading = "lazy";
    const info = el("div", "top-info");
    info.append(el("div", "top-title", video.title), el("div", "top-sub", [video.channel, formatViews(video.viewCount)].filter(Boolean).join(" • ")));
    thumb.append(img, info);
    card.append(num, thumb);
    card.addEventListener("click", () => openWatchModal(video));
    return card;
}
function renderContinueShelf() {
    const show = state.view === "home" && !state.searchQuery;
    const list = show
        ? readList(STORAGE.history).filter((v) => { const r = progressRatio(v.id); return r > 0.03 && r < 0.95; }).slice(0, 12)
        : [];
    els.continueShelf.classList.toggle("hidden", !list.length);
    els.continueRow.innerHTML = "";
    list.forEach((v) => els.continueRow.appendChild(createVideoCard(v)));
}
function renderTopShelf(videos) {
    els.topShelf.classList.toggle("hidden", !videos.length);
    els.topRow.innerHTML = "";
    els.topShelfTitle.textContent = `Top ${videos.length} in ${regionName()} today`;
    videos.forEach((v, i) => els.topRow.appendChild(createTopCard(v, i + 1)));
}

// ---------- Shorts ----------
let activeShort = null;
const shortsObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        const card = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) playShort(card);
        else if (card === activeShort) stopShort(card);
    });
}, { root: document.getElementById("shortsContainer"), threshold: [0, 0.6] });

function playShort(card) {
    if (activeShort === card) return;
    if (activeShort) stopShort(activeShort);
    activeShort = card;
    const stage = card.querySelector(".short-stage");
    const id = card.dataset.vid;
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&loop=1&playlist=${encodeURIComponent(id)}&rel=0&modestbranding=1&playsinline=1`;
    iframe.title = card.dataset.title || "Short";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    stage.appendChild(iframe);
}
function stopShort(card) {
    card.querySelector(".short-stage iframe")?.remove();
    if (activeShort === card) activeShort = null;
}
function stopAllShorts() {
    if (activeShort) stopShort(activeShort);
}
function appendShortCards(shorts) {
    shorts.forEach((short) => {
        const card = el("article", "short-card");
        card.dataset.vid = short.id;
        card.dataset.title = short.title;

        const frame = el("div", "short-frame");
        const stage = el("div", "short-stage");
        const poster = document.createElement("img");
        poster.className = "short-poster";
        poster.alt = "";
        poster.loading = "lazy";
        poster.src = `https://i.ytimg.com/vi/${encodeURIComponent(short.id)}/oar2.jpg`;
        poster.addEventListener("error", () => { if (poster.src !== short.thumbnail) poster.src = short.thumbnail; }, { once: true });
        const glyph = el("div", "short-play");
        glyph.innerHTML = `<span>${icon("play", 26)}</span>`;
        stage.append(poster, glyph);

        const info = el("div", "short-info");
        const ch = el("div", "short-channel", [short.channel, formatViews(short.viewCount)].filter(Boolean).join(" • "));
        if (short.channelId) ch.addEventListener("click", () => openChannel(short.channelId, short.channel));
        info.append(el("div", "short-title", short.title), ch);
        frame.append(stage, info);

        const rail = el("div", "short-rail");
        const railItem = (btn, label) => { const w = el("div", "rail-item"); w.append(btn); if (label) w.append(el("span", "", label)); return w; };

        const likeBtn = el("button", `rail-btn ${hasVideo(STORAGE.liked, short.id) ? "active" : ""}`.trim());
        likeBtn.setAttribute("aria-label", "Like");
        likeBtn.innerHTML = hasVideo(STORAGE.liked, short.id) ? icon("heartFilled", 18) : icon("heart", 18);
        likeBtn.addEventListener("click", () => {
            const liked = toggleVideo(STORAGE.liked, short);
            likeBtn.classList.toggle("active", liked);
            likeBtn.innerHTML = liked ? icon("heartFilled", 18) : icon("heart", 18);
            showToast(liked ? "Liked" : "Removed from Liked");
        });
        const saveBtn = el("button", `rail-btn ${hasVideo(STORAGE.later, short.id) ? "active" : ""}`.trim());
        saveBtn.setAttribute("aria-label", "Watch later");
        saveBtn.innerHTML = hasVideo(STORAGE.later, short.id) ? icon("check", 18) : icon("clock", 18);
        saveBtn.addEventListener("click", () => {
            const saved = toggleVideo(STORAGE.later, short);
            saveBtn.classList.toggle("active", saved);
            saveBtn.innerHTML = saved ? icon("check", 18) : icon("clock", 18);
            showToast(saved ? "Added to Watch Later" : "Removed from Watch Later");
        });
        const shareBtn = el("button", "rail-btn");
        shareBtn.setAttribute("aria-label", "Share");
        shareBtn.innerHTML = icon("share", 18);
        shareBtn.addEventListener("click", () => shareVideo(short));
        const openBtn = el("a", "rail-btn");
        openBtn.href = `https://www.youtube.com/shorts/${encodeURIComponent(short.id)}`;
        openBtn.target = "_blank";
        openBtn.rel = "noopener noreferrer";
        openBtn.setAttribute("aria-label", "Open on YouTube");
        openBtn.innerHTML = icon("external", 18);
        rail.append(railItem(likeBtn, formatCount(short.likeCount)), railItem(saveBtn, "Later"), railItem(shareBtn, "Share"), railItem(openBtn));
        card.append(frame, rail);
        els.shortsContainer.appendChild(card);
        shortsObserver.observe(card);
    });
}
function scrollShorts(dir) {
    const cards = [...els.shortsContainer.querySelectorAll(".short-card")];
    if (!cards.length) return;
    const idx = Math.max(0, cards.indexOf(activeShort));
    const target = cards[Math.min(cards.length - 1, Math.max(0, idx + dir))];
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---------- Feed loading ----------
function setLayout(view) {
    const isHome = view === "home";
    const isShorts = view === "shorts";
    els.controlsBar.classList.toggle("hidden", !isHome);
    els.feedView.classList.toggle("hidden", isShorts);
    els.shortsView.classList.toggle("hidden", !isShorts);
    els.main.classList.toggle("shorts-mode", isShorts);
    els.channelHeader.classList.toggle("hidden", view !== "channel");
    if (!isHome) {
        renderHero(null);
        els.topShelf.classList.add("hidden");
        els.continueShelf.classList.add("hidden");
    }
    els.gridHeading.classList.add("hidden");
    if (!isShorts) stopAllShorts();
    removePreview();
}
function updateScrollFooter() {
    const pageable = state.view === "home" || state.view === "channel";
    const show = pageable && state.videos.length > 0;
    els.scrollSentinel.classList.toggle("hidden", !show);
    els.loadingMoreIndicator.classList.toggle("hidden", !state.isLoading);
    els.endOfFeedLabel.classList.toggle("hidden", state.isLoading || Boolean(state.nextPageToken) || !show);
}
function handleApiError(err) {
    updateScrollFooter();
    const nothingShown = !state.videos.length && !state.shorts.length;
    if (nothingShown) {
        els.feedView.innerHTML = "";
        renderHero(null);
    }
    if (err.message === "NO_API_KEY") {
        setStatus("Connect your free YouTube Data API v3 key to load real videos, comments and Shorts.", false, "Connect API key", openApiModal);
    } else if (!nothingShown) {
        showToast("Couldn't load more right now");
    } else if (BUILT_IN_KEY) {
        setStatus(err.message, true, "Try again", () => switchView(state.view));
    } else {
        setStatus(err.message, true, "Update key", openApiModal);
    }
}
async function getFeedPage(pageToken) {
    if (state.view === "channel") return fetchChannelVideos(state.channel.id, pageToken);
    const cat = CATEGORIES.find((c) => c.label === state.category) || CATEGORIES[0];
    if (usingSearch()) {
        return searchVideos(state.searchQuery || (cat.categoryId ? cat.label : "trending"), { pageToken });
    }
    try {
        return await fetchPopularVideos(pageToken, cat.categoryId);
    } catch (err) {
        // Some countries have no trending chart for a category: fall back to a search
        if (cat.categoryId && (err.status === 400 || err.status === 404)) return searchVideos(cat.label, { pageToken });
        throw err;
    }
}
async function loadFeed(append = false) {
    if (append && (state.isLoading || !state.nextPageToken)) return;
    const req = ++state.reqId;
    const view = state.view;

    if (!append) {
        setLayout(view);
        state.videos = [];
        state.nextPageToken = null;
        setStatus("");
        if (state.apiKey) renderSkeletons(8); else els.feedView.innerHTML = "";
    }
    state.isLoading = true;
    updateScrollFooter();

    try {
        const result = await getFeedPage(append ? state.nextPageToken : "");
        if (req !== state.reqId) return;

        const existingIds = new Set(state.videos.map((v) => v.id));
        const fresh = result.items.filter((v) => v.id && !existingIds.has(v.id));
        state.videos = append ? [...state.videos, ...fresh] : fresh;
        state.nextPageToken = result.nextPageToken;

        if (append) {
            fresh.forEach((v) => els.feedView.appendChild(createVideoCard(v)));
        } else {
            els.feedView.innerHTML = "";
            let gridStart = 0;
            if (view === "home" && state.videos.length) {
                const trendingAll = !usingSearch() && state.category === "All";
                renderHero(state.videos.slice(0, trendingAll ? 5 : 4));
                renderContinueShelf();
                if (trendingAll && state.videos.length >= 14) {
                    renderTopShelf(state.videos.slice(0, 10));
                    gridStart = 10;
                } else {
                    els.topShelf.classList.add("hidden");
                }
                els.gridHeading.innerHTML = `${icon(state.searchQuery ? "search" : "trend", 18)}<span></span>`;
                els.gridHeading.querySelector("span").textContent = state.searchQuery ? "All results" : gridStart ? "More trending videos" : `Trending ${state.category === "All" ? "now" : state.category.toLowerCase()}`;
                els.gridHeading.classList.remove("hidden");
            }
            state.videos.slice(gridStart).forEach((v) => els.feedView.appendChild(createVideoCard(v)));
            if (!state.videos.length) {
                renderHero(null);
                renderEmptyState("search", "Nothing found", view === "channel" ? "This channel has no public videos yet." : "Try a different search, category or filter.");
            }
        }
        hydrateChannels(fresh);
    } catch (err) {
        if (req !== state.reqId) return;
        state.isLoading = false;
        handleApiError(err);
    } finally {
        if (req === state.reqId) {
            state.isLoading = false;
            updateScrollFooter();
        }
    }
}
async function loadShortsFeed(append = false) {
    if (append && (state.isLoading || !state.nextPageToken)) return;
    const req = ++state.reqId;

    if (!append) {
        setLayout("shorts");
        els.scrollSentinel.classList.add("hidden");
        state.shorts = [];
        state.videos = [];
        state.nextPageToken = null;
        stopAllShorts();
        els.shortsContainer.innerHTML = "";
        setStatus(state.apiKey ? "Loading Shorts..." : "");
    }
    state.isLoading = true;
    try {
        const query = state.searchQuery ? `${state.searchQuery} #shorts` : "#shorts";
        const result = await searchVideos(query, { shorts: true, pageToken: append ? state.nextPageToken : "" });
        if (req !== state.reqId) return;
        const existingIds = new Set(state.shorts.map((v) => v.id));
        const fresh = result.items.filter((v) => v.id && !existingIds.has(v.id) && !v.isLive && (!v.durationSec || v.durationSec <= 185));
        state.shorts = append ? [...state.shorts, ...fresh] : fresh;
        state.nextPageToken = result.nextPageToken;
        appendShortCards(fresh);
        setStatus(state.shorts.length ? "" : "No Shorts found.");
    } catch (err) {
        if (req !== state.reqId) return;
        state.isLoading = false;
        handleApiError(err);
    } finally {
        if (req === state.reqId) state.isLoading = false;
    }
}
function loadSavedList(list, empty, onRemove) {
    state.reqId++;
    state.isLoading = false;
    setLayout(state.view);
    els.scrollSentinel.classList.add("hidden");
    state.videos = list;
    state.nextPageToken = null;
    setStatus("");
    els.feedView.innerHTML = "";
    if (!list.length) { renderEmptyState(empty.icon, empty.title, empty.text); return; }
    list.forEach((v) => els.feedView.appendChild(createVideoCard(v, { onRemove })));
    hydrateChannels(list);
}

// ---------- Channel page ----------
async function renderChannelHeader() {
    const target = state.channel;
    const root = els.channelHeader;
    root.innerHTML = "";
    const banner = el("div", "channel-banner");
    const infoRow = el("div", "channel-info");
    const avatar = createAvatar(target.title, "", target.id);
    const text = el("div", "channel-text");
    const name = el("div", "channel-name", target.title || "Channel");
    const stats = el("div", "channel-stats", "");
    const about = el("div", "channel-about", "");
    text.append(name, stats, about);
    const follow = el("button", "follow-btn");
    paintFollowBtn(follow, target.id);
    let info = { id: target.id, title: target.title, thumb: "" };
    follow.addEventListener("click", () => { toggleFollow(info); paintFollowBtn(follow, info.id); });
    const yt = el("a", "btn-secondary");
    yt.href = `https://www.youtube.com/channel/${encodeURIComponent(target.id)}`;
    yt.target = "_blank";
    yt.rel = "noopener noreferrer";
    yt.innerHTML = `${icon("external", 16)}<span>YouTube</span>`;
    infoRow.append(avatar, text, follow, yt);
    root.append(banner, infoRow);
    try {
        info = await getChannelInfo(target.id);
        if (state.channel !== target) return;
        target.title = info.title;
        name.textContent = info.title;
        paintAvatar(avatar, info.title, info.id, info.thumb);
        if (info.banner) banner.style.backgroundImage = `url("${info.banner}=w1707-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj")`;
        stats.textContent = [info.subs ? `${formatCount(info.subs)} subscribers` : "", info.videoCount ? `${formatCount(info.videoCount)} videos` : ""].filter(Boolean).join(" • ");
        about.textContent = info.description.split("\n").find((l) => l.trim()) || "";
        document.title = `${info.title} — StreamTube`;
    } catch { /* the feed loader reports the error */ }
}
function openChannel(id, title) {
    if (!id) { showToast("Channel page isn't available for this video"); return; }
    if (state.currentVideo && !state.mini) minimizePlayer(true);
    closeSidebarDrawer();
    state.channel = { id, title: title || "Channel" };
    switchView("channel");
    window.scrollTo({ top: 0 });
}

// ---------- Views ----------
function switchView(view) {
    state.view = view;
    document.title = "StreamTube — Watch better";
    document.querySelectorAll(".nav-item[data-view], .bnav-item[data-view]").forEach((btn) => btn.classList.toggle("active", btn.dataset.view === view));
    renderPlaylistNav();
    renderFollowNav();
    renderHeaderMeta();
    closeSidebarDrawer();
    const afterRemove = () => { renderHeaderMeta(); if (!state.videos.length) switchView(view); };
    const remover = (key) => (video) => {
        writeList(key, readList(key).filter((v) => v.id !== video.id));
        state.videos = state.videos.filter((v) => v.id !== video.id);
        afterRemove();
    };
    if (view === "home") loadFeed(false);
    if (view === "channel") { renderChannelHeader(); loadFeed(false); }
    if (view === "shorts") loadShortsFeed(false);
    if (view === "history") loadSavedList(readList(STORAGE.history), { icon: "history", title: "Nothing watched yet", text: "Videos you play will show up here so you can find them again." }, remover(STORAGE.history));
    if (view === "later") loadSavedList(readList(STORAGE.later), { icon: "clock", title: "Your queue is empty", text: "Tap the clock on any video to save it for later." }, remover(STORAGE.later));
    if (view === "liked") loadSavedList(readList(STORAGE.liked), { icon: "heart", title: "No liked videos yet", text: "Tap Like on a video and it will be kept here." }, remover(STORAGE.liked));
    if (view === "playlist") {
        const pl = readList(STORAGE.playlists).find((p) => p.id === state.activePlaylistId);
        loadSavedList(pl ? pl.videos : [], { icon: "list", title: "This playlist is empty", text: "Open any video and tap Playlist to add it here." }, (video) => {
            toggleVideoInPlaylist(state.activePlaylistId, video);
            state.videos = state.videos.filter((v) => v.id !== video.id);
            afterRemove();
        });
    }
}
function goHome() {
    state.category = "All";
    state.searchQuery = "";
    state.sortOrder = "relevance";
    state.durationFilter = "any";
    els.searchInput.value = "";
    els.sortSelect.value = "relevance";
    els.durationSelect.value = "any";
    renderChips();
    switchView("home");
    window.scrollTo({ top: 0 });
}
function runSearch(term) {
    const q = term.trim();
    if (!q) return;
    saveSearchTerm(q);
    els.searchInput.value = q;
    els.searchDropdown.classList.add("hidden");
    els.searchInput.blur();
    state.searchQuery = q;
    state.category = "All";
    renderChips();
    if (state.view === "shorts") { renderHeaderMeta(); loadShortsFeed(false); }
    else { switchView("home"); window.scrollTo({ top: 0 }); }
}

// ---------- Player ----------
let ytPlayer = null;
let ytReady = false;
let sleepTimer = null;
let sleepMinutes = 0;
const SPEEDS = [1, 1.25, 1.5, 1.75, 2, 0.5, 0.75];
const SLEEP_STEPS = [0, 15, 30, 60];

function embedUrl(id, start = 0) {
    const p = new URLSearchParams({ autoplay: "1", rel: "0", enablejsapi: "1", playsinline: "1", modestbranding: "1" });
    if (/^https?:$/.test(location.protocol)) p.set("origin", location.origin);
    if (start > 0) p.set("start", String(Math.floor(start)));
    return `https://www.youtube.com/embed/${encodeURIComponent(id)}?${p}`;
}
function player() { return ytReady && ytPlayer ? ytPlayer : null; }
function bindPlayer() {
    if (ytPlayer || !window.YT?.Player || !els.watchPlayer.getAttribute("src")) return;
    try {
        ytPlayer = new YT.Player(els.watchPlayer, {
            events: {
                onReady: () => { ytReady = true; applyRate(); },
                onStateChange: onPlayerState,
            },
        });
    } catch { ytPlayer = null; }
}
window.onYouTubeIframeAPIReady = bindPlayer;
(function loadPlayerApi() {
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    document.head.appendChild(s);
})();

function playInPlayer(id, start) {
    const p = player();
    if (p) {
        try { p.loadVideoById({ videoId: id, startSeconds: start || 0 }); return; }
        catch { /* fall through to a plain reload */ }
    }
    els.watchPlayer.src = embedUrl(id, start);
    bindPlayer();
}
function stopPlayer() {
    const p = player();
    if (p) { try { p.stopVideo(); return; } catch { /* fall through */ } }
    els.watchPlayer.removeAttribute("src");
    if (ytPlayer && !ytReady) ytPlayer = null;
}
function applyRate() {
    const p = player();
    if (p && state.rate !== 1) { try { p.setPlaybackRate(state.rate); } catch { /* ignore */ } }
}
function onPlayerState(e) {
    if (e.data === 1) applyRate();
    if (e.data === 0 && state.currentVideo) {
        const id = state.currentVideo.id;
        const map = getProgressMap();
        delete map[id];
        writeJSON(STORAGE.progress, map);
        refreshProgressBars(id);
        if (state.loop) {
            try { ytPlayer.seekTo(0, true); ytPlayer.playVideo(); } catch { /* ignore */ }
        } else if (state.autoplay) {
            playNext(true);
        }
    }
}
function saveProgressNow() {
    const p = player();
    if (!p || !state.currentVideo) return;
    try {
        const t = p.getCurrentTime();
        const d = p.getDuration();
        if (d > 0 && t > 0) setProgress(state.currentVideo.id, t, d);
    } catch { /* ignore */ }
}
setInterval(saveProgressNow, 5000);
window.addEventListener("pagehide", saveProgressNow);

function needPlayer() {
    const p = player();
    if (!p) showToast("Use the controls inside the video for this");
    return p;
}
function togglePlay() {
    const p = needPlayer();
    if (!p) return;
    try { p.getPlayerState() === 1 ? p.pauseVideo() : p.playVideo(); } catch { /* ignore */ }
}
function seekBy(seconds) {
    const p = needPlayer();
    if (!p) return;
    try { p.seekTo(Math.max(0, p.getCurrentTime() + seconds), true); } catch { /* ignore */ }
}
function toggleMute() {
    const p = needPlayer();
    if (!p) return;
    try { if (p.isMuted()) { p.unMute(); showToast("Sound on"); } else { p.mute(); showToast("Muted"); } } catch { /* ignore */ }
}
function toggleFullscreen() {
    if (document.fullscreenElement) { document.exitFullscreen?.(); return; }
    els.playerWrap.requestFullscreen?.().catch(() => showToast("Use the full screen button inside the video"));
}
function updateToolButtons() {
    els.speedBtn.querySelector("span").textContent = `${state.rate}x`;
    els.speedBtn.classList.toggle("active", state.rate !== 1);
    els.loopBtn.classList.toggle("active", state.loop);
    els.autoplayBtn.classList.toggle("active", state.autoplay);
    els.autoplayBtn.querySelector("span").textContent = state.autoplay ? "Autoplay on" : "Autoplay off";
    els.sleepBtn.classList.toggle("active", sleepMinutes > 0);
    els.sleepBtn.querySelector("span").textContent = sleepMinutes ? `Sleep in ${sleepMinutes} min` : "Sleep timer";
}
function setSleep(minutes) {
    clearTimeout(sleepTimer);
    sleepMinutes = minutes;
    if (minutes) {
        sleepTimer = setTimeout(() => {
            sleepMinutes = 0;
            updateToolButtons();
            const p = player();
            if (p) { try { p.pauseVideo(); } catch { /* ignore */ } } else closeWatchModal();
            showToast("Sleep timer — playback paused");
        }, minutes * 60000);
    }
    updateToolButtons();
}

function updateWatchButtons() {
    const v = state.currentVideo;
    if (!v) return;
    const liked = hasVideo(STORAGE.liked, v.id);
    const saved = hasVideo(STORAGE.later, v.id);
    els.likeBtn.classList.toggle("active", liked);
    const likeLabel = v.likeCount ? formatCount(Number(v.likeCount) + (liked ? 1 : 0)) : liked ? "Liked" : "Like";
    els.likeBtn.innerHTML = `${icon(liked ? "heartFilled" : "heart", 16)}<span>${likeLabel}</span>`;
    els.saveLaterBtn.classList.toggle("active", saved);
    els.saveLaterBtn.innerHTML = saved ? `${icon("check", 16)}<span>Saved</span>` : `${icon("clock", 16)}<span>Watch later</span>`;
    paintFollowBtn(els.followBtn, v.channelId);
}
function updateWatchStats() {
    const v = state.currentVideo;
    if (!v) return;
    const subs = channelCache.get(v.channelId)?.subs;
    els.watchStats.textContent = [subs ? `${formatCount(subs)} subscribers` : "", metaLine(v)].filter(Boolean).join(" • ");
}
function renderDescription(text) {
    const box = els.watchDesc;
    box.innerHTML = "";
    box.classList.remove("expanded");
    const source = text || "No description.";
    const re = /(https?:\/\/[^\s<>"]+)|(\b(?:\d{1,2}:)?\d{1,2}:\d{2}\b)/g;
    let last = 0, m;
    while ((m = re.exec(source))) {
        if (m.index > last) box.appendChild(document.createTextNode(source.slice(last, m.index)));
        if (m[1]) {
            const a = el("a", "", m[1]);
            a.href = m[1];
            a.target = "_blank";
            a.rel = "noopener noreferrer nofollow";
            box.appendChild(a);
        } else {
            const parts = m[2].split(":").map(Number);
            const seconds = parts.reduce((acc, n) => acc * 60 + n, 0);
            const b = el("button", "ts-btn", m[2]);
            b.type = "button";
            b.addEventListener("click", () => {
                const p = needPlayer();
                if (p) { try { p.seekTo(seconds, true); p.playVideo(); } catch { /* ignore */ } }
            });
            box.appendChild(b);
        }
        last = re.lastIndex;
    }
    if (last < source.length) box.appendChild(document.createTextNode(source.slice(last)));
    requestAnimationFrame(() => {
        els.descToggleBtn.classList.toggle("hidden", box.scrollHeight <= box.clientHeight + 4);
        els.descToggleBtn.textContent = "Show more";
    });
}
function renderRelated() {
    const current = state.currentVideo;
    els.relatedList.innerHTML = "";
    if (!current) return;
    const idx = state.queue.findIndex((v) => v.id === current.id);
    const upcoming = [...state.queue.slice(idx + 1), ...state.queue.slice(0, Math.max(0, idx))].filter((v) => v.id !== current.id).slice(0, 14);
    if (!upcoming.length) {
        els.relatedList.appendChild(el("div", "comments-empty", "Browse the home page to line up more videos."));
        return;
    }
    upcoming.forEach((rel) => {
        const item = el("div", "related-item");
        const thumb = el("div", "related-thumb");
        const img = document.createElement("img");
        img.src = rel.thumbnail; img.alt = ""; img.loading = "lazy";
        thumb.appendChild(img);
        if (rel.duration) thumb.appendChild(el("span", "duration", rel.duration));
        const body = el("div");
        body.append(el("div", "related-title", rel.title), el("div", "related-channel", [rel.channel, formatViews(rel.viewCount)].filter(Boolean).join(" • ")));
        item.append(thumb, body);
        item.addEventListener("click", () => openWatchModal(rel));
        els.relatedList.appendChild(item);
    });
}

function setHash(id) {
    try { history.replaceState(null, "", id ? `#v=${encodeURIComponent(id)}` : location.pathname + location.search); } catch { /* ignore */ }
}

function openWatchModal(video, { keepMini = false } = {}) {
    if (!video || !video.id) return;
    removePreview();
    stopAllShorts();
    if (state.currentVideo?.id === video.id) { expandPlayer(); return; }
    saveProgressNow();
    if (state.currentVideo) refreshProgressBars(state.currentVideo.id);

    state.currentVideo = video;
    if (!state.queue.some((v) => v.id === video.id)) {
        state.queue = state.videos.some((v) => v.id === video.id) ? state.videos.slice() : [video, ...state.videos];
    }
    pushHistory(video);
    playInPlayer(video.id, resumePoint(video.id));

    els.watchAmbientGlow.style.backgroundImage = `url("${video.thumbnail}")`;
    els.watchTitle.textContent = video.title;
    els.watchChannel.textContent = video.channel;
    paintAvatar(els.watchAvatar, video.channel, video.channelId);
    els.miniTitle.textContent = video.title;
    els.miniChannel.textContent = video.channel;
    els.openExternalBtn.href = `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`;
    updateWatchStats();
    updateWatchButtons();
    updateToolButtons();
    renderDescription(video.description);
    renderRelated();
    loadComments(video.id, false);
    hydrateChannels([video]);

    const stayMini = keepMini && state.mini;
    els.watchModal.classList.remove("hidden");
    if (!stayMini) {
        state.mini = false;
        els.watchModal.classList.remove("mini");
        els.scrollTopBtn.classList.remove("shifted");
        document.body.style.overflow = "hidden";
        els.watchModal.querySelector(".watch-dialog").scrollTop = 0;
    }
    setHash(video.id);
    document.title = `${video.title} — StreamTube`;
}
function closeWatchModal() {
    saveProgressNow();
    const id = state.currentVideo?.id;
    stopPlayer();
    setSleep(0);
    state.currentVideo = null;
    state.mini = false;
    els.watchModal.classList.add("hidden");
    els.watchModal.classList.remove("mini");
    els.scrollTopBtn.classList.remove("shifted");
    document.body.style.overflow = "";
    if (document.fullscreenElement) document.exitFullscreen?.();
    setHash("");
    document.title = "StreamTube — Watch better";
    if (id) refreshProgressBars(id);
    if (state.view === "home") renderContinueShelf();
}
function minimizePlayer(silent = false) {
    if (!state.currentVideo || state.mini) return;
    state.mini = true;
    els.watchModal.classList.add("mini");
    els.scrollTopBtn.classList.add("shifted");
    document.body.style.overflow = "";
    if (silent !== true) showToast("Still playing — keep browsing");
}
function expandPlayer() {
    if (!state.currentVideo) return;
    state.mini = false;
    els.watchModal.classList.remove("hidden", "mini");
    els.scrollTopBtn.classList.remove("shifted");
    document.body.style.overflow = "hidden";
}
function playNext(auto = false) {
    const current = state.currentVideo;
    if (!current || !state.queue.length) return;
    const idx = state.queue.findIndex((v) => v.id === current.id);
    const next = state.queue[idx + 1] || state.queue.find((v) => v.id !== current.id);
    if (!next || next.id === current.id) { if (!auto) showToast("Nothing else in the queue"); return; }
    if (auto) showToast(`Up next: ${next.title}`);
    openWatchModal(next, { keepMini: true });
}
async function shareVideo(video) {
    if (!video) return;
    const onWeb = /^https?:$/.test(location.protocol);
    const url = onWeb ? `${location.origin}${location.pathname}#v=${encodeURIComponent(video.id)}` : `https://www.youtube.com/watch?v=${video.id}`;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
        try { await navigator.share({ title: video.title, url }); return; } catch { /* cancelled: fall back to copy */ }
    }
    try {
        await navigator.clipboard.writeText(url);
        showToast("Link copied");
    } catch {
        showToast("Couldn't copy the link");
    }
}

// ---------- Comments ----------
async function loadComments(videoId, append) {
    if (!append) {
        els.commentsList.innerHTML = "";
        els.commentsList.appendChild(el("div", "comments-empty", "Loading comments..."));
        els.commentsCount.textContent = "Loading";
        els.moreCommentsBtn.classList.add("hidden");
        state.commentsToken = null;
    }
    try {
        const data = await ytFetch("commentThreads", {
            part: "snippet",
            videoId,
            maxResults: 20,
            order: "relevance",
            textFormat: "plainText",
            pageToken: append ? state.commentsToken : "",
        });
        if (state.currentVideo?.id !== videoId) return;
        const items = data.items || [];
        if (!append) els.commentsList.innerHTML = "";
        if (!items.length && !append) {
            els.commentsCount.textContent = "0";
            els.commentsList.appendChild(el("div", "comments-empty", "No comments yet."));
            return;
        }
        items.forEach((thread) => {
            const c = thread.snippet?.topLevelComment?.snippet;
            if (!c) return;
            const row = el("div", "comment-item");
            let avatar;
            if (c.authorProfileImageUrl) {
                avatar = document.createElement("img");
                avatar.className = "comment-avatar";
                avatar.src = c.authorProfileImageUrl;
                avatar.alt = "";
                avatar.loading = "lazy";
                avatar.referrerPolicy = "no-referrer";
            } else {
                avatar = createAvatar(c.authorDisplayName || "U", "avatar-sm");
            }
            const body = el("div", "comment-body");
            const author = el("div", "comment-author", c.authorDisplayName || "Viewer");
            author.appendChild(el("span", "", formatRelativeTime(c.publishedAt)));
            body.append(author, el("div", "comment-text", c.textDisplay || ""));
            const replies = thread.snippet?.totalReplyCount || 0;
            const extras = [c.likeCount > 0 ? `♥ ${formatCount(c.likeCount)}` : "", replies ? `${replies} ${replies === 1 ? "reply" : "replies"}` : ""].filter(Boolean).join("   ");
            if (extras) body.appendChild(el("div", "comment-likes", extras));
            row.append(avatar, body);
            els.commentsList.appendChild(row);
        });
        state.commentsToken = data.nextPageToken || null;
        els.moreCommentsBtn.classList.toggle("hidden", !state.commentsToken);
        const total = Number(state.currentVideo?.commentCount);
        els.commentsCount.textContent = total > 0 ? formatCount(total) : `${els.commentsList.children.length} shown`;
    } catch {
        if (state.currentVideo?.id !== videoId) return;
        if (append) { showToast("Couldn't load more comments"); return; }
        els.commentsCount.textContent = "Off";
        els.commentsList.innerHTML = "";
        els.commentsList.appendChild(el("div", "comments-empty", "Comments are turned off or unavailable for this video."));
    }
}

// ---------- Search box: recent searches, live suggestions, voice ----------
let suggestTimer = null;
let suggestSeq = 0;
function fetchSuggestions(query) {
    return new Promise((resolve) => {
        const cb = `__st_suggest_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
        const script = document.createElement("script");
        let done = false;
        const finish = (list) => {
            if (done) return;
            done = true;
            window[cb] = () => { };
            script.remove();
            setTimeout(() => { try { delete window[cb]; } catch { /* ignore */ } }, 10000);
            resolve(list);
        };
        window[cb] = (data) => finish(((data && data[1]) || []).map((row) => (Array.isArray(row) ? row[0] : row)).filter(Boolean).slice(0, 8));
        script.onerror = () => finish([]);
        script.src = `https://suggestqueries.google.com/complete/search?client=youtube&ds=yt&q=${encodeURIComponent(query)}&callback=${cb}`;
        document.head.appendChild(script);
        setTimeout(() => finish([]), 2500);
    });
}
function renderDropdownRows(terms, isHistory) {
    els.searchDropdown.innerHTML = "";
    if (!terms.length) { els.searchDropdown.classList.add("hidden"); return; }
    terms.forEach((term) => {
        const row = el("div", "search-history-item");
        row.innerHTML = icon(isHistory ? "history" : "search", 15);
        row.appendChild(el("span", "", term));
        if (isHistory) {
            const del = el("button", "mini-icon-btn");
            del.type = "button";
            del.setAttribute("aria-label", "Remove");
            del.innerHTML = icon("x", 13);
            del.addEventListener("click", (e) => {
                e.stopPropagation();
                writeJSON(STORAGE.searches, readList(STORAGE.searches).filter((q) => q !== term));
                updateSearchDropdown();
            });
            row.appendChild(del);
        }
        row.addEventListener("mousedown", (e) => e.preventDefault());
        row.addEventListener("click", () => runSearch(term));
        els.searchDropdown.appendChild(row);
    });
    els.searchDropdown.classList.remove("hidden");
}
function updateSearchDropdown() {
    const q = els.searchInput.value.trim();
    clearTimeout(suggestTimer);
    if (!q) { renderDropdownRows(readList(STORAGE.searches), true); return; }
    const seq = ++suggestSeq;
    suggestTimer = setTimeout(async () => {
        const list = await fetchSuggestions(q);
        if (seq !== suggestSeq || document.activeElement !== els.searchInput) return;
        renderDropdownRows(list, false);
    }, 160);
}
function moveDropdownSelection(dir) {
    const rows = [...els.searchDropdown.querySelectorAll(".search-history-item")];
    if (!rows.length || els.searchDropdown.classList.contains("hidden")) return false;
    const current = rows.findIndex((r) => r.classList.contains("active"));
    const next = (current + dir + rows.length + (current === -1 && dir < 0 ? 1 : 0)) % rows.length;
    rows.forEach((r, i) => r.classList.toggle("active", i === next));
    els.searchInput.value = rows[next].querySelector("span").textContent;
    return true;
}
(function setupVoiceSearch() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;
    els.micBtn.classList.remove("hidden");
    let rec = null;
    els.micBtn.addEventListener("click", () => {
        if (rec) { rec.stop(); return; }
        try {
            rec = new Recognition();
            rec.lang = navigator.language || "en-US";
            rec.interimResults = false;
            rec.onresult = (e) => { const text = e.results?.[0]?.[0]?.transcript; if (text) runSearch(text); };
            rec.onerror = () => showToast("Didn't catch that — try again");
            rec.onend = () => { rec = null; els.micBtn.classList.remove("listening"); };
            rec.start();
            els.micBtn.classList.add("listening");
            showToast("Listening...");
        } catch { rec = null; showToast("Voice search isn't available here"); }
    });
})();

// ---------- Modals & drawer ----------
function openApiModal() { els.apiKeyInput.value = BUILT_IN_KEY ? "" : state.apiKey; els.apiModal.classList.remove("hidden"); }
function closeApiModal() { els.apiModal.classList.add("hidden"); }
const narrowScreen = window.matchMedia("(max-width: 900px)");
function closeSidebarDrawer() {
    els.sidebar.classList.remove("open");
    els.sidebarScrim.classList.remove("show");
}

// ---------- Infinite scroll ----------
const feedObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && (state.view === "home" || state.view === "channel") && state.nextPageToken && !state.isLoading) {
        loadFeed(true);
    }
}, { rootMargin: "600px" });
feedObserver.observe(els.scrollSentinel);

els.shortsContainer.addEventListener("scroll", () => {
    const c = els.shortsContainer;
    if (c.scrollTop + c.clientHeight >= c.scrollHeight - c.clientHeight * 2 && state.view === "shorts" && state.nextPageToken && !state.isLoading) {
        loadShortsFeed(true);
    }
}, { passive: true });

window.addEventListener("scroll", () => {
    els.scrollTopBtn.classList.toggle("hidden", window.scrollY < 600);
}, { passive: true });

// ---------- Events ----------
els.scrollTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
els.menuBtn.addEventListener("click", () => {
    if (narrowScreen.matches) {
        const open = els.sidebar.classList.toggle("open");
        els.sidebarScrim.classList.toggle("show", open);
    } else {
        els.sidebar.classList.toggle("collapsed");
    }
});
els.sidebarScrim.addEventListener("click", closeSidebarDrawer);
els.themeBtn.addEventListener("click", () => applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light"));
els.accentBtn.addEventListener("click", (e) => { e.stopPropagation(); els.accentPopover.classList.toggle("hidden"); });
els.helpBtn.addEventListener("click", () => els.helpModal.classList.remove("hidden"));
els.closeHelpBtn.addEventListener("click", () => els.helpModal.classList.add("hidden"));
els.helpBackdrop.addEventListener("click", () => els.helpModal.classList.add("hidden"));

els.surpriseBtn.addEventListener("click", () => {
    const pool = state.videos.length ? state.videos : state.shorts;
    if (!pool.length) { showToast("Load some videos first"); return; }
    openWatchModal(pool[Math.floor(Math.random() * pool.length)]);
});
els.logoBtn.addEventListener("click", (e) => { e.preventDefault(); goHome(); });

document.querySelectorAll(".nav-item[data-view], .bnav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
        if (btn.dataset.view === "home" && state.view === "home") { goHome(); return; }
        switchView(btn.dataset.view);
        window.scrollTo({ top: 0 });
    });
});
document.querySelectorAll("[data-shelf-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
        const row = document.getElementById(btn.dataset.shelfScroll);
        row.scrollBy({ left: Number(btn.dataset.dir) * row.clientWidth * 0.8, behavior: "smooth" });
    });
});

els.newPlaylistBtn.addEventListener("click", () => {
    els.playlistPickerList.innerHTML = "";
    els.playlistPickerList.appendChild(el("div", "comments-empty", "Give your new playlist a name below."));
    els.playlistModal.classList.remove("hidden");
    els.newPlaylistInput.focus();
});

els.searchInput.addEventListener("focus", updateSearchDropdown);
els.searchInput.addEventListener("input", updateSearchDropdown);
els.searchInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && moveDropdownSelection(1)) e.preventDefault();
    if (e.key === "ArrowUp" && moveDropdownSelection(-1)) e.preventDefault();
    if (e.key === "Escape") { els.searchDropdown.classList.add("hidden"); els.searchInput.blur(); }
});
document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrap")) els.searchDropdown.classList.add("hidden");
    if (!e.target.closest(".popover-wrap")) els.accentPopover.classList.add("hidden");
});
els.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = els.searchInput.value.trim();
    if (q) runSearch(q); else goHome();
});

els.sortSelect.addEventListener("change", () => { state.sortOrder = els.sortSelect.value; loadFeed(false); });
els.durationSelect.addEventListener("change", () => { state.durationFilter = els.durationSelect.value; loadFeed(false); });
els.regionSelect.addEventListener("change", () => {
    state.region = els.regionSelect.value;
    localStorage.setItem(STORAGE.region, state.region);
    renderHeaderMeta();
    loadFeed(false);
});

els.minimizeBtn.addEventListener("click", () => minimizePlayer());
els.closeWatchBtn.addEventListener("click", closeWatchModal);
els.watchBackdrop.addEventListener("click", () => minimizePlayer());
els.miniExpandBtn.addEventListener("click", expandPlayer);
els.miniExpandInfo.addEventListener("click", expandPlayer);
els.miniCloseBtn.addEventListener("click", closeWatchModal);
els.miniNextBtn.addEventListener("click", () => playNext(false));

els.speedBtn.addEventListener("click", () => {
    const p = needPlayer();
    if (!p) return;
    state.rate = SPEEDS[(SPEEDS.indexOf(state.rate) + 1) % SPEEDS.length];
    try { p.setPlaybackRate(state.rate); } catch { /* ignore */ }
    updateToolButtons();
});
els.loopBtn.addEventListener("click", () => {
    if (!needPlayer()) return;
    state.loop = !state.loop;
    updateToolButtons();
    showToast(state.loop ? "Repeat is on" : "Repeat is off");
});
els.autoplayBtn.addEventListener("click", () => {
    state.autoplay = !state.autoplay;
    localStorage.setItem(STORAGE.autoplay, state.autoplay ? "on" : "off");
    updateToolButtons();
});
els.sleepBtn.addEventListener("click", () => {
    const next = SLEEP_STEPS[(SLEEP_STEPS.indexOf(sleepMinutes) + 1) % SLEEP_STEPS.length];
    setSleep(next);
    showToast(next ? `Playback will pause in ${next} minutes` : "Sleep timer off");
});
els.fullscreenBtn.addEventListener("click", toggleFullscreen);
els.descToggleBtn.addEventListener("click", () => {
    const open = els.watchDesc.classList.toggle("expanded");
    els.descToggleBtn.textContent = open ? "Show less" : "Show more";
});
els.moreCommentsBtn.addEventListener("click", () => { if (state.currentVideo) loadComments(state.currentVideo.id, true); });
els.watchChannel.addEventListener("click", () => { const v = state.currentVideo; if (v) openChannel(v.channelId, v.channel); });
els.followBtn.addEventListener("click", () => {
    const v = state.currentVideo;
    if (!v?.channelId) return;
    toggleFollow({ id: v.channelId, title: v.channel });
    paintFollowBtn(els.followBtn, v.channelId);
});
els.likeBtn.addEventListener("click", () => {
    if (!state.currentVideo) return;
    const liked = toggleVideo(STORAGE.liked, state.currentVideo);
    updateWatchButtons();
    showToast(liked ? "Added to Liked Videos" : "Removed from Liked Videos");
});
els.saveLaterBtn.addEventListener("click", () => {
    if (!state.currentVideo) return;
    const saved = toggleVideo(STORAGE.later, state.currentVideo);
    updateWatchButtons();
    showToast(saved ? "Added to Watch Later" : "Removed from Watch Later");
});
els.addPlaylistBtn.addEventListener("click", () => openPlaylistPicker(state.currentVideo));
els.playNextBtn.addEventListener("click", () => playNext(false));
els.shareBtn.addEventListener("click", () => shareVideo(state.currentVideo));

els.closePlaylistBtn.addEventListener("click", () => els.playlistModal.classList.add("hidden"));
els.playlistBackdrop.addEventListener("click", () => els.playlistModal.classList.add("hidden"));
els.createPlaylistForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pl = createPlaylist(els.newPlaylistInput.value);
    els.newPlaylistInput.value = "";
    if (pl && state.currentVideo) {
        toggleVideoInPlaylist(pl.id, state.currentVideo);
        showToast(`Created "${pl.name}" and added this video`);
        openPlaylistPicker(state.currentVideo);
    } else if (pl) {
        els.playlistModal.classList.add("hidden");
        showToast(`Created playlist "${pl.name}"`);
    }
});

els.apiKeyBtn.addEventListener("click", openApiModal);
els.closeApiBtn.addEventListener("click", closeApiModal);
els.apiBackdrop.addEventListener("click", closeApiModal);
els.apiForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.apiKey = els.apiKeyInput.value.trim();
    localStorage.setItem(STORAGE.apiKey, state.apiKey);
    updateApiIndicator();
    closeApiModal();
    showToast("Connected to YouTube");
    switchView(state.view);
});
els.clearApiBtn.addEventListener("click", () => {
    state.apiKey = BUILT_IN_KEY;
    localStorage.removeItem(STORAGE.apiKey);
    els.apiKeyInput.value = "";
    updateApiIndicator();
    closeApiModal();
    showToast("API key removed");
    switchView(state.view);
});

document.addEventListener("keydown", (e) => {
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
    if (e.key === "Escape") {
        if (!els.helpModal.classList.contains("hidden")) els.helpModal.classList.add("hidden");
        else if (!els.playlistModal.classList.contains("hidden")) els.playlistModal.classList.add("hidden");
        else if (!els.apiModal.classList.contains("hidden")) closeApiModal();
        else if (els.sidebar.classList.contains("open")) closeSidebarDrawer();
        else if (state.currentVideo && !state.mini) minimizePlayer(true);
        else if (state.currentVideo) closeWatchModal();
        return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key.toLowerCase();
    if (key === "/") { e.preventDefault(); els.searchInput.focus(); return; }
    if (key === "?") { els.helpModal.classList.remove("hidden"); return; }
    if (state.view === "shorts" && !state.currentVideo && (key === "arrowdown" || key === "arrowup")) {
        e.preventDefault();
        scrollShorts(key === "arrowdown" ? 1 : -1);
        return;
    }
    if (!state.currentVideo) return;
    if (key === "k" || (key === " " && !state.mini && document.activeElement?.tagName !== "BUTTON")) { e.preventDefault(); togglePlay(); }
    else if (key === "j") seekBy(-10);
    else if (key === "l") seekBy(10);
    else if (key === "m") toggleMute();
    else if (key === "n") playNext(false);
    else if (key === "i") { state.mini ? expandPlayer() : minimizePlayer(true); }
    else if (key === "f") toggleFullscreen();
});

// ---------- Start ----------
async function openSharedVideoFromLink() {
    const match = location.hash.match(/^#v=([\w-]{6,20})$/);
    if (!match || !state.apiKey) return;
    try {
        const [video] = await fetchVideosByIds([match[1]]);
        if (video) openWatchModal(video);
    } catch { /* the home feed already reports connection problems */ }
}

renderAccentPicker();
applyTheme(localStorage.getItem(STORAGE.theme) || "dark");
applyAccent(localStorage.getItem(STORAGE.accent) || ACCENTS[0].name);
renderRegionSelect();
updateApiIndicator();
updateSidebarCounts();
renderChips();
switchView("home");
openSharedVideoFromLink();
