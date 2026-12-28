const API_BASE = "https://www.googleapis.com/youtube/v3";
const DEFAULT_API_KEY = "AIzaSyDD5bSAHQx0ClaAA7hLtpi4_kbuyhBMp3k";


const STORAGE = {
    apiKey: "streamtube_api_key",
    history: "streamtube_history",
    later: "streamtube_watch_later",
    liked: "streamtube_liked",
    playlists: "streamtube_playlists",
    searches: "streamtube_recent_searches",
    theme: "streamtube_theme",
};

const CATEGORIES = [
    { label: "All", query: "" },
    { label: "Music", query: "music" },
    { label: "Gaming", query: "gaming" },
    { label: "Tech", query: "technology news" },
    { label: "Coding", query: "programming tutorial" },
    { label: "Sports", query: "sports highlights" },
    { label: "Cinema", query: "movie trailer 4k" },
    { label: "Science", query: "science explained" },
    { label: "Podcasts", query: "podcast" },
];

const VIEW_META = {
    home: { title: "Discover", subtitle: "Trending videos curated in real time from YouTube" },
    shorts: { title: "Shorts", subtitle: "Scroll endlessly through vertical moments" },
    history: { title: "Watch History", subtitle: "Videos you recently watched in this browser" },
    later: { title: "Watch Later", subtitle: "Saved videos waiting in your personal queue" },
    liked: { title: "Liked Videos", subtitle: "Your favorite picks saved locally" },
};

const AVATAR_GRADIENTS = [
    "linear-gradient(135deg, #ff2a55, #ff7b54)",
    "linear-gradient(135deg, #6366f1, #8b5cf6)",
    "linear-gradient(135deg, #06b6d4, #3b82f6)",
    "linear-gradient(135deg, #10b981, #059669)",
    "linear-gradient(135deg, #f59e0b, #ef4444)",
    "linear-gradient(135deg, #ec4899, #a855f7)",
];

const ICONS = {
    play: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 5.2v13.6c0 .8.9 1.3 1.6.9l10.8-6.8c.7-.4.7-1.4 0-1.8L8.6 4.3C7.9 3.9 7 4.4 7 5.2z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-9.5-9A5.4 5.4 0 0 1 12 6.8a5.4 5.4 0 0 1 9.5 4.7c-2 4.4-9.5 9-9.5 9z"/></svg>`,
    heartFilled: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 20.5s-7.5-4.6-9.5-9A5.4 5.4 0 0 1 12 6.8a5.4 5.4 0 0 1 9.5 4.7c-2 4.4-9.5 9-9.5 9z"/></svg>`,
    clock: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
    check: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`,
    external: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6"/><path d="M10 14L20 4"/><path d="M19 14v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/></svg>`,
    list: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
};

const state = {
    apiKey: localStorage.getItem(STORAGE.apiKey) || DEFAULT_API_KEY,
    view: "home",
    activePlaylistId: null,
    category: "All",
    searchQuery: "",
    sortOrder: "relevance",
    durationFilter: "any",
    videos: [],
    shorts: [],
    nextPageToken: null,
    isLoading: false,
    currentVideo: null,
    miniVideo: null,
};

let toastTimer = null;

