chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message.type === 'picked' && sender.tab) {
    chrome.storage.session.set({[sender.tab.id]: sender.documentId})
      .then(() => chrome.action.openPopup({windowId: sender.tab.windowId}))
      .then(() => reply(true), () => reply(false));
    return true;
  }
});
chrome.tabs.onRemoved.addListener(id => chrome.storage.session.remove(String(id)));
