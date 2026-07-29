const STORAGE_KEY = "wablurEnabled";
const toggle = document.getElementById("toggle");

// Muat status saat popup dibuka
chrome.storage.local.get([STORAGE_KEY], (result) => {
  toggle.checked = !!result[STORAGE_KEY];
});

toggle.addEventListener("change", async () => {
  const enabled = toggle.checked;
  await chrome.storage.local.set({ [STORAGE_KEY]: enabled });

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.url && tab.url.startsWith("https://web.whatsapp.com")) {
    chrome.tabs.sendMessage(tab.id, { type: "WABLUR_SET_STATE", enabled }).catch(() => {});
  }
});
