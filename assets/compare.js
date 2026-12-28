// Before/after slider. The range input does the real work (pointer, touch and
// keyboard all come for free); this only mirrors its value into CSS.
document.querySelectorAll("[data-compare]").forEach((fig) => {
  const stage = fig.querySelector(".compare__stage");
  const range = fig.querySelector(".compare__range");
  const sync = () => {
    stage.style.setProperty("--pos", `${range.value}%`);
    range.setAttribute("aria-valuetext", `${range.value}% original page, ${100 - range.value}% redesign`);
  };
  range.addEventListener("input", sync);
  sync();
});