// Elements
const els = {
    menuBtn: document.getElementById("menuBtn"),
    logoBtn: document.getElementById("logoBtn"),
    sidebar: document.getElementById("sidebar"),
    searchForm: document.getElementById("searchForm"),
    searchInput: document.getElementById("searchInput"),
    searchDropdown: document.getElementById("searchDropdown"),
    surpriseBtn: document.getElementById("surpriseBtn"),
    themeBtn: document.getElementById("themeBtn"),
    themeIconSun: document.getElementById("themeIconSun"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    apiKeyBtn: document.getElementById("apiKeyBtn"),
    apiDot: document.getElementById("apiDot"),
    apiBtnLabel: document.getElementById("apiBtnLabel"),
    countHistory: document.getElementById("countHistory"),
    countLater: document.getElementById("countLater"),
    countLiked: document.getElementById("countLiked"),
    newPlaylistBtn: document.getElementById("newPlaylistBtn"),
    playlistNavList: document.getElementById("playlistNavList"),
    pageTitle: document.getElementById("pageTitle"),
    pageSubtitle: document.getElementById("pageSubtitle"),
    headerActions: document.getElementById("headerActions"),
    controlsBar: document.getElementById("controlsBar"),
    chipsBar: document.getElementById("chipsBar"),
    sortSelect: document.getElementById("sortSelect"),
    durationSelect: document.getElementById("durationSelect"),
    statusBar: document.getElementById("statusBar"),
    heroSection: document.getElementById("heroSection"),
    feedView: document.getElementById("feedView"),
    shortsView: document.getElementById("shortsView"),
    shortsContainer: document.getElementById("shortsContainer"),
    scrollSentinel: document.getElementById("scrollSentinel"),
    loadingMoreIndicator: document.getElementById("loadingMoreIndicator"),
    endOfFeedLabel: document.getElementById("endOfFeedLabel"),
    watchModal: document.getElementById("watchModal"),
    watchBackdrop: document.getElementById("watchBackdrop"),
    watchAmbientGlow: document.getElementById("watchAmbientGlow"),
    minimizeBtn: document.getElementById("minimizeBtn"),
    closeWatchBtn: document.getElementById("closeWatchBtn"),
    watchPlayer: document.getElementById("watchPlayer"),
    watchTitle: document.getElementById("watchTitle"),
    watchAvatar: document.getElementById("watchAvatar"),
    watchChannel: document.getElementById("watchChannel"),
    watchStats: document.getElementById("watchStats"),
    watchDesc: document.getElementById("watchDesc"),
    likeBtn: document.getElementById("likeBtn"),
    saveLaterBtn: document.getElementById("saveLaterBtn"),
    addPlaylistBtn: document.getElementById("addPlaylistBtn"),
    shareBtn: document.getElementById("shareBtn"),
    openExternalBtn: document.getElementById("openExternalBtn"),
    commentsList: document.getElementById("commentsList"),
    commentsCount: document.getElementById("commentsCount"),
    playNextBtn: document.getElementById("playNextBtn"),
    relatedList: document.getElementById("relatedList"),
    miniPlayer: document.getElementById("miniPlayer"),
    miniPlayerFrame: document.getElementById("miniPlayerFrame"),
    miniTitle: document.getElementById("miniTitle"),
    miniChannel: document.getElementById("miniChannel"),
    miniExpandBtn: document.getElementById("miniExpandBtn"),
    miniExpandInfo: document.getElementById("miniExpandInfo"),
    miniCloseBtn: document.getElementById("miniCloseBtn"),
    playlistModal: document.getElementById("playlistModal"),
    playlistBackdrop: document.getElementById("playlistBackdrop"),
    closePlaylistBtn: document.getElementById("closePlaylistBtn"),
    playlistPickerList: document.getElementById("playlistPickerList"),
    createPlaylistForm: document.getElementById("createPlaylistForm"),
    newPlaylistInput: document.getElementById("newPlaylistInput"),
    apiModal: document.getElementById("apiModal"),
    apiBackdrop: document.getElementById("apiBackdrop"),
    closeApiBtn: document.getElementById("closeApiBtn"),
    apiForm: document.getElementById("apiForm"),
    apiKeyInput: document.getElementById("apiKeyInput"),
    clearApiBtn: document.getElementById("clearApiBtn"),
    scrollTopBtn: document.getElementById("scrollTopBtn"),
    toast: document.getElementById("toast"),
};

// Storage helpers
function readList(key) {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); }
    catch { return []; }
}
function writeList(key, list) {
    localStorage.setItem(key, JSON.stringify(list));
    updateSidebarCounts();
}
function hasVideo(key, id) { return readList(key).some((v) => v.id === id); }
function toggleVideo(key, video) {
    const list = readList(key);
    const exists = list.some((v) => v.id === video.id);
    const next = exists ? list.filter((v) => v.id !== video.id) : [video, ...list];
    writeList(key, next.slice(0, 150));
    return !exists;
}
function pushHistory(video) {
    const list = readList(STORAGE.history).filter((v) => v.id !== video.id);
    writeList(STORAGE.history, [video, ...list].slice(0, 150));
}
function saveSearchTerm(term) {
    if (!term) return;
    const list = readList(STORAGE.searches).filter((q) => q.toLowerCase() !== term.toLowerCase());
    localStorage.setItem(STORAGE.searches, JSON.stringify([term, ...list].slice(0, 6)));
}

// Theme
function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE.theme, theme);
    const isLight = theme === "light";
    els.themeIconSun.classList.toggle("hidden", isLight);
    els.themeIconMoon.classList.toggle("hidden", !isLight);
}

// UI Helpers
function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2300);
}

function updateApiIndicator() {
    const hasDefaultKey = Boolean(DEFAULT_API_KEY && DEFAULT_API_KEY !== "YOUR_RESTRICTED_KEY_HERE");
    const connected = Boolean(state.apiKey);

    if (els.apiKeyBtn) {
        els.apiKeyBtn.classList.toggle("hidden", hasDefaultKey);
    }
    if (els.apiDot) {
        els.apiDot.classList.toggle("connected", connected);
    }
    if (els.apiBtnLabel) {
        els.apiBtnLabel.textContent = connected ? "API Connected" : "Connect API";
    }
}


function updateSidebarCounts() {
    const h = readList(STORAGE.history).length;
    const l = readList(STORAGE.later).length;
    const k = readList(STORAGE.liked).length;
    els.countHistory.textContent = h || "";
    els.countLater.textContent = l || "";
    els.countLiked.textContent = k || "";
}

function getChannelInitials(name = "YT") {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "YT";
    return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[1][0]).toUpperCase();
}
function getAvatarGradient(name = "") {
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % AVATAR_GRADIENTS.length;
    return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}
function createAvatar(channel, size = "") {
    const el = document.createElement("div");
    el.className = `avatar ${size}`.trim();
    el.style.background = getAvatarGradient(channel);
    el.textContent = getChannelInitials(channel);
    return el;
}

