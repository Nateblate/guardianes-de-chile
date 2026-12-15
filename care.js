// Centro de rescate: cuidar al compañero con actividades tipo mascota virtual.
// Las necesidades son: food (🍽️ alimentación), fun (😊 ánimo) y health (🩺 salud).

// Dieta de cada especie (comida correcta) y comida humana que NO deben comer
window.DIETS = {
  "Flamenco andino": [["🦐", "Artemias"], ["🌿", "Algas"]],
  "Vicuña": [["🌾", "Pasto"], ["🌱", "Brotes"]],
  "Zorro culpeo": [["🫐", "Frutos"], ["🐛", "Insectos"]],
  "Pudú": [["🍃", "Hojas"], ["🌱", "Brotes"]],
  "Monito del monte": [["🐛", "Insectos"], ["🫐", "Frutos de quintral"]],
  "Huillín": [["🐟", "Peces"], ["🦀", "Pancoras"]],
  "Chucao": [["🐛", "Insectos"], ["🪱", "Lombrices"]],
  "Huemul": [["🌿", "Hojas"], ["🌱", "Brotes"]],
  "Puma": [["🥩", "Carne"], ["🍖", "Presa"]],
  "Cóndor andino": [["🍖", "Carroña"], ["🥩", "Carne"]],
  "Choique": [["🌱", "Plantas"], ["🐛", "Insectos"]],
  "Ballena azul": [["🦐", "Kril"], ["🦐", "Kril"]],
  "Chungungo": [["🦀", "Jaibas"], ["🐟", "Peces"]],
  "Pingüino de Humboldt": [["🐟", "Peces"], ["🦑", "Calamar"]],
  "Zorro de Darwin": [["🫐", "Frutos"], ["🐛", "Insectos"]]
};
window.JUNK = [["🍟", "Papas fritas"], ["🍞", "Pan"], ["🍫", "Chocolate"], ["🍬", "Dulces"], ["🌭", "Completo"]];

