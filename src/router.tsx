import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

// After a new publish, an already-open tab may request old code files that no
// longer exist. Reload once (max every 30s) to fetch the fresh version.
if (typeof window !== "undefined" && !(window as any).__chunkReloadHandler) {
  (window as any).__chunkReloadHandler = true;
  const reloadOnce = () => {
    const key = "kalesma-chunk-reload";
    const last = Number(sessionStorage.getItem(key) || 0);
    if (Date.now() - last > 30000) {
      sessionStorage.setItem(key, String(Date.now()));
      window.location.reload();
    }
  };
  window.addEventListener("vite:preloadError", (e) => {
    e.preventDefault();
    reloadOnce();
  });
  window.addEventListener("unhandledrejection", (e) => {
    const msg = String((e as PromiseRejectionEvent).reason?.message ?? "");
    if (/dynamically imported module|Importing a module script failed|error loading dynamically/i.test(msg)) {
      reloadOnce();
    }
  });
}

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
