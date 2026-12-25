const loginScreen = document.querySelector("#login-screen");
const app = document.querySelector("#app");
const loginForm = document.querySelector("#login-form");
const loginError = document.querySelector("#login-error");
const roomDialog = document.querySelector("#room-dialog");
const roomTitle = document.querySelector("#room-title");
const giftFeed = document.querySelector("#gift-feed");
const micButton = document.querySelector("#mic-button");
const installButton = document.querySelector("#install-button");
let deferredPrompt;
let micActive = false;
let audioContext;

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const phone = document.querySelector("#phone").value.trim();
  const password = document.querySelector("#password").value;
  if (phone === "1234" && password === "1234") {
    loginScreen.classList.add("hidden");
    app.classList.remove("hidden");
  } else {
    loginError.textContent = "নম্বর বা পাসওয়ার্ড ভুল হয়েছে";
  }
});

document.querySelectorAll(".join-button").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".room-card");
    roomTitle.textContent = card.dataset.room;
    giftFeed.textContent = "রুমে স্বাগতম!";
    roomDialog.showModal();
  });
});

document.querySelector("#leave-button").addEventListener("click", () => roomDialog.close());

micButton.addEventListener("click", async () => {
  micActive = !micActive;
  micButton.classList.toggle("on", micActive);
  micButton.textContent = micActive ? "🔴" : "🎤";
  if (micActive) {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      giftFeed.textContent = "আপনার মাইক্রোফোন চালু আছে";
    } catch {
      micActive = false;
      micButton.classList.remove("on");
      micButton.textContent = "🎤";
      giftFeed.textContent = "মাইক্রোফোন অনুমতি পাওয়া যায়নি";
    }
  }
});

document.querySelector("#gift-button").addEventListener("click", () => {
  giftFeed.textContent = "আপনি একটি গোলাপ 🌹 গিফট দিলেন!";
});

document.querySelector("#create-room").addEventListener("click", () => {
  roomTitle.textContent = "আপনার পার্টি রুম";
  giftFeed.textContent = "নতুন রুম প্রস্তুত!";
  roomDialog.showModal();
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPrompt = event;
  installButton.classList.remove("hidden");
});

installButton.addEventListener("click", async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installButton.classList.add("hidden");
});

document.querySelectorAll(".bottom-nav button[data-nav]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".bottom-nav button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
  });
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js"));
}
