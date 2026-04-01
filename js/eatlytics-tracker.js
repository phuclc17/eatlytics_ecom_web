// Nhập thư viện từ Google (Firebase Modular SDK v10)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.9.0/firebase-firestore.js";

// Mã cấu hình Firebase của dự án eatlytics
const firebaseConfig = {
  apiKey: "AIzaSyAtKMOad0EJ9zx5bTCb4b1bWXJczL9I1ns",
  authDomain: "eatlytics-14026.firebaseapp.com",
  projectId: "eatlytics-14026",
  storageBucket: "eatlytics-14026.firebasestorage.app",
  messagingSenderId: "168055351880",
  appId: "1:168055351880:web:a87ff75ffa97614557c67d",
  measurementId: "G-X8REL1E62J",
};

// Khởi động Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 1. Tạo Session ID: Giúp nhóm các hành động của cùng 1 người dùng trên web
function getSessionId() {
  let sid = sessionStorage.getItem("eatlytics_sid");
  if (!sid) {
    sid = "sess_" + Math.random().toString(36).substring(2, 10);
    sessionStorage.setItem("eatlytics_sid", sid);
  }
  return sid;
}

// 2. Hàm lõi "fw" (FireWrite): Đẩy mọi luồng dữ liệu lên Firebase
async function fw(collectionName, data) {
  try {
    const payload = {
      ...data,
      sessionId: getSessionId(),
      page_url: window.location.pathname,
      user_agent: navigator.userAgent,
      timestamp: serverTimestamp(),
      created_at_local: new Date().toLocaleString("vi-VN"), // Lưu giờ VN để dễ phân tích
    };

    await addDoc(collection(db, collectionName), payload);
    console.log(
      `[Analytics Tracker] Đã ghi nhận data vào bảng: ${collectionName}`,
    );
  } catch (e) {
    console.error("[Analytics Tracker] Lỗi không thể ghi dữ liệu:", e);
  }
}

// 3. Xuất các hàm và biến ra toàn cục (window) để các file HTML có thể gọi được
window.fw = fw;
window.db = db;
window.collection = collection;
window.addDoc = addDoc;

// 4. Tự động Tracking Hành vi Xem trang (Page View)
window.addEventListener("DOMContentLoaded", () => {
  let pageName = window.location.pathname.split("/").pop() || "index.html";
  fw("analytics_events", {
    event_type: "page_view",
    page_name: pageName,
  });
});
