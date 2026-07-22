// script.js (module)
// Uses Firebase v9 modular SDK via CDN imports.

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/9.22.2/firebase-firestore.js";

// 1) Replace the following config with your Firebase project's config.
//    Get it from Firebase Console > Project settings > Your apps (Firebase SDK snippet).
const firebaseConfig = {
  apiKey: "AIzaSyDamUf1CpYIklQ2LROyqDOtGkg9vjNqvYA",
  authDomain: "student-data-7d978.firebaseapp.com",
  databaseURL: "https://student-data-7d978-default-rtdb.firebaseio.com",
  projectId: "student-data-7d978",
  storageBucket: "student-data-7d978.firebasestorage.app",
  messagingSenderId: "343223671775",
  appId: "1:343223671775:web:7f68a43a0f095aea89426a",
  
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// DOM refs
const form = document.getElementById("contactForm");
const feedback = document.getElementById("feedback");
const contactsDiv = document.getElementById("contacts");

function showFeedback(text, isError = false) {
  feedback.textContent = text;
  feedback.style.color = isError ? "crimson" : "green";
  if (!isError) {
    setTimeout(() => { feedback.textContent = ""; }, 3000);
  }
}

function validateEmail(email) {
  // simple validation
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const phone = form.phone.value.trim();
  const message = form.message.value.trim();

  if (!name) {
    showFeedback("Name is required.", true);
    return;
  }
  if (!email || !validateEmail(email)) {
    showFeedback("Enter a valid email.", true);
    return;
  }

  try {
    await addDoc(collection(db, "contacts"), {
      name,
      email,
      phone,
      message,
      createdAt: serverTimestamp()
    });

    form.reset();
    showFeedback("Contact saved successfully.");
  } catch (err) {
    console.error("Error saving contact:", err);
    showFeedback("Failed to save contact. See console for details.", true);
  }
});

// Real-time listener: show saved contacts ordered by newest first.
const contactsQuery = query(collection(db, "contacts"), orderBy("createdAt", "desc"));
onSnapshot(contactsQuery, (snapshot) => {
  contactsDiv.innerHTML = "";
  if (snapshot.empty) {
    contactsDiv.innerHTML = "<div class='small'>No contacts yet.</div>";
    return;
  }
  snapshot.forEach((doc) => {
    const data = doc.data();
    const container = document.createElement("div");
    container.className = "contact";
    const when = data.createdAt && data.createdAt.toDate ? data.createdAt.toDate().toLocaleString() : "";
    container.innerHTML = `
      <strong>${escapeHtml(data.name)}</strong>
      <div class="small">${escapeHtml(data.email)} ${data.phone ? "• " + escapeHtml(data.phone) : ""}</div>
      <div>${escapeHtml(data.message || "")}</div>
      <div class="small">${when}</div>
    `;
    contactsDiv.appendChild(container);
  });
});

// small helper to avoid inserting raw HTML (basic escaping)
function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}