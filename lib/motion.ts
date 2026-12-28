/**
 * Whether the page moves. A visitor who asks the system for reduced motion gets
 * the finished page and a button to watch it being built. Pressing the button is
 * a clear yes to motion, so it is remembered.
 */
const STORAGE_KEY = "motion";
const SKIP_KEY = "skip-build";
const QUERY = "(prefers-reduced-motion: reduce)";

const listeners = new Set<() => void>();
let accepted = false;

function read(storage: "localStorage" | "sessionStorage", key: string) {
  try {
    return window[storage].getItem(key);
  } catch {
    return null; // Storage can be blocked.
  }
}

export function motionAllowed() {
  return accepted || read("localStorage", STORAGE_KEY) === "on" || !matchMedia(QUERY).matches;
}

export function acceptMotion() {
  accepted = true;
  try {
    localStorage.setItem(STORAGE_KEY, "on");
  } catch {}
  listeners.forEach((listener) => listener());
}

export function subscribeToMotion(listener: () => void) {
  const query = matchMedia(QUERY);
  listeners.add(listener);
  query.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    query.removeEventListener("change", listener);
  };
}

/** Changing the language is not a new visit: the next page opens already built. */
export function skipNextBuild() {
  try {
    sessionStorage.setItem(SKIP_KEY, "1");
  } catch {}
}

/**
 * Runs in <head> before the first paint. It marks the page as waiting to be
 * built, so the visitor never glimpses the finished cover first. If the scripts
 * do not arrive in time, the mark goes away and the finished page shows.
 */
export const buildScript = `(function(d){function r(s,k){try{return window[s].getItem(k)}catch(e){return null}}var skip=r("sessionStorage","${SKIP_KEY}");if(skip)sessionStorage.removeItem("${SKIP_KEY}");if(skip||location.hash)return;if(r("localStorage","${STORAGE_KEY}")!=="on"&&matchMedia("${QUERY}").matches)return;d.build="pending";setTimeout(function(){if(d.build==="pending")delete d.build},6000)})(document.documentElement.dataset)`;
