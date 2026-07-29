/* ===== WA Blur - background.js ===== */

const STORAGE_KEY = "wablurEnabled";

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-blur") return;

  const result = await chrome.storage.local.get([STORAGE_KEY]);
  const newState = !result[STORAGE_KEY];
  await chrome.storage.local.set({ [STORAGE_KEY]: newState });

  const tabs = await chrome.tabs.query({ url: "https://web.whatsapp.com/*" });
  for (const tab of tabs) {
    chrome.tabs.sendMessage(tab.id, { type: "WABLUR_SET_STATE", enabled: newState }).catch(() => {});
  }
});
