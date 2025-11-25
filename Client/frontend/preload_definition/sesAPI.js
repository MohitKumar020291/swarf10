import Store from 'electron-store';

const store = new Store();

export function saveSes(sessionData) {
  store.set('session', sessionData);
  store.store;
}

export function loadSes() {
  const ses = store.get('session');
  console.log("Loaded session:", ses);
  return ses;
}

// use on logout
export function clearSes() {
  store.delete('session');
}
