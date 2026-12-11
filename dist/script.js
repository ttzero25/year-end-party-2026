const themeButtons = document.querySelectorAll("[data-theme-choice]");
const themeColor = document.querySelector('meta[name="theme-color"]');

function setTheme(theme) {
  document.body.dataset.theme = theme;
  themeColor?.setAttribute("content", theme === "night" ? "#09090c" : "#e9ff3e");

  themeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
  });

  try {
    localStorage.setItem("party-theme", theme);
  } catch {
    // The design still works when storage is unavailable.
  }
}

let savedTheme = "type";

try {
  savedTheme = localStorage.getItem("party-theme") || "type";
} catch {
  savedTheme = "type";
}

setTheme(savedTheme === "night" ? "night" : "type");

themeButtons.forEach((button) => {
  button.addEventListener("click", () => setTheme(button.dataset.themeChoice));
});
