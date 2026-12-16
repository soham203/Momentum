// Runs before first paint so dark mode doesn't flash white. It's a separate
// file because the Content-Security-Policy blocks inline scripts. Keep in step
// with src/lib/theme.ts, which takes over once the app has loaded.
(function () {
  var saved = null;
  try {
    saved = localStorage.getItem("momentum_theme");
  } catch {}
  var dark = saved === "dark" || (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
})();
