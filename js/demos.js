/* The four playable projects. Each follows the rules of the original program. */
(() => {
  const $ = s => document.querySelector(s);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function canvas(c) {
    const g = c.getContext("2d"), v = { g, w: 0, h: 0, draw() {} };
    new ResizeObserver(() => {
      const d = Math.min(2, devicePixelRatio || 1);
      v.w = c.clientWidth; v.h = c.clientHeight;
      c.width = v.w * d; c.height = v.h * d; g.setTransform(d, 0, 0, d, 0, 0);
      v.draw();
    }).observe(c);
    return v;
  }
  function whileVisible(node, tick) {
    let id = 0, last = 0;
    const run = t => { tick(Math.min(.05, (t - last) / 1000 || 0), t); last = t; id = requestAnimationFrame(run); };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !id) { last = performance.now(); id = requestAnimationFrame(run); }
      else if (!e.isIntersecting && id) { cancelAnimationFrame(id); id = 0; }
    }).observe(node);
  }

  /* ---------- packet inspector ---------- */
  {
    const v = canvas($("#packets"));
    const COLORS = { TCP: "#ffb70f", UDP: "#ff6a4a", ARP: "#ffffff" };
    const radios = (box, name, opts) => opts.forEach(([val, text], i) => {
      const l = document.createElement("label"), r = document.createElement("input"), s = document.createElement("span");
      Object.assign(r, { type: "radio", name, value: val, checked: !i, id: name + "-" + (val || "any") });
      s.textContent = text; l.append(r, s); box.append(l);
    });
    radios($("#proto"), "f-proto", [["", "Any"], ["tcp", "TCP"], ["udp", "UDP"], ["arp", "ARP"]]);
    radios($("#port"), "f-port", [["", "Any"], ["443", "443"], ["53", "53"], ["22", "22"]]);
    let proto = "", port = "";
    const val = n => document.querySelector(`input[name="${n}"]:checked`).value;
    function change() {
      proto = val("f-proto");
      const arp = proto === "arp"; // ARP packets have no ports
      if (arp) $("#f-port-any").checked = true;
      document.querySelectorAll('input[name="f-port"]').forEach(r => r.disabled = arp && r.value !== "");
      port = val("f-port");
      $("#bpf").textContent = [proto, port && "port " + port].filter(Boolean).join(" and ") || "none";
      $("#log").replaceChildren();
    }
    document.querySelectorAll(".packets fieldset").forEach(f => f.addEventListener("change", change));

    const host = () => "192.168.1." + (2 + Math.floor(Math.random() * 60));
    const make = () => {
      const r = Math.random(), p = r < .55 ? "TCP" : r < .87 ? "UDP" : "ARP";
      const dp = p === "TCP" ? pick([443, 443, 443, 80, 22]) : p === "UDP" ? pick([53, 53, 443, 123]) : null;
      return { p, dp, src: host() + (dp ? ":" + (49152 + Math.floor(Math.random() * 16000)) : ""),
        dst: (dp ? "203.0.113." + (1 + Math.floor(Math.random() * 250)) + ":" + dp : host()),
        x: -80, lane: Math.random(), s: 130 + Math.random() * 190, size: 12 + Math.random() * 30, ok: null, fall: 0 };
    };
    const passes = k => (!proto || k.p.toLowerCase() === proto) && (!port || String(k.dp) === port);
    function log(k) {
      const tr = document.createElement("tr");
      // Like the original parser, ARP has no IP layer to read addresses from.
      (k.p === "ARP" ? ["ARP", "N/A", "N/A"] : [k.p, k.src, k.dst]).forEach(t => { const td = document.createElement("td"); td.textContent = t; tr.append(td); });
      $("#log").prepend(tr);
      while ($("#log").children.length > 6) $("#log").lastChild.remove();
    }
    let left = 0; // wide screens: packets fill the space beside the copy. Phones: the strip under it
    const band = () => {
      const wide = v.w > 860;
      left = wide ? $(".packets .copy").offsetLeft + $(".packets .copy").offsetWidth + 20 : 0;
      if (wide) return [100, Math.max(120, $(".packets .log").offsetTop - 150)];
      const top = $(".packets .copy").offsetTop + $(".packets .copy").offsetHeight + 24, bot = $(".packets .controls").offsetTop - 24;
      return [top, Math.max(60, bot - top)];
    };
    const gate = () => left + (v.w - left) * .5;
    function draw(ps) {
      const { g, w, h } = v; g.clearRect(0, 0, w, h);
      const [top, tall] = band();
      g.save(); g.beginPath(); g.rect(left, 0, w - left, h); g.clip();
      g.fillStyle = "#34388c"; g.fillRect(gate() - 3, top - 14, 6, tall + 28);
      ps.forEach(k => {
        g.globalAlpha = Math.max(0, 1 - k.fall * 1.6);
        g.fillStyle = COLORS[k.p];
        const y = top + k.size / 2 + k.lane * (tall - k.size) + k.fall * k.fall * 160;
        g.fillRect(left + k.x, y - k.size / 2, k.size * 2.6, k.size);
      });
      g.restore();
    }
    let ps = [], wait = 0, lastLog = 0;
    if (calm) {
      ps = Array.from({ length: 26 }, () => ({ ...make(), x: Math.random() * 900 }));
      v.draw = () => draw(ps);
      const fill = () => { const l = Array.from({ length: 60 }, make).filter(passes).slice(0, 6); l.forEach(log); };
      document.querySelectorAll(".packets fieldset").forEach(f => f.addEventListener("change", fill)); fill();
    } else whileVisible($(".packets"), (dt, now) => {
      if ((wait -= dt) < 0) { ps.push(make()); wait = .05 + Math.random() * .1; }
      ps.forEach(k => {
        if (k.ok === false) k.fall += dt; else k.x += k.s * dt * (k.ok ? 1.7 : 1);
        if (k.ok === null && left + k.x + k.size * 2.6 >= gate()) {
          k.ok = passes(k);
          if (k.ok && now - lastLog > 260) { log(k); lastLog = now; }
        }
      });
      ps = ps.filter(k => left + k.x < v.w + 20 && k.fall < .65);
      draw(ps);
    });
  }

  /* ---------- HASHID: a direct port of the Python rules ---------- */
  {
    const NORMAL = [["MD5", 32], ["NTLM", 32], ["MD4", 32], ["LM Hash", 32], ["SHA-1", 40], ["SHA-224", 56], ["SHA-256", 64], ["SHA-384", 96], ["SHA-512", 128], ["MySQL 3.23", 16]];
    const CRYPT = [["Unix MD5 Crypt", ["$1$"]], ["Apache MD5 Crypt", ["$apr1$"]], ["SHA 256 Crypt", ["$5$"]], ["SHA 512 Crypt", ["$6$"]], ["Bcrypt", ["$2a$", "$2b$", "$2y$"], 60]];
    function identify(h) {
      if (h[0] === "$") {
        if (h.length < 8) return { err: "Too short to identify" };
        const end = h.indexOf("$", 1), n = end >= 1 && end <= 7 ? end + 1 : 0;
        if (!n) return { err: "Unknown prefix" };
        if (/[^./0-9A-Za-z$]/.test(h.slice(n))) return { err: "Not a valid hash" };
        const hit = CRYPT.find(([, pre, len]) => h.length === len || pre.includes(h.slice(0, n)));
        return hit ? { types: [hit[0]], why: "Recognised by its prefix, " + h.slice(0, n) } : { err: "No match for that prefix" };
      }
      if (h.length > 128) return { err: "Too long to identify" };
      if (h.length < 16) return { err: "Too short to identify" };
      if (/[^0-9a-f]/.test(h)) return { err: "Not a valid hash", why: "Only 0 to 9 and lowercase a to f are accepted." };
      const types = NORMAL.filter(([, l]) => l === h.length).map(([t]) => t);
      return types.length ? { types, why: h.length + " characters, 0 to 9 and a to f" + (types.length > 1 ? ". These types share a length, so all are possible." : "") }
        : { err: "No known hash is " + h.length + " characters long" };
    }
    window.identifyHash = identify;

    const ruler = $("#ruler"), KEY = [0, 16, 32, 40, 56, 64, 96, 128];
    for (let i = 0; i <= 128; i += 4) { const t = document.createElement("i"); if (KEY.includes(i)) t.className = "k"; t.style.left = i / 1.28 + "%"; ruler.append(t); }
    KEY.slice(1).forEach(k => { if (k === 40 || k === 56) return; const b = document.createElement("b"); b.textContent = k; b.style.left = k / 1.28 + "%"; ruler.append(b); });
    const bar = document.createElement("u"); ruler.append(bar);

    const input = $("#hashin"), outp = $("#hashout");
    function show() {
      const h = input.value.trim();
      bar.style.width = Math.min(100, h.length / 1.28) + "%";
      if (!h) { outp.textContent = "Paste something above"; return; }
      const r = identify(h), s = document.createElement("small");
      s.textContent = r.why || "";
      outp.replaceChildren(r.err || r.types.join(", "), s);
    }
    input.addEventListener("input", show);
    [["MD5 sized", "5f4dcc3b5aa765d61d8327deb882cf99"],
     ["SHA-256", "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"],
     ["Bcrypt", "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy"],
     ["Not a hash", "correct horse battery staple"]].forEach(([t, h], i) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = t;
      b.onclick = () => { input.value = h; show(); };
      $("#samples").append(b);
      if (i === 1) b.click();
    });
  }

  /* ---------- header scanner: the same nine headers and pass rules as the Python tool ---------- */
  {
    const first = v => v.trim().toLowerCase();
    const RULES = {
      "strict-transport-security": v => { const m = v.split(";").map(x => x.trim().split("=")).find(x => x[0].toLowerCase() === "max-age"); return !!m && parseInt(m[1], 10) >= 31536000; },
      "content-security-policy": null, // the original reads this one but does not score it yet
      "x-content-type-options": v => first(v) === "nosniff",
      "x-frame-options": v => ["deny", "sameorigin"].includes(first(v)),
      "referrer-policy": v => ["no-referrer", "same-origin", "strict-origin", "strict-origin-when-cross-origin"].includes(first(v)),
      "permissions-policy": v => {
        const parts = v.split(",").map(x => x.split("=").map(y => y.trim())), names = parts.map(x => x[0]);
        const seen = ["geolocation", "microphone", "usb", "payment", "camera"].filter(f => names.includes(f)).length;
        return seen / 5 >= .5 && parts.every(x => x[1] === "()" || x[1] === "(self)");
      },
      "cross-origin-opener-policy": v => ["same-origin", "same-origin-allow-popups", "noopener-allow-popups"].includes(first(v)),
      "cross-origin-resource-policy": v => ["same-origin", "same-site"].includes(first(v)),
      "cache-control": v => ["no-store", "private", "no-cache"].includes(first(v))
    };
    const WORD = { good: "Good value", weak: "Weak value", open: "Present, not scored", gone: "Missing" };
    function grade(text) {
      const got = {};
      text.split("\n").forEach(l => { const i = l.indexOf(":"); if (i > 0) got[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim(); });
      const rows = Object.entries(RULES).map(([n, ok]) => [n, !(n in got) ? "gone" : !ok ? "open" : ok(got[n]) ? "good" : "weak"]);
      const here = rows.filter(r => r[1] !== "gone").length;
      return { rows, present: here / rows.length * 100, good: here ? rows.filter(r => r[1] === "good").length / here * 100 : 0 };
    }
    window.gradeHeaders = grade;
    const box = $("#headtext");
    function show() {
      const r = grade(box.value);
      $("#gotpct").textContent = Math.round(r.present) + "%"; $("#goodpct").textContent = Math.round(r.good) + "%";
      $("#gradelist").replaceChildren(...r.rows.map(([n, s]) => {
        const li = document.createElement("li"), a = document.createElement("span"), b = document.createElement("span");
        li.dataset.s = s; a.textContent = n; b.textContent = WORD[s]; li.append(a, b); return li;
      }));
    }
    box.addEventListener("input", show);
    [["Patchy", "Strict-Transport-Security: max-age=86400\nX-Content-Type-Options: nosniff\nX-Frame-Options: ALLOWALL\nReferrer-Policy: strict-origin-when-cross-origin\nCache-Control: public"],
     ["Hardened", "Strict-Transport-Security: max-age=31536000; includeSubDomains\nContent-Security-Policy: default-src 'self'; frame-ancestors 'none'\nX-Content-Type-Options: nosniff\nX-Frame-Options: DENY\nReferrer-Policy: no-referrer\nPermissions-Policy: camera=(), microphone=(), geolocation=()\nCross-Origin-Opener-Policy: same-origin\nCross-Origin-Resource-Policy: same-origin\nCache-Control: no-store"],
     ["Nothing set", "Server: nginx\nContent-Type: text/html"]].forEach(([t, v], i) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = t;
      b.onclick = () => { box.value = v; show(); };
      $("#headsets").append(b); if (!i) b.click();
    });
  }

  /* ---------- port scanner: every port has its own thread, so answers arrive in any order ---------- */
  {
    const c = $("#ports"), v = canvas(c), btn = $("#scan"), say = $("#scanout"), OPEN = [22, 80, 443, 631];
    let state = new Uint8Array(1025), id = 0; // 0 waiting, 1 closed, 2 open
    v.draw = () => {
      const { g, w } = v, cols = w < 700 ? 32 : 64, rows = 1024 / cols, s = w / cols, h = Math.round(s * rows);
      if (Math.abs(c.clientHeight - h) > 1) { c.style.height = h + "px"; return; }
      g.clearRect(0, 0, w, h);
      for (let p = 1; p <= 1024; p++) {
        if (state[p] === 2) continue;
        const x = (p - 1) % cols * s, y = Math.floor((p - 1) / cols) * s;
        g.fillStyle = state[p] ? "#e39a00" : "#1a1c5c";
        g.fillRect(x + 1, y + 1, s - 2, s - 2);
      }
      OPEN.forEach(p => {
        if (state[p] !== 2) return;
        const x = (p - 1) % cols * s, y = Math.floor((p - 1) / cols) * s, W = Math.max(44, s * 2.4), H = Math.max(24, s * 1.3);
        const X = Math.min(w - W, Math.max(0, x + s / 2 - W / 2)), Y = Math.min(h - H, Math.max(0, y + s / 2 - H / 2));
        g.fillStyle = "#ef431f"; g.fillRect(X, Y, W, H);
        g.fillStyle = "#12133a"; g.font = `700 ${Math.min(24, H * .68)}px Familjen, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(p, X + W / 2, Y + H / 2 + 1);
      });
    };
    btn.onclick = () => {
      cancelAnimationFrame(id); state = new Uint8Array(1025);
      const order = Array.from({ length: 1024 }, (_, i) => i + 1);
      for (let i = 1023; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      const t0 = performance.now(), long = calm ? 1 : 2600; let done = 0;
      const step = t => {
        const upto = Math.min(1024, Math.floor((t - t0) / long * 1024));
        while (done < upto) { const p = order[done++]; state[p] = OPEN.includes(p) ? 2 : 1; }
        v.draw();
        if (done < 1024) { say.textContent = "Scanning ports 1 to 1024"; id = requestAnimationFrame(step); }
        else say.textContent = "Open ports: " + OPEN.join(", ") + ". The other " + (1024 - OPEN.length) + " stayed silent.";
      };
      id = requestAnimationFrame(step);
    };
    const once = new IntersectionObserver(([e]) => { if (e.isIntersecting) { once.disconnect(); btn.click(); } }, { threshold: .5 });
    once.observe(c);
  }
})();