window.Care = (() => {
  const $ = (s) => document.querySelector(s);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  let ctx, timers = [], finished = false;

  const NEED_NAMES = { food: "🍽️ Alimentación", fun: "😊 Ánimo", health: "🩺 Salud" };

  function renderNeeds() {
    $("#care-needs").innerHTML = Object.entries(NEED_NAMES).map(([k, label]) => `
      <div class="need"><span>${label}</span><div class="track"><div class="fill need-${k}" style="width:${ctx.needs[k]}%"></div></div><b>${ctx.needs[k]}</b></div>`).join("");
  }
  function change(k, v) {
    ctx.needs[k] = Math.max(0, Math.min(100, ctx.needs[k] + v));
    renderNeeds();
  }
  function say(text) { $("#care-msg").textContent = text; }
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function pet(cls) {
    const p = $("#care-pet");
    p.classList.remove("happy", "sick", "munch");
    void p.offsetWidth;
    p.classList.add(cls);
  }
  function burst(emoji, n = 5) {
    const area = $("#care-area");
    for (let i = 0; i < n; i++) {
      const e = document.createElement("div");
      e.className = "care-burst";
      e.textContent = emoji;
      e.style.left = rnd(35, 65) + "%";
      e.style.top = rnd(25, 45) + "%";
      e.style.animationDelay = i * 0.1 + "s";
      area.appendChild(e);
      setTimeout(() => e.remove(), 1500);
    }
  }
  function done(text) {
    if (finished) return;
    finished = true;
    timers.forEach((t) => { clearInterval(t); clearTimeout(t); });
    say(text);
    $("#care-close").textContent = "Listo, volver al parque";
    $("#care-close").classList.add("primary");
  }

  function open(kind, context) {
    ctx = context;
    finished = false;
    timers = [];
    $("#care-title").textContent = { feed: `Alimentar a ${ctx.name}`, play: `Jugar con ${ctx.name}`, heal: `Curar a ${ctx.name}` }[kind];
    $("#care-close").textContent = "Terminar";
    $("#care-close").classList.remove("primary");
    const area = $("#care-area");
    area.innerHTML = `<div id="care-pet" class="care-pet">${ctx.emoji}</div>`;
    area.className = "care-area care-" + kind;
    renderNeeds();
    $("#care-dialog").showModal();
    ({ feed, play, heal })[kind]();
  }

  // 🍽️ Arrastrar la comida correcta hasta el compañero
  function feed() {
    const diet = window.DIETS[ctx.species] || [["🌱", "Plantas"], ["🌱", "Plantas"]];
    const items = shuffle([
      ...diet.map(([e, n]) => ({ e, n, ok: true })),
      ...shuffle(window.JUNK).slice(0, 3).map(([e, n]) => ({ e, n, ok: false }))
    ]);
    say(`Arrastra hasta ${ctx.name} la comida de su especie. ¡Ojo! La comida humana enferma a la fauna.`);
    const tray = document.createElement("div");
    tray.className = "tray";
    tray.innerHTML = items.map((it, i) => `<div class="food-item" data-i="${i}"><span>${it.e}</span><small>${it.n}</small></div>`).join("");
    $("#care-area").appendChild(tray);
    let fed = 0;
    tray.querySelectorAll(".food-item").forEach((el) => drag(el, () => {
      const it = items[Number(el.dataset.i)];
      if (it.ok) {
        fed++;
        change("food", 18);
        change("fun", 4);
        pet("munch");
        window.Sound?.play("eat");
        burst("💚", 3);
        say(`¡Ñam! ${it.n}: justo lo que come un ${ctx.species.toLowerCase()}.`);
        el.remove();
        if (fed >= 2) done(`${ctx.name} quedó satisfecho. Una buena dieta lo ayuda a volver a la naturaleza.`);
      } else {
        change("health", -10);
        pet("sick");
        window.Sound?.play("sick");
        burst("🤢", 2);
        say(`¡No! ${it.n} es comida humana: a la fauna silvestre le hace daño. Por eso nunca hay que alimentar animales en la naturaleza.`);
        el.remove();
      }
    }));
  }

  // Arrastrar con mouse o dedo; al soltar sobre el compañero se llama onDrop
  function drag(el, onDrop) {
    el.addEventListener("pointerdown", (ev) => {
      if (finished) return;
      ev.preventDefault();
      el.setPointerCapture(ev.pointerId);
      const r = el.getBoundingClientRect();
      const dx = ev.clientX - r.left, dy = ev.clientY - r.top;
      el.classList.add("dragging");
      el.style.width = r.width + "px";
      const move = (e) => {
        el.style.position = "fixed";
        el.style.left = e.clientX - dx + "px";
        el.style.top = e.clientY - dy + "px";
      };
      move(ev);
      const up = (e) => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.classList.remove("dragging");
        const p = $("#care-pet").getBoundingClientRect();
        const hit = e.clientX > p.left - 30 && e.clientX < p.right + 30 && e.clientY > p.top - 30 && e.clientY < p.bottom + 30;
        el.style.position = ""; el.style.left = ""; el.style.top = ""; el.style.width = "";
        if (hit) onDrop();
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
    });
  }

  // 🎾 Mover al compañero para atrapar su comida favorita y esquivar la basura
  function play() {
    const area = $("#care-area");
    const petEl = $("#care-pet");
    petEl.classList.add("player");
    const good = (window.DIETS[ctx.species] || [["⭐"]])[0][0];
    say(`Mueve el mouse (o el dedo) para que ${ctx.name} atrape ${good} y ⭐. ¡Esquiva la basura 🗑️!`);
    let x = 50, caught = 0, left = 15;
    const timer = document.createElement("div");
    timer.className = "care-timer";
    area.appendChild(timer);
    const setX = (clientX) => {
      const r = area.getBoundingClientRect();
      x = Math.max(6, Math.min(94, ((clientX - r.left) / r.width) * 100));
      petEl.style.left = x + "%";
    };
    area.onpointermove = (e) => setX(e.clientX);
    area.onpointerdown = (e) => setX(e.clientX);
    const react = (emoji) => {
      const e = document.createElement("div");
      e.className = "care-react";
      e.textContent = emoji;
      e.style.left = x + "%";
      area.appendChild(e);
      setTimeout(() => e.remove(), 900);
    };
    timer.textContent = `⏱ ${left}s · Atrapados: 0`;
    timers.push(setInterval(() => {
      left--;
      timer.textContent = `⏱ ${left}s · Atrapados: ${caught}`;
      if (left <= 0) {
        area.onpointermove = area.onpointerdown = null;
        change("food", -5);
        done(caught ? `¡Atrapó ${caught}! ${ctx.name} quedó feliz y cansado.` : `${ctx.name} no atrapó nada, pero igual disfrutó jugar contigo.`);
      }
    }, 1000));
    timers.push(setInterval(() => {
      const isBad = Math.random() < 0.3;
      const it = document.createElement("div");
      it.className = "falling";
      it.textContent = isBad ? "🗑️" : (Math.random() < 0.5 ? good : "⭐");
      const ix = rnd(8, 92);
      it.style.left = ix + "%";
      area.appendChild(it);
      const check = setTimeout(() => {
        if (finished) return;
        if (Math.abs(ix - x) < 11) {
          // sin saltos ni sacudidas (molestan al moverse): solo una carita sobre el compañero
          if (isBad) { change("health", -4); react(pick(["😢", "🤢", "😞"])); window.Sound?.play("sick"); }
          else { caught++; change("fun", 5); react(pick(["😊", "💖", "😋", "❤️"])); window.Sound?.play("pop"); }
          it.remove();
        }
      }, 1500);
      timers.push(check);
      setTimeout(() => it.remove(), 1900);
    }, 650));
  }

  // 🩹 Frotar para limpiar el barro o petróleo y luego poner una venda
  function heal() {
    const area = $("#care-area");
    const coastal = ["Chungungo", "Pingüino de Humboldt", "Ballena azul", "Huillín", "Flamenco andino"].includes(ctx.species);
    say(`${ctx.name} llegó ${coastal ? "manchado con petróleo" : "lleno de barro"}. Frota las manchas con el mouse (manteniendo el clic) o con el dedo.`);
    const spots = [];
    for (let i = 0; i < 7; i++) {
      const s = document.createElement("div");
      s.className = "spot" + (coastal ? " oil" : "");
      s.style.left = rnd(38, 62) + "%";
      s.style.top = rnd(22, 58) + "%";
      s.dataset.hp = "1";
      area.appendChild(s);
      spots.push(s);
    }
    let cleaned = 0;
    area.onpointermove = (e) => {
      if (finished || (e.pointerType === "mouse" && !e.buttons)) return;
      for (const s of spots) {
        if (!s.isConnected) continue;
        const r = s.getBoundingClientRect();
        if (e.clientX > r.left - 10 && e.clientX < r.right + 10 && e.clientY > r.top - 10 && e.clientY < r.bottom + 10) {
          const hp = Number(s.dataset.hp) - 0.09;
          s.dataset.hp = hp;
          s.style.opacity = Math.max(0, hp);
          if (Math.random() < 0.3) burst("🫧", 1);
          if (hp <= 0) {
            s.remove();
            cleaned++;
            change("health", 4);
            if (cleaned === spots.length) bandage();
          }
        }
      }
    };
    area.onpointerdown = area.onpointermove;
    function bandage() {
      area.onpointermove = area.onpointerdown = null;
      say(`¡Quedó limpio! Ahora toca a ${ctx.name} para ponerle una venda 🩹 en su herida.`);
      const petEl = $("#care-pet");
      petEl.classList.add("wounded");
      petEl.addEventListener("click", () => {
        petEl.classList.remove("wounded");
        const b = document.createElement("div");
        b.className = "bandage";
        b.textContent = "🩹";
        area.appendChild(b);
        change("health", 14);
        change("fun", 6);
        pet("happy");
        burst("💖", 5);
        window.Sound?.play("heart");
        done(`${ctx.name} está limpio y curado. ¡Gracias, guardián!`);
      }, { once: true });
    }
  }

  function close() {
    timers.forEach((t) => { clearInterval(t); clearTimeout(t); });
    const area = $("#care-area");
    area.onpointermove = area.onpointerdown = null;
    $("#care-dialog").close();
    ctx?.onClose?.(finished);
  }

  document.addEventListener("DOMContentLoaded", () => {});
  $("#care-close").addEventListener("click", close);
  $("#care-dialog").addEventListener("cancel", (e) => { e.preventDefault(); close(); });

  return { open };
})();
