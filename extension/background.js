const ALLOWED_HOSTS = new Set([
  'music.youtube.com',
  'accounts.google.com',
  'accounts.youtube.com',
  'consent.youtube.com',
  'myaccount.google.com',
  'ogs.google.com',
]);

function isAllowedUrl(rawUrl) {
  if (!rawUrl) return true;
  if (rawUrl.startsWith('chrome-extension://') || rawUrl === 'about:blank') {
    return true;
  }
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    return ALLOWED_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

chrome.webNavigation.onBeforeNavigate.addListener((details) => {
  if (details.frameId !== 0) return;
  if (!isAllowedUrl(details.url)) {
    chrome.tabs.update(details.tabId, { url: 'https://music.youtube.com/' }).catch(() => {});
  }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.url && !isAllowedUrl(changeInfo.url)) {
    chrome.tabs.update(tabId, { url: 'https://music.youtube.com/' }).catch(() => {});
  }
});
