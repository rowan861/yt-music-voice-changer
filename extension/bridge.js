(() => {
  const workletUrl = chrome.runtime.getURL('pitch-worklet.js');

  function sendInit() {
    window.postMessage({ type: 'YTVC_WORKLET_URL', url: workletUrl }, '*');
    chrome.storage.local.get('ytvc_state', (res) => {
      if (res && res.ytvc_state) {
        window.postMessage({ type: 'YTVC_LOAD_STATE', state: res.ytvc_state }, '*');
      }
    });
  }

  window.addEventListener('message', (e) => {
    if (!e.data || typeof e.data !== 'object') return;
    if (e.data.type === 'YTVC_REQUEST_INIT') {
      sendInit();
    } else if (e.data.type === 'YTVC_SAVE_STATE' && e.data.state) {
      chrome.storage.local.set({ ytvc_state: e.data.state });
    }
  });

  sendInit();
})();
