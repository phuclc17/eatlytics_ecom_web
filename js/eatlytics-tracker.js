/* ================================================================
   eatlytics-tracker.js  —  Firebase Firestore tracker
   Project: eatlytics-14026
   Ghi events & leads vào Firestore realtime
   
   Cách dùng — thêm vào cuối <body> mọi trang HTML:
     <script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js"></script>
     <script src="https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore-compat.js"></script>
     <script src="../js/eatlytics-tracker.js"></script>   (điều chỉnh path)
================================================================ */

const FB_CONFIG = {
  apiKey: "AIzaSyAtKMOad0EJ9zx5bTCb4b1bWXJczL9I1ns",
  authDomain: "eatlytics-14026.firebaseapp.com",
  projectId: "eatlytics-14026",
  storageBucket: "eatlytics-14026.firebasestorage.app",
  messagingSenderId: "168055351880",
  appId: "1:168055351880:web:a87ff75ffa97614557c67d",
  measurementId: "G-X8REL1E62J",
};

let _db = null,
  _ready = false;

(function init() {
  try {
    if (!firebase.apps.length) firebase.initializeApp(FB_CONFIG);
    _db = firebase.firestore();
    _ready = true;
    console.log("[Eatlytics] Firebase connected ✓ project: eatlytics-14026");
  } catch (e) {
    console.warn("[Eatlytics] Firebase error:", e.message);
  }
})();

function _sid() {
  let s = sessionStorage.getItem("eat_sid");
  if (!s) {
    s = Date.now().toString(36) + Math.random().toString(36).slice(2);
    sessionStorage.setItem("eat_sid", s);
  }
  return s;
}

async function _write(col, data) {
  const p = {
    ...data,
    sessionId: _sid(),
    date: new Date().toLocaleDateString("vi-VN"),
    hour: new Date().getHours(),
  };
  const k = "eat_" + col;
  const arr = JSON.parse(localStorage.getItem(k) || "[]");
  arr.push({ ...p, ts_local: new Date().toISOString() });
  if (arr.length > 300) arr.splice(0, arr.length - 300);
  localStorage.setItem(k, JSON.stringify(arr));
  if (!_ready || !_db) return;
  try {
    await _db
      .collection(col)
      .add({
        ...p,
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      });
  } catch (e) {
    console.warn("[Eatlytics] Write error:", e.message);
  }
}

window.trackPageView = (page) => _write("events", { type: "page_view", page });
window.trackTDEE = (d) => _write("events", { type: "tdee_calc", ...d });
window.trackProductView = (d) =>
  _write("events", { type: "product_view", ...d });
window.trackAddToCart = (d) => _write("events", { type: "add_to_cart", ...d });
window.trackProductClick = (d) =>
  _write("events", { type: "product_click", ...d });
window.trackCrossSell = (d) =>
  _write("events", { type: "cross_sell_view", ...d });
window.trackLead = (d) =>
  _write("leads", {
    name: "",
    email: "",
    phone: "",
    goal: "unknown",
    source: "web",
    ...d,
  });

window.trackPageView(window.location.pathname.split("/").pop() || "index");
window._eatDb = () => _db;
