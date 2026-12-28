// Browsers can block storage, and the site should carry on without it.
// Pass sessionStorage to remember something only until the tab is closed.
export function read(key: string, session = false) {
  try {
    if (session) return sessionStorage.getItem(key);
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function write(key: string, value: string, session = false) {
  try {
    if (session) sessionStorage.setItem(key, value);
    else localStorage.setItem(key, value);
  } catch {
    /* storage can be blocked */
  }
}
