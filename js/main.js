/* Puts the words from content.js on the page, plus the stretching type. */
(() => {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids.filter(Boolean));
    return n;
  };
  // Used when the 3D lock cannot run: shows the picture and the same words, without the long scroll.
  window.flatBench = () => {
    $(".stage").classList.add("flat");
    ["#bench", "#labels", ".hint", ".grid"].forEach(s => $(s).hidden = true);
    $(".fallback").hidden = false;
  };
  const calm = window.calm;

  // ---------- animation switch, only for devices that ask for less motion ----------
  const motion = $(".motion");
  motion.hidden = !window.lessMotion;
  motion.textContent = calm ? "Play animations" : "Stop animations";
  motion.onclick = () => {
    try { localStorage.setItem("motion", calm ? "on" : "off"); } catch (e) { return; }
    location.reload();
  };

  // ---------- hero copy ----------
  const name = $(".name");
  name.setAttribute("aria-label", S.name);
  const letters = [...S.name.toUpperCase()].map(c => el("span", { textContent: c, ariaHidden: "true" }));
  name.append(...letters);
  $(".tagline").textContent = S.tagline;
  $(".benchinfo h2").textContent = S.lock.title;
  $(".benchinfo p").textContent = S.lock.text;
  const doing = S.inProgress || {};
  $(".benchinfo dl").append(...[ // counted from content.js, so they are always right
    [Object.keys(S.projects).filter(k => k !== "forus").length, "security tools", doing.tools],
    [S.projects.forus ? S.projects.forus.videos.length : 0, "YouTube videos", doing.videos],
    [S.certifications.length, "certificates", doing.certificates]].filter(f => f[0]).map(([n, t, now]) =>
    el("div", {}, el("dt", { textContent: n }),
      now ? el("dd", { className: "now", textContent: (now === true ? "" : now + " ") + "in progress" }) : null,
      el("dd", { textContent: t }))));

  // ---------- projects ----------
  const out = link => link && link.url
    ? el("a", { className: "out", href: link.url, textContent: link.label || "See it", rel: "noopener", target: "_blank" }) : null;
  document.querySelectorAll("[data-project]").forEach(box => {
    const id = box.dataset.project, p = S.projects[id];
    if (!p) { box.closest("section").hidden = true; return; }
    box.append(
      el("h2", { id: "t-" + id, textContent: p.title }),
      el("p", { textContent: p.text }),
      el("p", { className: "made", textContent: p.made + (p.date ? ". " + p.date + "." : "") }));
    const a = out(p.link); if (a) box.append(a);
  });
  const video = v => {
    const img = el("img", { src: v.image, alt: "", loading: "lazy", width: 1280, height: 720 });
    return el("figure", { className: v.short ? "short" : "" }, v.url ? el("a", { href: v.url, ariaLabel: "Watch " + v.title, rel: "noopener", target: "_blank" }, img) : img,
      el("figcaption", { textContent: v.title }));
  };
  if (S.projects.forus) $("#videos").append(...S.projects.forus.videos.map(video));
  $("#morebox").hidden = !S.more.length;
  $("#more").append(...S.more.map(m => el("li", {},
    el("h3", {}, m.url ? el("a", { href: m.url, textContent: m.title }) : m.title),
    el("p", { textContent: m.text }), el("p", { textContent: m.made }))));
  $("#tools").append(...S.toolkit.map(t => el("li", {},
    el("strong", { textContent: t.name }), el("span", { textContent: t.used }))));
  if (S.photo && S.photo.image) $("#aboutcopy").before(
    el("img", { className: "me", src: S.photo.image, alt: S.photo.alt || "", loading: "lazy", width: 880, height: 1100 }));
  $("#aboutcopy").append(...S.about.map(t => el("p", { textContent: t })));

  const fresh = S.newVideos || {}, newest = fresh.videos || [];
  $("#new").hidden = !newest.length;
  $("#t-new").textContent = fresh.title || "";
  $("#newtext").append(el("p", { textContent: fresh.text || "" }),
    el("p", { className: "made", textContent: fresh.date || "" }));
  const channel = out(fresh.link); if (channel) $("#newtext").append(channel);
  $("#newlist").append(...newest.map(video));

  const ctf = S.writeups || { list: [] };
  $("#t-writeups").textContent = ctf.title || "";
  $("#writeuptext").textContent = ctf.text || "";
  $("#writeuplink").textContent = ctf.link || "";

  const next = S.next || {};
  $("#next").hidden = !next.title;
  $("#t-next").textContent = next.title || "";
  $("#nexttext").textContent = next.text || "";

  // ---------- certifications and contact: hidden when empty and live ----------
  const hide = id => {
    $("#" + id).hidden = true;
    document.querySelectorAll(`nav a[href="#${id}"]`).forEach(a => a.hidden = true);
  };
  if (!ctf.list.length) hide("writeups");
  if (S.certifications.length) $("#certlist").append(...S.certifications.map(c => el("li", {},
    el("h3", { textContent: c.name }), el("p", { className: "who", textContent: [c.issuer, c.date].filter(Boolean).join(", ") }),
    c.detail ? el("p", { textContent: c.detail }) : null,
    c.link ? el("a", { href: c.link, textContent: "Verify", rel: "noopener" }) : null)));
  else if (S.draft) $("#certlist").append(el("li", { className: "empty" },
    el("h3", { textContent: "Waiting for yours" }), el("p", { textContent: "Name, issuer, date and an optional link." })));
  else hide("certifications");

  if (S.contact.length) $("#links").append(...S.contact.map(c => el("li", {},
    el("a", { href: c.url, textContent: c.label, rel: "noopener", target: c.url.startsWith("http") ? "_blank" : "" }))));
  else if (S.draft) $("#links").append(el("li", { className: "empty", textContent: "Your links go here once you choose what to share." }));
  else hide("contact");
  $(".draft").hidden = !S.draft;

  // ---------- the name: letters widen near the pointer, total width stays put ----------
  const MIN = 50, MAX = 150;
  let base = 90, widths = letters.map(() => base), goal = widths.slice(), raf = 0;
  const paint = () => letters.forEach((l, i) => l.style.fontStretch = widths[i].toFixed(1) + "%");
  const setAll = w => letters.forEach(l => l.style.fontStretch = w + "%");
  const total = () => letters.reduce((s, l) => s + l.getBoundingClientRect().width, 0);
  function fit() {
    const wide = document.documentElement.clientWidth, room = wide - 2 * Math.max(14, wide * 0.02);
    const tall = innerHeight * 0.52 / 0.74;
    name.style.fontSize = tall + "px";
    base = 118;
    setAll(base);
    while (base > 58 && total() > room) setAll(base -= 4);
    const t = total();
    if (t > room) name.style.fontSize = tall * room / t + "px";
    widths = letters.map(() => base); goal = widths.slice(); paint();
  }
  function ease() {
    let busy = false;
    widths = widths.map((w, i) => { const d = goal[i] - w; if (Math.abs(d) > .3) busy = true; return w + d * .14; });
    paint();
    raf = busy ? requestAnimationFrame(ease) : 0;
  }
  function pull(x) {
    const near = letters.map((_, i) => Math.exp(-(((x * letters.length - .5 - i) / .9) ** 2)));
    const mean = near.reduce((a, b) => a + b, 0) / near.length;
    goal = near.map(n => Math.min(MAX, Math.max(MIN, base + (n - mean) * 62)));
    if (!raf) raf = requestAnimationFrame(ease);
  }
  document.fonts.ready.then(fit);
  document.fonts.load('900 100px Anybody').then(fit, () => {});
  let lastW = 0, lastH = 0; // follow the real layout size, so rotating a phone always refits
  new ResizeObserver(() => {
    const w = document.documentElement.clientWidth, h = innerHeight;
    if (w === lastW && Math.abs(h - lastH) < 120) return; // ignore the phone address bar sliding away
    lastW = w; lastH = h; fit();
  }).observe($(".pin"));
  if (!calm) $(".stage").addEventListener("pointermove", e => { if (scrollY < innerHeight * .5) pull(e.clientX / innerWidth); });

  // ---------- headings stretch as they cross the screen; nav follows ----------
  const wides = [...document.querySelectorAll(".wide")].filter(w => !w.closest("[hidden]"));
  const spots = [...document.querySelectorAll("nav a")].map(a => [a, $(a.getAttribute("href"))]);
  // Largest stretch at which each heading still fits its section.
  const caps = new Map();
  function cap() {
    wides.forEach(h => {
      const p = h.parentElement, cs = getComputedStyle(p), room = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      let w = 130;
      h.style.display = "inline-block";
      do h.style.setProperty("--w", w + "%"); while (h.getBoundingClientRect().width > room + 1 && (w -= 5) > 50);
      h.style.display = "";
      caps.set(h, w);
    });
    scroll();
  }
  let queued = false;
  function scroll() {
    queued = false;
    if (!calm) wides.forEach(h => {
      const r = h.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const t = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .65)));
      h.style.setProperty("--w", (50 + ((caps.get(h) || 100) - 50) * t).toFixed(1) + "%");
    });
    let on = null;
    spots.forEach(([a, s]) => { if (s && !s.hidden && s.getBoundingClientRect().top < innerHeight * .4) on = a; });
    spots.forEach(([a]) => { a.classList.toggle("on", a === on); if (a === on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
  }
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(scroll); } }, { passive: true });
  addEventListener("resize", cap);
  document.fonts.load('900 100px Anybody').then(cap, cap);
})();