function formatViews(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return "";
    if (num >= 1e9) return `${(num / 1e9).toFixed(1)}B views`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M views`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K views`;
    return `${num} views`;
}
function formatRelativeTime(iso) {
    if (!iso) return "";
    const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return "Just now";
    const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24); if (d < 7) return `${d}d ago`;
    const w = Math.floor(d / 7); if (w < 5) return `${w}w ago`;
    const mo = Math.floor(d / 30); if (mo < 12) return `${mo}mo ago`;
    return `${Math.floor(d / 365)}y ago`;
}
function formatDuration(iso) {
    if (!iso) return "";
    const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!m) return "";
    const h = Number(m[1] || 0), min = Number(m[2] || 0), sec = Number(m[3] || 0);
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(min)}:${pad(sec)}` : `${min}:${pad(sec)}`;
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
    const span = document.createElement("span");
    span.textContent = message;
    els.statusBar.appendChild(span);
    if (actionLabel && onAction) {
        const btn = document.createElement("button");
        btn.className = "btn-primary";
        btn.textContent = actionLabel;
        btn.addEventListener("click", onAction);
        els.statusBar.appendChild(btn);
    }
}

function renderSkeletons(count = 8) {
    els.heroSection.classList.add("hidden");
    els.feedView.innerHTML = "";
    for (let i = 0; i < count; i++) {
        const card = document.createElement("div");
        card.className = "skeleton-card";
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

// YouTube API
async function ytFetch(endpoint, params) {
    if (!state.apiKey) throw new Error("NO_API_KEY");
    const url = new URL(`${API_BASE}/${endpoint}`);
    Object.entries({ ...params, key: state.apiKey }).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `YouTube API error (${res.status})`);
    return data;
}

function normalizeVideo(item) {
    const id = typeof item.id === "string" ? item.id : item.id?.videoId;
    const s = item.snippet || {};
    const t = s.thumbnails || {};
    return {
        id,
        title: s.title || "Untitled video",
        channel: s.channelTitle || "Unknown channel",
        description: s.description || "",
        publishedAt: s.publishedAt || "",
        thumbnail: t.maxres?.url || t.standard?.url || t.high?.url || t.medium?.url || t.default?.url || "",
        viewCount: item.statistics?.viewCount || "",
        duration: formatDuration(item.contentDetails?.duration || ""),
    };
}

async function fetchPopularVideos(pageToken = "") {
    const data = await ytFetch("videos", {
        part: "snippet,statistics,contentDetails",
        chart: "mostPopular",
        maxResults: 17,
        regionCode: "US",
        pageToken,
    });
    return { items: (data.items || []).map(normalizeVideo), nextPageToken: data.nextPageToken || null };
}

async function searchVideos(query, { shorts = false, pageToken = "" } = {}) {
    const searchData = await ytFetch("search", {
        part: "snippet",
        type: "video",
        maxResults: shorts ? 8 : 16,
        q: query,
        order: shorts ? "relevance" : state.sortOrder,
        videoDuration: shorts ? "short" : state.durationFilter !== "any" ? state.durationFilter : undefined,
        pageToken,
    });
    const ids = (searchData.items || []).map((i) => i.id?.videoId).filter(Boolean);
    if (!ids.length) return { items: [], nextPageToken: null };
    const detailsData = await ytFetch("videos", {
        part: "snippet,statistics,contentDetails",
        id: ids.join(","),
    });
    return { items: (detailsData.items || []).map(normalizeVideo), nextPageToken: searchData.nextPageToken || null };
}

async function loadComments(videoId) {
    els.commentsList.innerHTML = `<div class="comments-empty">Loading top comments...</div>`;
    els.commentsCount.textContent = "Loading";
    try {
        const data = await ytFetch("commentThreads", {
            part: "snippet",
            videoId,
            maxResults: 12,
            order: "relevance",
            textFormat: "plainText",
        });
        const items = data.items || [];
        els.commentsCount.textContent = `${items.length} shown`;
        if (!items.length) {
            els.commentsList.innerHTML = `<div class="comments-empty">No comments yet.</div>`;
            return;
        }
        els.commentsList.innerHTML = "";
        items.forEach((thread) => {
            const c = thread.snippet?.topLevelComment?.snippet;
            if (!c) return;
            const row = document.createElement("div");
            row.className = "comment-item";
            const avatar = createAvatar(c.authorDisplayName || "U", "avatar-sm");
            const body = document.createElement("div");
            body.className = "comment-body";
            const author = document.createElement("div");
            author.className = "comment-author";
            author.textContent = c.authorDisplayName || "Viewer";
            const time = document.createElement("span");
            time.textContent = formatRelativeTime(c.publishedAt);
            author.appendChild(time);
            const text = document.createElement("div");
            text.className = "comment-text";
            text.textContent = c.textDisplay || "";
            body.append(author, text);
            if (c.likeCount > 0) {
                const likes = document.createElement("div");
                likes.className = "comment-likes";
                likes.textContent = `${c.likeCount.toLocaleString()} likes`;
                body.appendChild(likes);
            }
            row.append(avatar, body);
            els.commentsList.appendChild(row);
        });
    } catch {
        els.commentsCount.textContent = "Unavailable";
        els.commentsList.innerHTML = `<div class="comments-empty">Comments are disabled or unavailable for this video.</div>`;
    }
}

// Playlists
function renderPlaylistNav() {
    const playlists = readList(STORAGE.playlists);
    els.playlistNavList.innerHTML = "";
    playlists.forEach((pl) => {
        const btn = document.createElement("button");
        btn.className = `nav-item ${state.view === "playlist" && state.activePlaylistId === pl.id ? "active" : ""}`;
        btn.innerHTML = `${ICONS.list}<span></span><em class="nav-count">${pl.videos.length || ""}</em>`;
        btn.querySelector("span").textContent = pl.name;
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
    localStorage.setItem(STORAGE.playlists, JSON.stringify(list));
    renderPlaylistNav();
    return pl;
}

function toggleVideoInPlaylist(playlistId, video) {
    const list = readList(STORAGE.playlists);
    const pl = list.find((p) => p.id === playlistId);
    if (!pl) return false;
    const exists = pl.videos.some((v) => v.id === video.id);
    pl.videos = exists ? pl.videos.filter((v) => v.id !== video.id) : [video, ...pl.videos];
    localStorage.setItem(STORAGE.playlists, JSON.stringify(list));
    renderPlaylistNav();
    return !exists;
}

function openPlaylistPicker(video) {
    if (!video) return;
    const playlists = readList(STORAGE.playlists);
    els.playlistPickerList.innerHTML = "";
    if (!playlists.length) {
        els.playlistPickerList.innerHTML = `<div class="comments-empty">Create your first playlist below.</div>`;
    } else {
        playlists.forEach((pl) => {
            const inList = pl.videos.some((v) => v.id === video.id);
            const item = document.createElement("button");
            item.type = "button";
            item.className = `playlist-picker-item ${inList ? "in-list" : ""}`;
            item.innerHTML = `<span>${pl.name}</span><span>${inList ? "✓ Added" : "+ Add"}</span>`;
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

// Rendering
function renderHeaderMeta() {
    els.headerActions.innerHTML = "";
    if (state.view === "playlist") {
        const pl = readList(STORAGE.playlists).find((p) => p.id === state.activePlaylistId);
        els.pageTitle.textContent = pl ? pl.name : "Playlist";
        els.pageSubtitle.textContent = pl ? `${pl.videos.length} saved videos` : "";
        if (pl) {
            const del = document.createElement("button");
            del.className = "btn-secondary";
            del.textContent = "Delete Playlist";
            del.addEventListener("click", () => {
                const next = readList(STORAGE.playlists).filter((p) => p.id !== pl.id);
                localStorage.setItem(STORAGE.playlists, JSON.stringify(next));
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
        els.pageSubtitle.textContent = "Live matches from YouTube — scroll for more";
    } else {
        els.pageTitle.textContent = meta.title;
        els.pageSubtitle.textContent = meta.subtitle;
    }

    if (["history", "later", "liked"].includes(state.view)) {
        const keyMap = { history: STORAGE.history, later: STORAGE.later, liked: STORAGE.liked };
        const list = readList(keyMap[state.view]);
        if (list.length) {
            const clearBtn = document.createElement("button");
            clearBtn.className = "btn-secondary";
            clearBtn.textContent = "Clear All";
            clearBtn.addEventListener("click", () => {
                writeList(keyMap[state.view], []);
                showToast("List cleared");
                switchView(state.view);
            });
            els.headerActions.appendChild(clearBtn);
        }
    }
}

function renderChips() {
    els.chipsBar.innerHTML = "";
    CATEGORIES.forEach((cat) => {
        const btn = document.createElement("button");
        btn.className = `chip ${state.category === cat.label ? "active" : ""}`;
        btn.textContent = cat.label;
        btn.addEventListener("click", () => {
            state.category = cat.label;
            state.searchQuery = cat.query;
            els.searchInput.value = cat.query;
            renderChips();
            renderHeaderMeta();
            loadHomeFeed(false);
        });
        els.chipsBar.appendChild(btn);
    });
}

function renderHero(video) {
    if (!video) {
        els.heroSection.classList.add("hidden");
        els.heroSection.innerHTML = "";
        return;
    }
    els.heroSection.classList.remove("hidden");
    els.heroSection.innerHTML = "";

    const backdrop = document.createElement("div");
    backdrop.className = "hero-backdrop";
    backdrop.style.backgroundImage = `url("${video.thumbnail}")`;

    const content = document.createElement("div");
    content.className = "hero-content";
    const badge = document.createElement("div");
    badge.className = "hero-badge";
    badge.textContent = state.searchQuery ? "Top Match" : "Featured • Trending";
    const title = document.createElement("h2");
    title.className = "hero-title";
    title.textContent = video.title;
    const desc = document.createElement("p");
    desc.className = "hero-desc";
    desc.textContent = video.description || "Watch in cinema mode with live comments and ambient glow.";
    const meta = document.createElement("div");
    meta.className = "hero-meta";
    const ch = document.createElement("strong");
    ch.textContent = video.channel;
    meta.append(ch, document.createTextNode(" • "), document.createTextNode([formatViews(video.viewCount), formatRelativeTime(video.publishedAt)].filter(Boolean).join(" • ")));

    const actions = document.createElement("div");
    actions.className = "hero-actions";
    const playBtn = document.createElement("button");
    playBtn.className = "btn-primary";
    playBtn.innerHTML = `${ICONS.play}<span>Play Now</span>`;
    playBtn.addEventListener("click", () => openWatchModal(video));
    const saveBtn = document.createElement("button");
    const syncHeroSave = () => {
        const saved = hasVideo(STORAGE.later, video.id);
        saveBtn.className = `btn-secondary ${saved ? "active" : ""}`;
        saveBtn.innerHTML = saved ? `${ICONS.check}<span>Saved</span>` : `${ICONS.clock}<span>Watch Later</span>`;
    };
    syncHeroSave();
    saveBtn.addEventListener("click", () => {
        const saved = toggleVideo(STORAGE.later, video);
        syncHeroSave();
        showToast(saved ? "Added to Watch Later" : "Removed from Watch Later");
    });
    actions.append(playBtn, saveBtn);
    content.append(badge, title, desc, meta, actions);

    const media = document.createElement("div");
    media.className = "hero-media";
    const img = document.createElement("img");
    img.src = video.thumbnail;
    img.alt = video.title;
    const overlay = document.createElement("div");
    overlay.className = "play-overlay";
    overlay.innerHTML = `<div class="play-overlay-circle">${ICONS.play}</div>`;
    media.append(img, overlay);
    if (video.duration) {
        const dur = document.createElement("span");
        dur.className = "duration";
        dur.textContent = video.duration;
        media.appendChild(dur);
    }
    media.addEventListener("click", () => openWatchModal(video));
    els.heroSection.append(backdrop, content, media);
}

function createVideoCard(video) {
    const card = document.createElement("article");
    card.className = "video-card";

    const thumbWrap = document.createElement("div");
    thumbWrap.className = "thumb-wrap";
    const img = document.createElement("img");
    img.src = video.thumbnail;
    img.alt = video.title;
    img.loading = "lazy";
    const scrim = document.createElement("div");
    scrim.className = "thumb-scrim";
    const playOverlay = document.createElement("div");
    playOverlay.className = "play-overlay";
    playOverlay.innerHTML = `<div class="play-overlay-circle">${ICONS.play}</div>`;
    const saveBtn = document.createElement("button");
    saveBtn.className = `quick-save-btn ${hasVideo(STORAGE.later, video.id) ? "saved" : ""}`;
    saveBtn.title = "Save to Watch Later";
    saveBtn.innerHTML = hasVideo(STORAGE.later, video.id) ? ICONS.check : ICONS.clock;
    saveBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const saved = toggleVideo(STORAGE.later, video);
        saveBtn.classList.toggle("saved", saved);
        saveBtn.innerHTML = saved ? ICONS.check : ICONS.clock;
        showToast(saved ? "Added to Watch Later" : "Removed from Watch Later");
    });
    thumbWrap.append(img, scrim, playOverlay, saveBtn);
    if (video.duration) {
        const dur = document.createElement("span");
        dur.className = "duration";
        dur.textContent = video.duration;
        thumbWrap.appendChild(dur);
    }

    const body = document.createElement("div");
    body.className = "card-body";
    const text = document.createElement("div");
    text.className = "card-text";
    const title = document.createElement("h3");
    title.className = "video-title";
    title.textContent = video.title;
    const channel = document.createElement("div");
    channel.className = "video-channel";
    channel.textContent = video.channel;
    const meta = document.createElement("div");
    meta.className = "video-meta";
    meta.textContent = [formatViews(video.viewCount), formatRelativeTime(video.publishedAt)].filter(Boolean).join(" • ");
    text.append(title, channel, meta);
    body.append(createAvatar(video.channel), text);
    card.append(thumbWrap, body);
    card.addEventListener("click", () => openWatchModal(video));
    return card;
}

function appendShortCards(shorts) {
    shorts.forEach((short) => {
        const card = document.createElement("article");
        card.className = "short-card";
        const frame = document.createElement("div");
        frame.className = "short-frame";
        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(short.id)}?rel=0&modestbranding=1&playsinline=1`;
        iframe.title = short.title;
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        iframe.loading = "lazy";
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        const info = document.createElement("div");
        info.className = "short-info";
        const t = document.createElement("div"); t.className = "short-title"; t.textContent = short.title;
        const ch = document.createElement("div"); ch.className = "short-channel";
        ch.textContent = [short.channel, formatViews(short.viewCount)].filter(Boolean).join(" • ");
        info.append(t, ch);
        frame.append(iframe, info);

        const rail = document.createElement("div");
        rail.className = "short-rail";
        const likeBtn = document.createElement("button");
        likeBtn.className = `rail-btn ${hasVideo(STORAGE.liked, short.id) ? "active" : ""}`;
        likeBtn.innerHTML = hasVideo(STORAGE.liked, short.id) ? ICONS.heartFilled : ICONS.heart;
        likeBtn.addEventListener("click", () => {
            const liked = toggleVideo(STORAGE.liked, short);
            likeBtn.classList.toggle("active", liked);
            likeBtn.innerHTML = liked ? ICONS.heartFilled : ICONS.heart;
            showToast(liked ? "Liked Short" : "Removed from Liked");
        });
        const saveBtn = document.createElement("button");
        saveBtn.className = `rail-btn ${hasVideo(STORAGE.later, short.id) ? "active" : ""}`;
        saveBtn.innerHTML = hasVideo(STORAGE.later, short.id) ? ICONS.check : ICONS.clock;
        saveBtn.addEventListener("click", () => {
            const saved = toggleVideo(STORAGE.later, short);
            saveBtn.classList.toggle("active", saved);
            saveBtn.innerHTML = saved ? ICONS.check : ICONS.clock;
            showToast(saved ? "Added to Watch Later" : "Removed from Watch Later");
        });
        const openBtn = document.createElement("a");
        openBtn.className = "rail-btn";
        openBtn.href = `https://www.youtube.com/shorts/${encodeURIComponent(short.id)}`;
        openBtn.target = "_blank";
        openBtn.rel = "noopener noreferrer";
        openBtn.innerHTML = ICONS.external;
        rail.append(likeBtn, saveBtn, openBtn);
        card.append(frame, rail);
        els.shortsContainer.appendChild(card);
    });
}

