const sessions = new Map();
browser.browserAction.onClicked.addListener(() => browser.sidebarAction.toggle());
browser.windows.onRemoved.addListener(id => sessions.delete(id));
browser.runtime.onMessage.addListener(({type, id, text}) => {
  const state = sessions.get(id) || {visits: 0, draft: ''};
  sessions.set(id, state);
  if (type === 'arrival') {
    state.visits++;
    return Promise.resolve(state);
  }
  if (type === 'draft') state.draft = text;
});
