/*
 * Dark / light mode for the app's own interface. Loaded as a plain (blocking)
 * script in <head>, before the stylesheets, so the saved mode is applied
 * before the first paint and the page never flashes white. Dark is the
 * default. Designs and exports are not affected.
 */
(function () {
  var KEY = "hubs-designs:theme";
  var root = document.documentElement;

  function saved() {
    try {
      var value = localStorage.getItem(KEY);
      return value === "light" ? "light" : "dark";
    } catch (e) {
      return "dark";
    }
  }

  function label(button, theme) {
    var text = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
    button.title = text;
    button.setAttribute("aria-label", text);
    button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  }

  function apply(theme) {
    root.dataset.theme = theme;
    document.querySelectorAll(".theme-toggle").forEach(function (b) {
      label(b, theme);
    });
  }

  apply(saved());

  document.addEventListener("click", function (event) {
    var button = event.target.closest && event.target.closest(".theme-toggle");
    if (!button) return;
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(KEY, next);
    } catch (e) {}
    apply(next);
  });

  document.addEventListener("DOMContentLoaded", function () {
    apply(root.dataset.theme);
  });

  // Keep other open tabs (home and editor) in step.
  window.addEventListener("storage", function (event) {
    if (event.key === KEY) apply(saved());
  });
})();
