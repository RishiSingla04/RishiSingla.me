// Theme switch
const root = document.documentElement;
const themeBtn = document.getElementById("theme-toggle");
const label = () => { themeBtn.textContent = root.dataset.theme === "dark" ? "Light theme" : "Dark theme"; };
window.toggleTheme = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  label();
  return root.dataset.theme;
};
themeBtn.addEventListener("click", window.toggleTheme);
label();