function updateScrollFooter() {
    const show = state.view === "home" && state.videos.length > 0;
    els.scrollSentinel.classList.toggle("hidden", !show);
    els.loadingMoreIndicator.classList.toggle("hidden", !state.isLoading);
    els.endOfFeedLabel.classList.toggle("hidden", state.isLoading || Boolean(state.nextPageToken) || !show);
}

// Feed Loaders
function handleApiError(err) {
    state.isLoading = false;
    updateScrollFooter();
    if (!state.videos.length && !state.shorts.length) {
        els.feedView.innerHTML = "";
        els.heroSection.classList.add("hidden");
    }
    if (err.message === "NO_API_KEY") {
        setStatus("Connect your free YouTube Data API v3 key to unlock live videos, comments, and Shorts.", false, "Connect API Key", openApiModal);
    } else {
        setStatus(err.message, true, "Update Key", openApiModal);
    }
}

async function loadHomeFeed(append = false) {
    if (state.isLoading) return;
    if (append && !state.nextPageToken) return;

    els.controlsBar.classList.remove("hidden");
    els.feedView.classList.remove("hidden");
    els.shortsView.classList.add("hidden");

    if (!append) {
        state.videos = [];
        state.nextPageToken = null;
        setStatus("");
        if (state.apiKey) renderSkeletons(8);
    }

    state.isLoading = true;
    updateScrollFooter();

    try {
        const useSearch = Boolean(state.searchQuery) || state.sortOrder !== "relevance" || state.durationFilter !== "any";
        const result = useSearch
            ? await searchVideos(state.searchQuery || "trending", { pageToken: append ? state.nextPageToken : "" })
            : await fetchPopularVideos(append ? state.nextPageToken : "");

        const existingIds = new Set(state.videos.map((v) => v.id));
        const uniqueNew = result.items.filter((v) => v.id && !existingIds.has(v.id));

        state.videos = append ? [...state.videos, ...uniqueNew] : uniqueNew;
        state.nextPageToken = result.nextPageToken;

        if (!append) {
            els.feedView.innerHTML = "";
            if (state.videos.length) {
                renderHero(state.videos[0]);
                state.videos.slice(1).forEach((v) => els.feedView.appendChild(createVideoCard(v)));
            } else {
                renderHero(null);
            }
        } else {
            uniqueNew.forEach((v) => els.feedView.appendChild(createVideoCard(v)));
        }

        setStatus(state.videos.length ? "" : "No videos found for that filter.");
    } catch (err) {
        handleApiError(err);
    } finally {
        state.isLoading = false;
        updateScrollFooter();
    }
}

