const loginScreen = document.querySelector("#login-screen");
const app = document.querySelector("#app");
const pageContent = document.querySelector("#page-content");
const loginForm = document.querySelector("#login-form");
const loginError = document.querySelector("#login-error");
const roomDialog = document.querySelector("#room-dialog");
const chatDialog = document.querySelector("#chat-dialog");
const roomTitle = document.querySelector("#room-title");
const giftFeed = document.querySelector("#gift-feed");
const micButton = document.querySelector("#mic-button");
let micActive = false;
let micStream;
let activePage = "home";
let activeFeed = "জনপ্রিয়";
let toastTimer;
let deferredInstallPrompt;

const rooms = [
  { name: "বাংলা মিউজিক পার্টি", host: "সুমি", viewers: "২,৪১৮", emoji: "🎵", color: "music-cover", type: "পার্টি" },
  { name: "গল্প আর আড্ডা", host: "রিয়া", viewers: "৯৮৬", emoji: "☕", color: "social-cover", type: "লাইভ" },
  { name: "রাত জাগা বন্ধুরা", host: "নাওমি", viewers: "৭৩২", emoji: "🌙", color: "ocean-cover", type: "পার্টি" },
  { name: "গানের আসর", host: "ইভা", viewers: "৫৪১", emoji: "🎤", color: "sunset-cover", type: "লাইভ" },
];

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 2400);
}

function roomCard(room) {
  return `<article class="feed-card">
    <button class="feed-cover ${room.color}" data-room="${room.name}" aria-label="${room.name} রুমে যোগ দিন">
      <span class="live-badge">● ${room.type === "লাইভ" ? "LIVE" : "PARTY"}</span>
      <span class="cover-avatar">${room.host.slice(0, 1)}</span>
      <span class="cover-title">${room.emoji} ${room.name}</span>
      <span class="viewer-count">👁 ${room.viewers}</span>
      <span class="cover-video">▣</span>
    </button>
    <div class="feed-card-info"><span class="avatar avatar-${room.color}">${room.host.slice(0, 1)}</span><div><strong>${room.host}</strong><small>${room.type} রুম · ${room.viewers} জন শুনছেন</small></div><button class="mini-follow">＋</button></div>
  </article>`;
}

function renderHome() {
  pageContent.innerHTML = `<div class="home-page">
    <div class="quick-actions"><button data-action="calendar">📅<small>ইভেন্ট</small></button><button data-action="rank">🏆<small>র‍্যাঙ্ক</small></button><button data-nav="games">🎮<small>গেমস</small></button></div>
    <div class="story-row">${["সুমি", "রিয়া", "নাওমি", "ইভা"].map((name, i) => `<button class="story" data-action="story"><span class="story-ring ${i < 3 ? "live" : ""}">${name.slice(0, 1)}</span><small>${name}</small></button>`).join("")}</div>
    <button class="promo-banner" data-action="agent"><span>✨ Maat Live ✨</span><strong>বন্ধুদের সাথে লাইভ আড্ডা</strong><small>পার্টিতে যোগ দিন · মজা ভাগ করে নিন</small></button>
    <div class="feed-tabs">${["নতুন", "জনপ্রিয়", "ফলোয়িং"].map((tab) => `<button class="${activeFeed === tab ? "selected" : ""}" data-feed="${tab}">${tab}</button>`).join("")}<button class="filter-button" data-action="filter">☷</button></div>
    <div class="feed-grid">${rooms.map(roomCard).join("")}</div>
    <button class="match-button" data-action="match">💚 Match <small>বন্ধু খুঁজুন</small></button>
  </div>`;
}

function renderMoments() {
  pageContent.innerHTML = `<div class="subpage-heading"><div class="top-tabs"><button class="selected">ভিডিও</button><button>মোমেন্টস</button><button>ফলোয়িং</button></div><button data-action="post">＋</button></div>
    <article class="moment-card"><button class="moment-visual moment-one" data-action="play-moment"><span class="moment-play">▶</span><span class="moment-caption">আজকের সুন্দর মুহূর্ত ✨</span></button><div class="moment-meta"><span class="avatar avatar-music-cover">স</span><div class="moment-user"><strong>সুমি আক্তার</strong><small>আজকের আড্ডা · ২ ঘণ্টা আগে</small></div><button data-action="more">•••</button></div><p class="moment-text">বন্ধুদের সাথে কাটানো সময়টাই সেরা 💜</p><div class="moment-actions"><button data-action="gift-moment">🎁 গিফট</button><button data-action="comment">💬 <span>১২</span></button><button data-action="like">♡ <span>৪৮</span></button></div></article>
    <article class="moment-card"><button class="moment-visual moment-two" data-action="play-moment"><span class="moment-play">▶</span><span class="moment-caption">গানের আসর 🎶</span></button><div class="moment-meta"><span class="avatar avatar-social-cover">র</span><div class="moment-user"><strong>রিয়া রহমান</strong><small>গতকাল</small></div><button data-action="more">•••</button></div><p class="moment-text">একটু গান, অনেকটা ভালোবাসা 🎤</p><div class="moment-actions"><button data-action="gift-moment">🎁 গিফট</button><button data-action="comment">💬 <span>৬</span></button><button data-action="like">♡ <span>৩২</span></button></div></article>`;
}

