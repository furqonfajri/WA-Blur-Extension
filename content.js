/* ===== WA Blur - content.js =====
 * Berjalan di web.whatsapp.com
 * Menambahkan/menghapus class "wablur-active" pada elemen sensitif.
 *
 * CATATAN: WhatsApp Web sering mengubah struktur DOM & class name mereka
 * (class-nya random/di-obfuscate). Karena itu script ini sengaja memakai
 * kombinasi selector yang cukup stabil (data-testid, role, struktur umum)
 * supaya tetap tahan lama. Kalau suatu saat WA berubah total, cukup
 * update fungsi getTargets() di bawah.
 */

const STORAGE_KEY = "wablurEnabled";
let blurEnabled = false;

// ---- Ambil status awal dari storage ----
chrome.storage.local.get([STORAGE_KEY], (result) => {
  blurEnabled = !!result[STORAGE_KEY];
  applyBlurState();
  startObserver();
});

// ---- Dengarkan perubahan dari popup / background (shortcut) ----
chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === "WABLUR_SET_STATE") {
    blurEnabled = !!msg.enabled;
    applyBlurState();
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && STORAGE_KEY in changes) {
    blurEnabled = !!changes[STORAGE_KEY].newValue;
    applyBlurState();
  }
});

// ---- Kumpulkan elemen-elemen yang perlu di-blur ----
function getTargets() {
  const targets = new Set();

  // 1) Daftar chat di sidebar kiri: setiap baris chat
  document
    .querySelectorAll('#pane-side [role="listitem"], #pane-side [data-testid="cell-frame-container"]')
    .forEach((row) => {
      // nama kontak & preview pesan terakhir (span dengan title, biasanya teks)
      row.querySelectorAll('span[dir="auto"], span[title]').forEach((el) => targets.add(el));
      // avatar di sidebar
      row.querySelectorAll('img').forEach((el) => targets.add(el));
    });

  // 2) Header chat aktif (nama & foto kontak di atas jendela chat)
  const header = document.querySelector('header');
  if (header) {
    header.querySelectorAll('span[dir="auto"], span[title]').forEach((el) => targets.add(el));
    header.querySelectorAll('img').forEach((el) => targets.add(el));
  }

  // 3) Isi pesan pada chat yang sedang dibuka
  document
    .querySelectorAll('[data-testid="conversation-panel-messages"] .copyable-text, .selectable-text.copyable-text')
    .forEach((el) => targets.add(el));

  // 4) Semua foto profil / avatar generik (fallback)
  document.querySelectorAll('[data-testid="default-user"], img[src*="blob:"]').forEach((el) => targets.add(el));

  return targets;
}

function applyBlurState() {
  const targets = getTargets();
  targets.forEach((el) => {
    if (blurEnabled) {
      el.classList.add("wablur-active");
    } else {
      el.classList.remove("wablur-active");
    }
  });

  if (!blurEnabled) {
    // Jika dimatikan, bersihkan seluruh dokumen dari class blur (jaga-jaga elemen lama)
    document.querySelectorAll(".wablur-active").forEach((el) => el.classList.remove("wablur-active"));
  }
}

// ---- WhatsApp Web adalah SPA: elemen baru terus muncul saat scroll/ganti chat ----
function startObserver() {
  const root = document.getElementById("app") || document.body;
  const observer = new MutationObserver(() => {
    if (blurEnabled) {
      applyBlurState();
    }
  });
  observer.observe(root, { childList: true, subtree: true });
}