async function loadShortsFeed(append = false) {
    if (state.isLoading) return;
    if (append && !state.nextPageToken) return;

    els.controlsBar.classList.add("hidden");
    els.heroSection.classList.add("hidden");
    els.feedView.classList.add("hidden");
    els.shortsView.classList.remove("hidden");
    els.scrollSentinel.classList.add("hidden");

    if (!append) {
        state.shorts = [];
        state.nextPageToken = null;
        els.shortsContainer.innerHTML = "";
        setStatus(state.apiKey ? "Loading Shorts..." : "");
    }

    state.isLoading = true;
    try {
        const query = state.searchQuery ? `${state.searchQuery} #shorts` : "#shorts";
        const result = await searchVideos(query, { shorts: true, pageToken: append ? state.nextPageToken : "" });
        const existingIds = new Set(state.shorts.map((v) => v.id));
        const uniqueNew = result.items.filter((v) => v.id && !existingIds.has(v.id));
        state.shorts = append ? [...state.shorts, ...uniqueNew] : uniqueNew;
        state.nextPageToken = result.nextPageToken;
        appendShortCards(uniqueNew);
        setStatus(state.shorts.length ? "" : "No Shorts found.");
    } catch (err) {
        handleApiError(err);
    } finally {
        state.isLoading = false;
    }
}