const conversations = [
  ["SKY", "হ্যালো! কেমন আছেন? 😊", "এখন", "13", "avatar-sky"],
  ["MD Akash", "গেম খেলবেন? 🎮", "গতকাল", "1", "avatar-ocean-cover"],
  ["Musa", "দারুণ লাগলো 🔥", "গতকাল", "", "avatar-sunset-cover"],
  ["Rahat", "ছবি পাঠিয়েছেন", "সোম", "", "avatar-social-cover"],
];

function renderChat() {
  pageContent.innerHTML = `<div class="chat-page"><h1>চ্যাট <button data-action="search">⌕</button></h1><button class="notification-banner" data-action="notifications">🔔 নোটিফিকেশন চালু করুন <span>›</span></button><div class="chat-shortcuts">${[["📞", "কল"], ["🔔", "মোমেন্টস"], ["💌", "সিস্টেম"], ["👥", "বন্ধু"]].map(([icon, label]) => `<button data-action="shortcut"><span>${icon}</span><small>${label}</small></button>`).join("")}</div>
    <div class="conversation-list">${conversations.map(([name, message, time, unread, avatar]) => `<button class="conversation" data-chat="${name}"><span class="avatar ${avatar}">${name.slice(0, 1)}</span><span class="conversation-copy"><strong>${name}</strong><small>${message}</small></span><span class="conversation-time">${time}${unread ? `<b>${unread}</b>` : ""}</span></button>`).join("")}</div></div>`;
}

function renderGames() {
  pageContent.innerHTML = `<div class="games-page"><h1>গেমস <span>⭐</span></h1><button class="game-banner" data-action="game">🌟 Lucky Star <small>প্রতিদিন খেলুন, মজা করুন!</small></button><h2>জনপ্রিয় গেম</h2><div class="game-grid">${[["🎡", "লাকি হুইল", "ফ্রি ডেমো"], ["🎲", "ডাইস গেম", "বন্ধুদের সাথে"], ["🃏", "কার্ড পার্টি", "শিগগিরই"], ["🧩", "পাজল টাইম", "ফ্রি ডেমো"]].map(([icon, name, label], i) => `<button class="game-tile game-tile-${i}" data-action="game"><span>${icon}</span><strong>${name}</strong><small>${label}</small></button>`).join("")}</div><p class="demo-note">এগুলো বিনোদনের ডেমো; এখানে টাকা বাজি বা আসল পুরস্কার নেই।</p></div>`;
}

function renderProfile() {
  pageContent.innerHTML = `<div class="profile-page"><section class="profile-hero"><div class="profile-user"><span class="profile-avatar">আ</span><div><h1>আকাশ</h1><small>ID: 203960831 · <button data-action="copy-id">কপি</button></small></div><button data-action="edit-profile">›</button></div><div class="profile-stats"><span><strong>64</strong> ফলোয়ার</span><span><strong>126</strong> ফলোয়িং</span><span><strong>11</strong> বন্ধু</span></div></section>
    <section class="wallet-card"><div class="wallet-balances"><button data-action="coins"><strong>🪙 1,591</strong><small>আমার কয়েন</small></button><button data-action="gems"><strong>💎 20,569</strong><small>আমার জেম</small></button></div><div class="profile-shortcuts">${[["🎒", "ব্যাকপ্যাক"], ["🎟️", "ইভেন্ট"], ["💞", "বন্ধু"], ["📋", "টাস্ক"], ["🤝", "এজেন্ট"]].map(([icon, label]) => `<button data-action="profile-shortcut"><span>${icon}</span><small>${label}</small></button>`).join("")}</div></section>
    <button class="recharge-banner" data-action="recharge">✨ প্রথম রিচার্জে বোনাস <strong>ডেমো</strong></button>
    <section class="settings-list">${[["♛", "আমার লেভেল"], ["◎", "ভাষা"], ["♙", "আমার প্রোফাইল"], ["▤", "সহায়তা ও মতামত"], ["⚙", "সেটিংস"]].map(([icon, label]) => `<button data-action="setting"><span>${icon}</span>${label}<b>›</b></button>`).join("")}</section>
    <p class="demo-note">ডেমো প্রোফাইল—তথ্যগুলো শুধু এই নমুনা অ্যাপের জন্য।</p></div>`;
}

function renderPage(page) {
  activePage = page;
  const renderers = { home: renderHome, moments: renderMoments, games: renderGames, chat: renderChat, profile: renderProfile };
  (renderers[page] || renderHome)();
  document.querySelectorAll(".bottom-nav [data-nav]").forEach((button) => button.classList.toggle("active", button.dataset.nav === page));
}

