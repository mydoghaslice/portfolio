/* Fills the list on ctf-writeups.html from content.js. */
(() => {
  const W = window.SITE.writeups;
  const el = (tag, text, ...kids) => {
    const n = document.createElement(tag);
    n.append(text, ...kids);
    return n;
  };
  document.querySelector("#title").textContent = W.title;
  document.querySelector("#lead").textContent = W.text;
  document.querySelector("#list").append(...W.list.map(w => {
    const a = el("a", w.title);
    a.href = w.url;
    return el("li", "", el("h2", "", a), el("p", w.text || ""),
      el("p", [w.platform, w.difficulty, w.date].filter(Boolean).join(", ")));
  }));
})();