function loadSavedList(list, emptyMessage) {
    els.controlsBar.classList.add("hidden");
    els.heroSection.classList.add("hidden");
    els.feedView.classList.remove("hidden");
    els.shortsView.classList.add("hidden");
    els.scrollSentinel.classList.add("hidden");
    state.videos = list;
    els.feedView.innerHTML = "";
    list.forEach((v) => els.feedView.appendChild(createVideoCard(v)));
    setStatus(list.length ? "" : emptyMessage);
}

function switchView(view) {
    state.view = view;
    document.querySelectorAll(".nav-item[data-view]").forEach((btn) => btn.classList.toggle("active", btn.dataset.view === view));
    renderPlaylistNav();
    renderHeaderMeta();
    if (view === "home") loadHomeFeed(false);
    if (view === "shorts") loadShortsFeed(false);
    if (view === "history") loadSavedList(readList(STORAGE.history), "Your watch history is empty.");
    if (view === "later") loadSavedList(readList(STORAGE.later), "No videos saved for Watch Later yet.");
    if (view === "liked") loadSavedList(readList(STORAGE.liked), "No liked videos yet.");
    if (view === "playlist") {
        const pl = readList(STORAGE.playlists).find((p) => p.id === state.activePlaylistId);
        loadSavedList(pl ? pl.videos : [], "This playlist is empty. Add videos from any player!");
    }
}

