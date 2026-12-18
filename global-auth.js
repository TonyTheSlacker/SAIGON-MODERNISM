import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

onAuthStateChanged(auth, (user) => {
  const slots = document.querySelectorAll(".auth-header-slot");
  
  if (user && !user.isAnonymous) {
    slots.forEach((slot) => {
      slot.innerHTML = `
        <div class="user-nav-wrap" style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
          <img src="${user.photoURL || "https://via.placeholder.com/150"}" class="header-avatar" onclick="location.href='profile.html'" alt="Avatar" style="width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 1px solid var(--cyan);">
          <button id="btnLogout" class="btn btn-ghost" style="padding: 6px 12px; font-size: 12px; border-radius: 99px;">
            Đăng xuất <i class="fa-solid fa-right-from-bracket" style="margin-left:4px"></i>
          </button>
        </div>
      `;
    });

    document.querySelectorAll("#btnLogout").forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        signOut(auth).then(() => {
          location.href = "passport.html";
        });
      };
    });
  } else {
    slots.forEach((slot) => {
      slot.innerHTML = `<a class="nav-link" href="passport.html">Passport</a>`;
    });
  }
});