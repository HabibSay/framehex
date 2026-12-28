const RELOADED_KEY = "reloaded-for-update";

/**
 * Loads a part of the site. When the site has been updated since the tab was opened, the file is gone:
 * reloading the page once finds the new one. A second failure in a row is a real error
 */
export const loadOrReload = async <T>(load: () => Promise<T>, reload = () => window.location.reload()): Promise<T> => {
  try {
    const part = await load();
    sessionStorage.removeItem(RELOADED_KEY);
    return part;
  } catch (error) {
    if (!navigator.onLine || sessionStorage.getItem(RELOADED_KEY)) throw error;
    sessionStorage.setItem(RELOADED_KEY, "true");
    reload();
    // Nothing to show until the page is back
    return new Promise(() => {});
  }
};