// Watch Modal & Mini-Player
function updateWatchButtons() {
    if (!state.currentVideo) return;
    const liked = hasVideo(STORAGE.liked, state.currentVideo.id);
    const saved = hasVideo(STORAGE.later, state.currentVideo.id);
    els.likeBtn.classList.toggle("active", liked);
    els.likeBtn.innerHTML = liked ? `${ICONS.heartFilled}<span>Liked</span>` : `${ICONS.heart}<span>Like</span>`;
    els.saveLaterBtn.classList.toggle("active", saved);
    els.saveLaterBtn.innerHTML = saved ? `${ICONS.check}<span>Saved</span>` : `${ICONS.clock}<span>Watch Later</span>`;
}

function closeMiniPlayer() {
    els.miniPlayer.classList.add("hidden");
    els.miniPlayerFrame.src = "";
    state.miniVideo = null;
    els.scrollTopBtn.classList.remove("shifted");
}

function openWatchModal(video) {
    if (!video) return;
    closeMiniPlayer();
    state.currentVideo = video;
    pushHistory(video);

    els.watchPlayer.src = `https://www.youtube.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0`;
    els.watchAmbientGlow.style.backgroundImage = `url("${video.thumbnail}")`;
    els.watchTitle.textContent = video.title;
    els.watchChannel.textContent = video.channel;
    els.watchAvatar.style.background = getAvatarGradient(video.channel);
    els.watchAvatar.textContent = getChannelInitials(video.channel);
    els.watchStats.textContent = [formatViews(video.viewCount), formatRelativeTime(video.publishedAt)].filter(Boolean).join(" • ");
    els.watchDesc.textContent = video.description || "No description available.";
    els.openExternalBtn.href = `https://www.youtube.com/watch?v=${encodeURIComponent(video.id)}`;
    updateWatchButtons();
    loadComments(video.id);

    els.relatedList.innerHTML = "";
    state.videos.filter((v) => v.id !== video.id).slice(0, 10).forEach((rel) => {
        const item = document.createElement("div");
        item.className = "related-item";
        const thumb = document.createElement("div");
        thumb.className = "related-thumb";
        const img = document.createElement("img"); img.src = rel.thumbnail; img.alt = rel.title;
        thumb.appendChild(img);
        if (rel.duration) {
            const dur = document.createElement("span"); dur.className = "duration"; dur.textContent = rel.duration;
            thumb.appendChild(dur);
        }
        const body = document.createElement("div");
        const t = document.createElement("div"); t.className = "related-title"; t.textContent = rel.title;
        const ch = document.createElement("div"); ch.className = "related-channel"; ch.textContent = rel.channel;
        body.append(t, ch);
        item.append(thumb, body);
        item.addEventListener("click", () => openWatchModal(rel));
        els.relatedList.appendChild(item);
    });

    els.watchModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
}

function closeWatchModal() {
    els.watchModal.classList.add("hidden");
    els.watchPlayer.src = "";
    state.currentVideo = null;
    document.body.style.overflow = "";
}

function minimizeToMiniPlayer() {
    if (!state.currentVideo) return;
    const video = state.currentVideo;
    closeWatchModal();
    state.miniVideo = video;
    els.miniPlayerFrame.src = `https://www.youtube.com/embed/${encodeURIComponent(video.id)}?autoplay=1&rel=0`;
    els.miniTitle.textContent = video.title;
    els.miniChannel.textContent = video.channel;
    els.miniPlayer.classList.remove("hidden");
    els.scrollTopBtn.classList.add("shifted");
    showToast("Playing in mini-player");
}

// Search Dropdown
function renderSearchDropdown() {
    const list = readList(STORAGE.searches);
    if (!list.length) { els.searchDropdown.classList.add("hidden"); return; }
    els.searchDropdown.innerHTML = "";
    list.forEach((term) => {
        const row = document.createElement("div");
        row.className = "search-history-item";
        const span = document.createElement("span");
        span.textContent = term;
        const del = document.createElement("button");
        del.className = "mini-icon-btn";
        del.textContent = "✕";
        del.addEventListener("click", (e) => {
            e.stopPropagation();
            localStorage.setItem(STORAGE.searches, JSON.stringify(list.filter((q) => q !== term)));
            renderSearchDropdown();
        });
        row.append(span, del);
        row.addEventListener("click", () => {
            els.searchInput.value = term;
            els.searchDropdown.classList.add("hidden");
            state.searchQuery = term;
            state.category = "All";
            renderChips();
            switchView("home");
        });
        els.searchDropdown.appendChild(row);
    });
    els.searchDropdown.classList.remove("hidden");
}

