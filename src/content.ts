console.log('PokerNow Content Script loaded');
// Inject inject.js into the page context to access WebSockets
const s = document.createElement('script');
s.src = chrome.runtime.getURL('inject.js');
s.onload = function () {
    (this as HTMLScriptElement).remove();
};
(document.head || document.documentElement).appendChild(s);
