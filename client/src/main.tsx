import { createRoot } from "react-dom/client";
import App from "./App";
import AppErrorBoundary from "./components/app-error-boundary";
import "./index.css";
import { getCanonicalInitialUrl } from "./lib/opaque-routes";

if ("serviceWorker" in navigator) {
  if (import.meta.env.PROD) {
    window.addEventListener("load", () => {
      void navigator.serviceWorker.register("/sw.js").catch((error) => {
        console.error("Service worker registration failed:", error);
      });
    });
  } else {
    const hadServiceWorkerController = Boolean(navigator.serviceWorker.controller);
    const reloadKey = "axiom-dev-sw-reload-pending";
    const reloadAlreadyPending = window.sessionStorage.getItem(reloadKey) === "1";
    void navigator.serviceWorker.getRegistrations()
      .then((registrations) => Promise.all(registrations.map((registration) => registration.unregister())))
      .then(() => ("caches" in window ? window.caches.keys() : []))
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("axiom-") || key.startsWith("bit-capital-assets-"))
          .map((key) => window.caches.delete(key)),
      ))
      .then(() => {
        if (!hadServiceWorkerController) {
          window.sessionStorage.removeItem(reloadKey);
          return;
        }
        if (!reloadAlreadyPending) {
          window.sessionStorage.setItem(reloadKey, "1");
          window.location.reload();
          return;
        }
        window.sessionStorage.removeItem(reloadKey);
      })
      .catch((error) => {
        console.warn("Could not clear the development service-worker cache:", error);
      });
  }
}

// Convert old direct and hash-based page URLs to the /index/... routes.
// Invitations now use /index?invite=CODE, while older root links are redirected.
(function normalizeInitialAppUrl() {
  const { pathname, search, hash } = window.location;
  const canonicalUrl = getCanonicalInitialUrl(window.location);
  if (canonicalUrl && canonicalUrl !== `${pathname}${search}${hash}`) {
    window.history.replaceState(null, "", canonicalUrl);
  }
})();

document.addEventListener("contextmenu", (e) => {
  if ((e.target as HTMLElement).tagName === "IMG") {
    e.preventDefault();
  }
});

document.addEventListener("dragstart", (e) => {
  if ((e.target as HTMLElement).tagName === "IMG") {
    e.preventDefault();
  }
});

const root = createRoot(document.getElementById("root")!);
root.render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
