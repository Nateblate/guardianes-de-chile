// Motor del escenario animado: interpreta el mini-lenguaje de scenes.js.
window.Stage = (() => {
  let scene, stage;
  const MAX_PROPS = 18;
  const WATER = ["🦩", "🦢", "🦆", "🐋", "🐬", "🛶", "⭕", "🚢", "🛥️", "🐟", "🦦", "🦀", "🐧", "🧊"];
  const PEOPLE = ["🧑🏽", "👩🏻", "🧔🏾", "👵🏽", "🧑🏻‍🦱", "👨🏽"];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function init(sceneEl, eco) {
    scene = sceneEl;
    stage = scene.querySelector(".stage");
    stage.innerHTML = "";
    scene.classList.remove("night", "fog", "stars", "raining", "dry");
    eco.items.forEach((it, i) => {
      const x = 8 + i * (84 / eco.items.length) + rnd(-3, 3);
      addProp(it, x, rnd(34, 44), { base: true });
    });
  }

  // ---------- Elementos ----------
  function sprite(name) {
    if (name === "panel") return '<i class="spr-panel"></i>';
    if (name === "turbine") return '<i class="spr-turbine"><b></b></i>';
    return name;
  }
  function hasLake() { return !!stage.querySelector(".lake"); }
  function groundY(name, x) {
    if (WATER.includes(name) && hasLake()) return rnd(15, 20);
    const y = rnd(12, 32);
    // los árboles, casas, etc. no se paran sobre el agua: van a la orilla de atrás
    if (hasLake() && onLake(x, y)) return rnd(27, 33);
    return y;
  }
  function onLake(x, y) {
    const l = stage.querySelector(".lake");
    const k = parseFloat(l.style.getPropertyValue("--k")) || 1;
    const halfW = 23 * k, top = 19.5 + 6.5 * k, bottom = 19.5 - 6.5 * k - 2;
    return x > 40 - halfW && x < 40 + halfW && y > bottom && y < top;
  }
  function waterX(name, x) {
    // los elementos de agua se van a la laguna si existe
    if (WATER.includes(name) && hasLake() && (x < 18 || x > 62)) return rnd(22, 58);
    return x;
  }

  function addProp(name, x, y, opts = {}) {
    x = waterX(name, x);
    y = y ?? groundY(name, x);
    const el = document.createElement("div");
    el.className = "prop" + (opts.cls ? " " + opts.cls : "") + (opts.base ? " base" : "");
    el.dataset.e = name;
    el.style.left = x + "%";
    el.style.bottom = y + "%";
    el.style.zIndex = String(100 - Math.round(y));
    el.innerHTML = `<span>${sprite(name)}</span>`;
    stage.appendChild(el);
    trimProps();
    return el;
  }

  function trimProps() {
    const props = [...stage.querySelectorAll(".prop:not(.leaving)")];
    if (props.length <= MAX_PROPS) return;
    const victim = props.find((p) => !p.classList.contains("base")) || props[0];
    fadeOut(victim);
  }

  function fadeOut(el) {
    el.classList.add("leaving");
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 600);
  }

  function props(name) {
    return [...stage.querySelectorAll(".prop:not(.leaving)")].filter((p) => p.dataset.e === name);
  }

  function emote(emoji, x, y) {
    const el = document.createElement("div");
    el.className = "emote";
    el.textContent = emoji;
    el.style.left = x + "%";
    el.style.bottom = y + "%";
    stage.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  }

  function float(text, x = 50, y = 40) {
    const el = document.createElement("div");
    el.className = "floater";
    el.textContent = text;
    el.style.left = x + "%";
    el.style.bottom = y + "%";
    stage.appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }

  function crosser(name, duration, cls = "") {
    const el = document.createElement("div");
    const y = WATER.includes(name) && hasLake() ? rnd(16, 20) : rnd(10, 18);
    const ltr = Math.random() < 0.5;
    el.className = `actor ${cls} ${ltr ? "ltr" : "rtl"}`;
    el.style.bottom = y + "%";
    el.style.zIndex = String(100 - Math.round(y));
    el.style.animationDuration = duration + "ms";
    el.innerHTML = `<span>${sprite(name)}</span>`;
    stage.appendChild(el);
    setTimeout(() => el.remove(), duration + 100);
    return el;
  }

  // ---------- Intérprete de beats ----------
  function parse(str) {
    return (str || "").split(/\s+/).filter(Boolean).map((tok) => {
      const [cmd, rest = ""] = tok.split(/:(.*)/s);
      const [what, at] = rest.split("@");
      const xs = at ? at.split(",").map(Number) : [];
      return { cmd, what, xs };
    });
  }

  async function run({ cmd, what, xs }, fast) {
    const W = (ms) => (fast ? 0 : ms);
    switch (cmd) {
      case "set":
        (xs.length ? xs : [rnd(20, 80)]).forEach((x) => addProp(what, x));
        break;
      case "build":
        if (!fast) window.Sound?.play("build");
        for (const x of xs.length ? xs : [rnd(20, 80)]) {
          const el = addProp(what, x, undefined, { cls: "rise" });
          const dust = document.createElement("div");
          dust.className = "dust";
          dust.textContent = "💨";
          dust.style.left = el.style.left;
          dust.style.bottom = el.style.bottom;
          stage.appendChild(dust);
          setTimeout(() => dust.remove(), 900);
          await sleep(W(380));
        }
        break;
      case "bloom":
        for (const x of xs.length ? xs : [rnd(20, 80)]) {
          addProp(what, x, undefined, { cls: "grow" });
          await sleep(W(300));
        }
        break;
      case "return":
        for (const x of xs.length ? xs : [rnd(30, 70)]) {
          addProp(what, x, undefined, { cls: "arrive" });
          await sleep(W(500));
        }
        break;
      case "wilt":
        props(what).forEach((p) => {
          p.classList.add("wilted");
          if (["🌸", "🌱", "🌾", "🌺", "🌿"].includes(what)) setTimeout(() => (p.firstChild.textContent = "🥀"), 700);
        });
        await sleep(W(900));
        break;
      case "remove":
        props(what).forEach(fadeOut);
        await sleep(W(600));
        break;
      case "leave":
        props(what).forEach((p) => {
          p.classList.add("depart", "leaving");
          setTimeout(() => p.remove(), 1600);
        });
        await sleep(W(900));
        break;
      case "burn":
        props(what).forEach((p) => {
          p.firstChild.textContent = "🔥";
          p.classList.add("burning");
          p.dataset.e = "🪵";
          setTimeout(() => { p.firstChild.textContent = "🪵"; p.classList.remove("burning"); p.classList.add("burnt"); }, 1400);
        });
        await sleep(W(1500));
        break;
      case "walk":
        crosser(what, 5200);
        await sleep(W(900));
        break;
      case "drive":
        crosser(what, 2400, "vehicle");
        await sleep(W(700));
        break;
      case "crowd":
        for (let i = 0; i < 5; i++) { crosser(what === "🧑🏽" ? pick(PEOPLE) : what, 5600); await sleep(W(260)); }
        await sleep(W(500));
        break;
      case "talk": {
        const group = [];
        const cx = rnd(35, 60);
        for (let i = 0; i < 3; i++) {
          const el = document.createElement("div");
          el.className = "person";
          el.style.left = cx + (i - 1) * 7 + "%";
          const y = rnd(11, 15);
          el.style.bottom = y + "%";
          el.style.zIndex = String(100 - Math.round(y)); // siempre delante del lago (z-index 1)
          el.innerHTML = `<span>${pick(PEOPLE)}</span><em>💬</em>`;
          el.querySelector("em").style.animationDelay = i * 0.45 + "s";
          stage.appendChild(el);
          group.push(el);
        }
        setTimeout(() => group.forEach(fadeOut), 3600);
        await sleep(W(1800));
        break;
      }
      case "react": {
        if (["😍", "👏", "❤️", "🤩", "😊", "😄", "👍", "🤝", "📸"].includes(what)) window.Sound?.play("cheer");
        const near = [...stage.querySelectorAll(".person, .actor")];
        const spots = near.length
          ? near.slice(0, 5).map((el) => {
              const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
              return [((r.left + r.width / 2 - s.left) / s.width) * 100, ((s.bottom - r.top) / s.height) * 100];
            })
          : [0, 1, 2, 3].map(() => [rnd(20, 80), rnd(30, 45)]);
        spots.forEach(([x, y], i) => setTimeout(() => emote(what, x, y), i * 150));
        await sleep(W(700));
        break;
      }
      case "smoke": {
        const src = [...props("🏭"), ...props("🏠")];
        const xs2 = src.length ? src.map((p) => parseFloat(p.style.left)) : [rnd(30, 70)];
        xs2.forEach((x) => [0, 1, 2].forEach((i) => setTimeout(() => {
          const s = document.createElement("div");
          s.className = "smoke";
          s.style.left = x + rnd(-2, 2) + "%";
          s.style.bottom = "32%";
          stage.appendChild(s);
          setTimeout(() => s.remove(), 2600);
        }, i * 350)));
        await sleep(W(800));
        break;
      }
      case "lake": {
        if (!hasLake()) {
          const l = document.createElement("div");
          l.className = "lake";
          l.style.setProperty("--k", "1");
          stage.prepend(l);
        }
        break;
      }
      case "lake-":
      case "lake+": {
        const l = stage.querySelector(".lake");
        if (l) {
          const k = parseFloat(l.style.getPropertyValue("--k")) || 1;
          l.style.setProperty("--k", String(Math.max(0.35, Math.min(1.4, cmd === "lake-" ? k * 0.65 : k * 1.25))));
        }
        await sleep(W(900));
        break;
      }
      case "red":
        stage.querySelector(".lake")?.classList.add("red");
        break;
      case "night": case "fog": case "stars":
        scene.classList.add(cmd);
        await sleep(W(500));
        break;
      case "rain": case "dry":
        scene.classList.add(cmd === "rain" ? "raining" : "dry");
        setTimeout(() => scene.classList.remove(cmd === "rain" ? "raining" : "dry"), 3500);
        await sleep(W(900));
        break;
      case "shake":
        window.Sound?.play("quake");
        scene.classList.remove("shake");
        void scene.offsetWidth;
        scene.classList.add("shake");
        await sleep(W(650));
        break;
      case "wait":
        await sleep(W(600));
        break;
      default:
        console.warn("Beat desconocido:", cmd);
    }
  }

  // Ambiente de cada dilema: limpia efectos anteriores y coloca lo inicial
  async function setup(str) {
    scene.classList.remove("night", "fog", "stars");
    stage.querySelector(".lake")?.classList.remove("red");
    for (const b of parse(str)) await run(b, true);
  }

  let queue = Promise.resolve();
  function play(str) {
    queue = queue.then(async () => { for (const b of parse(str)) await run(b, false); });
    return queue;
  }

  // ---------- Compañero en el escenario ----------
  let buddyEl, wanderTimer;
  function buddy(emoji, name, onClick) {
    clearInterval(wanderTimer);
    buddyEl?.remove();
    buddyEl = document.createElement("button");
    buddyEl.className = "buddy";
    buddyEl.title = `Acariciar a ${name}`;
    buddyEl.innerHTML = `<span>${emoji}</span><small>${name}</small>`;
    buddyEl.style.left = "50%";
    buddyEl.addEventListener("click", onClick);
    stage.appendChild(buddyEl);
    const wander = () => {
      const cur = parseFloat(buddyEl.style.left);
      const next = Math.max(8, Math.min(88, cur + rnd(-25, 25)));
      buddyEl.classList.toggle("flip", next > cur); // los emojis miran a la izquierda
      buddyEl.style.left = next + "%";
    };
    wanderTimer = setInterval(wander, 3800);
  }
  function buddyPos() { return buddyEl ? parseFloat(buddyEl.style.left) : 50; }
  function buddyEmote(e, n = 3) {
    for (let i = 0; i < n; i++) setTimeout(() => emote(e, buddyPos() + rnd(-3, 3), 24 + rnd(0, 6)), i * 180);
    buddyEl?.classList.remove("happy"); void buddyEl?.offsetWidth; buddyEl?.classList.add("happy");
  }
  function buddyMood(mood) {
    if (!buddyEl) return;
    buddyEl.classList.toggle("sad", mood < 30);
  }
  function feed(food) {
    const el = document.createElement("div");
    el.className = "food";
    el.textContent = food;
    el.style.setProperty("--to", buddyPos() + "%");
    stage.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  // ---------- Basura que se puede recoger ----------
  function litter(n, onPick) {
    for (let i = 0; i < n; i++) {
      const el = document.createElement("button");
      el.className = "litter";
      el.textContent = pick(["🗑️", "🥤", "🧴", "🛍️"]);
      el.title = "Recoger basura";
      let x;
      do { x = rnd(10, 88); } while (Math.abs(x - buddyPos()) < 14);
      el.style.left = x + "%";
      el.style.bottom = rnd(20, 34) + "%";
      el.addEventListener("click", () => {
        float("+1 🌱", parseFloat(el.style.left), parseFloat(el.style.bottom) + 8);
        el.remove();
        onPick();
      }, { once: true });
      stage.appendChild(el);
    }
  }
  // ---------- Especies para fotografiar ----------
  function critter(sp, rare, onSnap) {
    const el = document.createElement("button");
    el.className = "critter" + (rare ? " rare" : "");
    el.title = "¡Sácale una foto!";
    el.innerHTML = `<span>${sp.emoji}</span>`;
    const fromLeft = Math.random() < 0.5;
    el.style.bottom = rnd(26, 40) + "%";
    el.style.left = (fromLeft ? rnd(8, 30) : rnd(70, 92)) + "%";
    el.addEventListener("click", () => {
      const flash = document.createElement("div");
      flash.className = "flash";
      scene.appendChild(flash);
      setTimeout(() => flash.remove(), 500);
      float("📸 " + sp.name, parseFloat(el.style.left), parseFloat(el.style.bottom) + 10);
      el.remove();
      onSnap();
    }, { once: true });
    stage.appendChild(el);
    setTimeout(() => el.remove(), rare ? 2600 : 3400);
  }

  function clearLitter() { stage.querySelectorAll(".litter").forEach((l) => l.remove()); }

  return { init, setup, play, buddy, buddyEmote, buddyMood, feed, float, litter, clearLitter, critter };
})();