function openRoom(name) {
  roomTitle.textContent = name;
  giftFeed.textContent = "রুমে স্বাগতম! (ডেমো)";
  roomDialog.showModal();
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (document.querySelector("#phone").value.trim() === "1234" && document.querySelector("#password").value === "1234") {
    loginScreen.classList.add("hidden");
    app.classList.remove("hidden");
    renderPage("home");
  } else {
    loginError.textContent = "নম্বর বা পাসওয়ার্ড ভুল হয়েছে";
  }
});

document.querySelector(".bottom-nav").addEventListener("click", (event) => {
  const button = event.target.closest("[data-nav]");
  if (button) renderPage(button.dataset.nav);
});

document.querySelector("#create-room").addEventListener("click", () => openRoom("আপনার পার্টি রুম"));
document.querySelector("#leave-button").addEventListener("click", () => roomDialog.close());
document.querySelector("#coin-balance").addEventListener("click", () => showToast("কয়েন কেনার সুবিধা ডেমোতে চালু নয়"));
const installButton = document.querySelector("#install-button");
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.classList.remove("hidden");
});
installButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    showToast("Chrome মেনু ⋮ থেকে ‘অ্যাপ ইনস্টল করুন’ নির্বাচন করুন");
    return;
  }
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = undefined;
  installButton.classList.add("hidden");
});
document.querySelector("#gift-button").addEventListener("click", () => { giftFeed.textContent = "আপনি একটি গোলাপ 🌹 গিফট দিলেন! (ডেমো)"; });

micButton.addEventListener("click", async () => {
  if (micActive) {
    micStream?.getTracks().forEach((track) => track.stop());
    micStream = undefined;
    micActive = false;
    micButton.classList.remove("on");
    micButton.textContent = "🎤";
    giftFeed.textContent = "মাইক্রোফোন বন্ধ করা হয়েছে";
    return;
  }
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    micActive = true;
    micButton.classList.add("on");
    micButton.textContent = "🔴";
    giftFeed.textContent = "আপনার মাইক্রোফোন চালু আছে";
  } catch {
    giftFeed.textContent = "মাইক্রোফোন অনুমতি পাওয়া যায়নি";
  }
});
roomDialog.addEventListener("close", () => {
  micStream?.getTracks().forEach((track) => track.stop());
  micStream = undefined;
  micActive = false;
  micButton.classList.remove("on");
  micButton.textContent = "🎤";
});

pageContent.addEventListener("click", (event) => {
  const navButton = event.target.closest("[data-nav]");
  if (navButton) { renderPage(navButton.dataset.nav); return; }
  const room = event.target.closest("[data-room]");
  if (room) { openRoom(room.dataset.room); return; }
  const tab = event.target.closest("[data-feed]");
  if (tab) { activeFeed = tab.dataset.feed; renderHome(); return; }
  const chat = event.target.closest("[data-chat]");
  if (chat) {
    document.querySelector("#chat-title").textContent = chat.dataset.chat;
    chatDialog.showModal();
    return;
  }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  const messages = {
    calendar: "ইভেন্ট ফিচার শিগগিরই আসছে",
    rank: "র‍্যাঙ্ক তালিকা ডেমো",
    story: "লাইভ স্টোরি শিগগিরই আসছে",
    agent: "এজেন্ট ফিচার ডেমো",
    filter: "ফিল্টার অপশন শিগগিরই আসছে",
    match: "Match ফিচার ডেমোতে তৈরি",
    post: "নতুন মোমেন্ট পোস্ট শিগগিরই আসছে",
    "play-moment": "ভিডিও প্লেব্যাক ডেমো",
    "gift-moment": "গিফট পাঠানো হয়েছে 🎁 (ডেমো)",
    comment: "কমেন্ট ফিচার শিগগিরই আসছে",
    like: "লাইক করা হয়েছে 💜",
    more: "আরও অপশন শিগগিরই আসছে",
    search: "চ্যাট সার্চ শিগগিরই আসছে",
    notifications: "নোটিফিকেশন ডেমোতে নিষ্ক্রিয়",
    shortcut: "এই ফিচারটি শিগগিরই আসছে",
    game: "গেমটি ডেমো—কোনো আসল পুরস্কার বা লেনদেন নেই",
    "copy-id": "ডেমো ID: 203960831",
    "edit-profile": "প্রোফাইল এডিট ডেমো",
    coins: "কয়েনের ব্যালেন্স ডেমো",
    gems: "জেমের ব্যালেন্স ডেমো",
    "profile-shortcut": "এই অপশনটি শিগগিরই আসছে",
    recharge: "পেমেন্ট ডেমোতে চালু নয়",
    setting: "সেটিংস ডেমো",
  };
  showToast(messages[action] || "ডেমো ফিচার");
});

document.querySelector("#close-chat").addEventListener("click", () => chatDialog.close());
document.querySelector("#chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#chat-input");
  const message = input.value.trim();
  if (!message) return;
  const bubble = document.createElement("p");
  bubble.className = "message sent";
  bubble.textContent = message;
  document.querySelector("#chat-messages").append(bubble);
  input.value = "";
});

if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js"));
}