// Modals
function openApiModal() { els.apiKeyInput.value = state.apiKey; els.apiModal.classList.remove("hidden"); }
function closeApiModal() { els.apiModal.classList.add("hidden"); }

// Infinite Scroll Observers
const feedObserver = new IntersectionObserver(
    (entries) => {
        if (entries[0].isIntersecting && state.view === "home" && state.nextPageToken && !state.isLoading) {
            loadHomeFeed(true);
        }
    },
    { rootMargin: "420px" }
);
feedObserver.observe(els.scrollSentinel);

els.shortsContainer.addEventListener("scroll", () => {
    const nearBottom = els.shortsContainer.scrollTop + els.shortsContainer.clientHeight >= els.shortsContainer.scrollHeight - 700;
    if (nearBottom && state.view === "shorts" && state.nextPageToken && !state.isLoading) {
        loadShortsFeed(true);
    }
});

window.addEventListener("scroll", () => {
    els.scrollTopBtn.classList.toggle("hidden", window.scrollY < 500);
});

// Events
els.scrollTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
els.menuBtn.addEventListener("click", () => els.sidebar.classList.toggle("collapsed"));
els.themeBtn.addEventListener("click", () => applyTheme(document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light"));

els.surpriseBtn.addEventListener("click", () => {
    if (!state.videos.length) { showToast("Load some videos first"); return; }
    const pick = state.videos[Math.floor(Math.random() * state.videos.length)];
    openWatchModal(pick);
});

els.logoBtn.addEventListener("click", (e) => {
    e.preventDefault();
    state.category = "All";
    state.searchQuery = "";
    state.sortOrder = "relevance";
    state.durationFilter = "any";
    els.searchInput.value = "";
    els.sortSelect.value = "relevance";
    els.durationSelect.value = "any";
    renderChips();
    switchView("home");
});

document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
});

els.newPlaylistBtn.addEventListener("click", () => {
    els.playlistPickerList.innerHTML = `<div class="comments-empty">Give your new playlist a name below.</div>`;
    els.playlistModal.classList.remove("hidden");
    els.newPlaylistInput.focus();
});

els.searchInput.addEventListener("focus", renderSearchDropdown);
document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrap")) els.searchDropdown.classList.add("hidden");
});

els.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = els.searchInput.value.trim();
    saveSearchTerm(q);
    els.searchDropdown.classList.add("hidden");
    state.searchQuery = q;
    state.category = "All";
    renderChips();
    if (state.view === "shorts") { renderHeaderMeta(); loadShortsFeed(false); }
    else switchView("home");
});

els.sortSelect.addEventListener("change", () => { state.sortOrder = els.sortSelect.value; loadHomeFeed(false); });
els.durationSelect.addEventListener("change", () => { state.durationFilter = els.durationSelect.value; loadHomeFeed(false); });

els.minimizeBtn.addEventListener("click", minimizeToMiniPlayer);
els.closeWatchBtn.addEventListener("click", closeWatchModal);
els.watchBackdrop.addEventListener("click", closeWatchModal);

els.miniExpandBtn.addEventListener("click", () => { if (state.miniVideo) openWatchModal(state.miniVideo); });
els.miniExpandInfo.addEventListener("click", () => { if (state.miniVideo) openWatchModal(state.miniVideo); });
els.miniCloseBtn.addEventListener("click", closeMiniPlayer);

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
els.playNextBtn.addEventListener("click", () => {
    const idx = state.videos.findIndex((v) => v.id === state.currentVideo?.id);
    const next = state.videos[idx + 1] || state.videos[0];
    if (next) openWatchModal(next);
});
els.shareBtn.addEventListener("click", async () => {
    if (!state.currentVideo) return;
    try {
        await navigator.clipboard.writeText(`https://www.youtube.com/watch?v=${state.currentVideo.id}`);
        showToast("YouTube link copied");
    } catch {
        showToast("Could not copy link");
    }
});

els.closePlaylistBtn.addEventListener("click", () => els.playlistModal.classList.add("hidden"));
els.playlistBackdrop.addEventListener("click", () => els.playlistModal.classList.add("hidden"));
els.createPlaylistForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pl = createPlaylist(els.newPlaylistInput.value);
    els.newPlaylistInput.value = "";
    if (pl && state.currentVideo) {
        toggleVideoInPlaylist(pl.id, state.currentVideo);
        showToast(`Created "${pl.name}" & added video`);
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
    showToast("YouTube API connected");
    switchView(state.view);
});
els.clearApiBtn.addEventListener("click", () => {
    state.apiKey = "";
    localStorage.removeItem(STORAGE.apiKey);
    els.apiKeyInput.value = "";
    updateApiIndicator();
    closeApiModal();
    showToast("API key removed");
    switchView(state.view);
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        if (!els.playlistModal.classList.contains("hidden")) els.playlistModal.classList.add("hidden");
        else if (!els.apiModal.classList.contains("hidden")) closeApiModal();
        else if (!els.watchModal.classList.contains("hidden")) closeWatchModal();
    }
    if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        e.preventDefault();
        els.searchInput.focus();
    }
});

// Init
applyTheme(localStorage.getItem(STORAGE.theme) || "dark");
updateApiIndicator();
updateSidebarCounts();
renderPlaylistNav();
renderChips();
switchView("home");
