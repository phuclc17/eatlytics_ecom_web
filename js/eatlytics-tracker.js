// ================================================================
// eatlytics-tracker.js — Firebase tracker dùng chung cho mọi trang
// Project: eatlytics-14026
// Collections: analytics_events, khach_hang_leads, tdee_history
// ================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAtKMOad0EJ9zx5bTCb4b1bWXJczL9I1ns",
  authDomain: "eatlytics-14026.firebaseapp.com",
  projectId: "eatlytics-14026",
  storageBucket: "eatlytics-14026.firebasestorage.app",
  messagingSenderId: "168055351880",
  appId: "1:168055351880:web:a87ff75ffa97614557c67d",
  measurementId: "G-X8REL1E62J",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function getSessionId() {
  let sid = sessionStorage.getItem("eatlytics_sid");
  if (!sid) {
    sid =
      "sess_" +
      Date.now().toString(36) +
      Math.random().toString(36).slice(2, 6);
    sessionStorage.setItem("eatlytics_sid", sid);
  }
  return sid;
}

// Hàm lõi — ghi lên Firestore
async function fw(collectionName, data) {
  try {
    const payload = {
      ...data,
      sessionId: getSessionId(),
      page_url: window.location.pathname,
      timestamp: serverTimestamp(),
      created_at_local: new Date().toLocaleString("vi-VN"),
    };
    await addDoc(collection(db, collectionName), payload);
    console.log(
      `[Tracker] ✓ ${collectionName}:`,
      data.event_type || data.type || "",
    );
  } catch (e) {
    console.error("[Tracker] Lỗi:", e.message);
  }
}

// Expose toàn cục
window.fw = fw;
window.db = db;
window.collection = collection;
window.addDoc = addDoc;
window.serverTimestamp = serverTimestamp;

// ── Auto: Page view ──────────────────────────────────────────────
window.addEventListener("DOMContentLoaded", () => {
  const pageName = window.location.pathname.split("/").pop() || "index.html";
  fw("analytics_events", { event_type: "page_view", page_name: pageName });
});

// ── Helper: Ghi lead (mọi trang dùng chung) ──────────────────────
// Gọi: window.trackLead({ name, email, phone, goal, source })
window.trackLead = (data) =>
  fw("khach_hang_leads", {
    name: data.name || "",
    email: data.email || "",
    phone: data.phone || "",
    goal: data.goal || "unknown",
    source: data.source || "web",
  });

// ── Helper: Ghi TDEE ─────────────────────────────────────────────
// Gọi: window.trackTDEE({ goal, targetCal, bmr, tdee, weight, height, age, gender })
window.trackTDEE = (data) => fw("tdee_history", data);

// ── Helper: Ghi product event ────────────────────────────────────
// Gọi: window.trackProduct("product_view" | "add_to_cart" | "product_click", { id, name, goal, cal, price })
window.trackProduct = (eventType, data) =>
  fw("analytics_events", {
    event_type: eventType,
    product_id: data.id || 0,
    product_name: data.name || "",
    goal: data.goal || "",
    cal: data.cal || 0,
    price: data.price || 0,
  });

// ── Auto: Intersection Observer cho product cards ─────────────────
// Gọi setupProductObserver() sau khi render product cards
// Card phải có attributes: data-pid, data-pname, data-pgoal, data-pcal
window.setupProductObserver = function () {
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && !en.target._tracked) {
          en.target._tracked = true;
          const el = en.target;
          window.trackProduct("product_view", {
            id: parseInt(el.dataset.pid || "0"),
            name: el.dataset.pname || "",
            goal: el.dataset.pgoal || "",
            cal: parseInt(el.dataset.pcal || "0"),
          });
          io.unobserve(el);
        }
      });
    },
    { threshold: 0.5 },
  );
  document.querySelectorAll("[data-pid]").forEach((el) => io.observe(el));
};
