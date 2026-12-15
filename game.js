// Lógica del juego Guardianes de Chile (versión 3).
(() => {
  const CFG = window.GAME_CONFIG;
  const $ = (sel) => document.querySelector(sel);
  const START_YEAR = new Date().getFullYear();
  const MINIGAME_AFTER = [2, 4]; // después de estas decisiones aparece un minijuego
  const KEYS = ["n", "c", "e"];
  const BAR_NAMES = { n: "🌱 Naturaleza", c: "👥 Comunidad", e: "💰 Economía" };
  const SEASONS = [["☀️ Verano", "summer"], ["🍂 Otoño", "autumn"], ["❄️ Invierno", "winter"], ["🌸 Primavera", "spring"]];
  const MEDALS = [
    { id: "verde", icon: "🌱", name: "Corazón verde", desc: "Termina una partida con Naturaleza 80 o más." },
    { id: "equilibrio", icon: "⚖️", name: "Equilibrio perfecto", desc: "Termina con las tres barras en 60 o más." },
    { id: "gran", icon: "🏆", name: "Gran Guardián", desc: "Consigue el título máximo." },
    { id: "amigo", icon: "💖", name: "Mejor amigo", desc: "Termina con el ánimo de tu compañero en 80 o más." },
    { id: "limpio", icon: "🧹", name: "Manos limpias", desc: "Recoge 4 basuras en una misma partida." },
    { id: "foto", icon: "📸", name: "Fotógrafo", desc: "Completa el álbum de un ecosistema." },
    { id: "lince", icon: "✨", name: "Ojo de lince", desc: "Fotografía una especie rara." },
    { id: "sabio", icon: "🧠", name: "Sabio del territorio", desc: "Responde 3 de 3 en la trivia." },
    { id: "curioso", icon: "💬", name: "Curioso", desc: "Hazle 5 preguntas a tu compañero." },
    { id: "explorador", icon: "🗺️", name: "Explorador", desc: "Juega los 4 ecosistemas." },
    { id: "embajador", icon: "🇨🇱", name: "Embajador de Chile", desc: "Protege las 4 zonas del mapa." },
    { id: "redencion", icon: "🔄", name: "Segunda oportunidad", desc: "Repara una consecuencia de una mala decisión." }
  ];

  // Estado de la partida
  const state = {
    player: "", place: "", fromChile: true, ecoKey: "",
    bars: { n: 50, c: 50, e: 50 },
    deck: [], options: [], turn: 0, history: [], lost: null, minigames: 0,
    buddyIdx: 0, buddyName: "", mood: 70, careLeft: 2, picked: 0
  };

  // ---------- Utilidades ----------
  const clamp = (v) => Math.max(0, Math.min(100, v));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const eco = () => window.ECOSYSTEMS[state.ecoKey];
  const companion = () => eco().companion;
  const buddySpecies = () => eco().species[state.buddyIdx];
  const companionSpecies = buddySpecies;
  const buddyInfo = (sp = buddySpecies()) => window.BUDDIES[sp.name] || { nick: sp.name, art: "un", food: "🍃" };
  // Frases del compañero: las propias si es el recomendado, o genéricas si es otra especie
  const buddyLines = () => {
    const name = state.buddyName;
    if (state.buddyIdx === companion().idx) {
      const sw = (t) => t.split(state.buddyName).join(name);
      const c = companion();
      return { ask: c.ask.map(sw), happy: c.happy.map(sw), sad: c.sad.map(sw), neutral: c.neutral.map(sw), hello: sw(c.hello) };
    }
    const L = window.BUDDY_LINES, f = (t) => t.split("{n}").join(name);
    const sp = buddySpecies();
    return {
      ask: L.ask.map(f), happy: L.happy.map(f), sad: L.sad.map(f), neutral: L.neutral.map(f),
      hello: `¡Hola! Me llamo ${name}. Soy ${buddyInfo().art} ${sp.name.toLowerCase()} y vivo aquí, en ${eco().name}. ${sp.fact.split(". ")[0]}. ¿Cuidamos juntos este lugar?`
    };
  };
  const show = (id) => {
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    $(id).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const showCard = (id) => {
    ["#dilemma-card", "#outcome-card", "#mg-choose", "#mg-play"].forEach((c) => $(c).classList.add("hidden"));
    $(id).classList.remove("hidden");
  };
  const year = () => START_YEAR + state.turn * CFG.yearsPerTurn;
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const placeLabel = (s) => (s.fromChile === false ? "🌎 " : "🇨🇱 ") + s.place;

  // ---------- Pantalla de inicio ----------
  function initStart() {
    const sel = $("#player-region");
    sel.innerHTML = '<option value="">Selecciona...</option>' +
      '<optgroup label="🇨🇱 Regiones de Chile">' +
      window.REGIONS.map((r) => `<option value="cl:${escapeHtml(r)}">${escapeHtml(r)}</option>`).join("") +
      '</optgroup><optgroup label="🌎 Otro país">' +
      window.COUNTRIES.map((c) => `<option value="xx:${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("") +
      "</optgroup>";

    const grid = $("#eco-grid");
    grid.innerHTML = Object.entries(window.ECOSYSTEMS).map(([key, e]) => `
      <button type="button" class="eco" data-eco="${key}" style="--c1:${e.theme.sky1};--c2:${e.theme.front}">
        <span class="eco-emoji">${e.emoji}</span>
        <span class="eco-name">${e.name}</span>
        <span class="eco-blurb">${e.blurb}</span>
        <span class="eco-species">${e.species.map((s) => s.emoji).join(" ")}</span>
        <span class="eco-buddy">Compañero sugerido: ${e.species[e.companion.idx].emoji} ${e.companion.nick}</span>
      </button>`).join("");

    grid.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".eco");
      if (!btn) return;
      grid.querySelectorAll(".eco").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      state.ecoKey = btn.dataset.eco;
      applyTheme(eco());
      Journey.render(state.ecoKey); // la zona elegida parpadea en el mapa
      Sound.ensure();
      Sound.ambient(state.ecoKey); // el navegador solo deja sonar después de un clic
      Sound.music(state.ecoKey);
      validateStart();
    });
    $("#player-name").addEventListener("input", validateStart);
    sel.addEventListener("change", validateStart);

    // Recordar nombre y lugar de la última partida
    const saved = JSON.parse(localStorage.getItem("gdc-player") || "{}");
    if (saved.name) $("#player-name").value = saved.name;
    if (saved.placeValue) sel.value = saved.placeValue;

    $("#start-form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      showIntro();
    });
    renderRanking("#ranking-start");
    Journey.render();
  }

  function validateStart() {
    const ok = $("#player-name").value.trim() && $("#player-region").value && state.ecoKey;
    $("#start-btn").disabled = !ok;
  }

  // ---------- Presentación de la zona ----------
  function showIntro() {
    const value = $("#player-region").value;
    state.player = $("#player-name").value.trim();
    state.fromChile = value.startsWith("cl:");
    state.place = value.slice(3);
    localStorage.setItem("gdc-player", JSON.stringify({ name: state.player, placeValue: value }));

    const e = eco();
    $("#intro-title").textContent = `${e.emoji} ${e.name}`;
    $("#intro-where").innerHTML = `<b>¿Dónde queda?</b> ${escapeHtml(e.zone.where)}`;
    $("#intro-climate").innerHTML = `<b>Clima:</b> ${escapeHtml(e.zone.climate)}`;
    $("#intro-facts").innerHTML = e.zone.facts.map((f) => `<li>${escapeHtml(f)}</li>`).join("");
    $("#chile-map").innerHTML = chileMap(e.lat, e.theme.back);
    applyTheme(e);
    chooseBuddy(companion().idx);
    show("#screen-intro");
  }

  // Elegir compañero entre las especies (las plantas no pueden)
  function chooseBuddy(i) {
    const e = eco();
    state.buddyIdx = i;
    state.buddyName = buddyInfo().nick;
    $("#buddy-name").value = state.buddyName;
    $("#intro-species").innerHTML = e.species.map((s, j) => `
      <button class="species-tile ${j === i ? "chosen" : ""}" data-sp="${j}">
        ${j === companion().idx ? '<span class="star" title="Recomendado">⭐</span>' : ""}
        <span class="st-emoji">${s.emoji}</span>
        <b>${escapeHtml(s.name)}</b>
        <span class="status ${statusClass(s.status)}">${escapeHtml(s.status)}</span>
        ${j === i ? '<span class="chosen-tag">Tu compañero</span>' : ""}
      </button>`).join("");
    renderIntroBuddy();
  }
  function renderIntroBuddy() {
    $("#intro-avatar").innerHTML = avatar();
    const hello = buddyLines().hello;
    $("#intro-hello").textContent = state.fromChile ? hello : hello + ` ¡Qué bueno que vengas desde ${state.place} a conocer Chile!`;
  }
  $("#buddy-name").addEventListener("input", () => {
    state.buddyName = $("#buddy-name").value.trim() || buddyInfo().nick;
    renderIntroBuddy();
  });

  // Fondo de toda la página y clima según el ecosistema
  function applyTheme(e) {
    const b = document.body, t = e.theme;
    b.style.setProperty("--page1", t.sky1);
    b.style.setProperty("--page2", t.sky2);
    b.style.setProperty("--page3", t.back);
    b.style.setProperty("--page4", t.front);
    b.className = "themed theme-" + state.ecoKey;
    const w = $("#weather");
    const n = { atacama: 26, valdiviano: 70, patagonia: 60, chiloe: 8 }[state.ecoKey] || 30;
    w.innerHTML = Array.from({ length: n }, () =>
      `<i style="left:${Math.random() * 100}%;animation-delay:${-Math.random() * 10}s;animation-duration:${(state.ecoKey === "chiloe" ? 18 : 3) + Math.random() * 4}s;top:${Math.random() * 100}%"></i>`).join("");
    $("#horizon").innerHTML = e.items.concat(e.items).map((it) => `<span>${it}</span>`).join("");
  }

  $("#intro-species").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-sp]");
    if (b) openSpecies(Number(b.dataset.sp), true);
  });
  $("#sd-choose").addEventListener("click", () => {
    chooseBuddy(Number($("#sd-choose").dataset.sp));
    $("#species-dialog").close();
  });
  $("#intro-go").addEventListener("click", startGame);

  function avatar() {
    return `<span>${buddySpecies().emoji}</span><b>${escapeHtml(state.buddyName)}</b>`;
  }

  // Mapa simplificado de Chile con un punto en la latitud del ecosistema
  function chileMap(lat, color) {
    const y = (l) => 12 + ((l - 17.5) / (56 - 17.5)) * 376;
    const coast = [[30, 17.5], [27, 23], [26, 28], [25, 33], [23, 38], [21, 41.5], [16, 44], [14, 48], [17, 52], [24, 55.5], [34, 54], [36, 50], [37, 45], [36, 40], [37, 35], [38, 30], [40, 24], [40, 17.5]];
    const pts = coast.map(([x, l]) => `${x},${y(l).toFixed(1)}`).join(" ");
    const cities = [["Arica", 18.5], ["Santiago", 33.4], ["Puerto Montt", 41.5], ["Punta Arenas", 53.2]];
    return `<svg viewBox="0 0 120 400" role="img">
      <polygon points="${pts}" fill="#dfe8dc" stroke="#9db59a" stroke-width="1.2"/>
      ${cities.map(([n, l]) => `<circle cx="44" cy="${y(l)}" r="1.6" fill="#7b8f7d"/><text x="48" y="${y(l) + 3}" font-size="8" fill="#5b7464">${n}</text>`).join("")}
      <circle cx="30" cy="${y(lat)}" r="9" fill="${color}" opacity=".25"><animate attributeName="r" values="7;12;7" dur="2s" repeatCount="indefinite"/></circle>
      <circle cx="30" cy="${y(lat)}" r="5" fill="${color}" stroke="#fff" stroke-width="1.5"/>
    </svg>`;
  }

  // ---------- Ficha de especie ----------
  function statusClass(status) {
    const s = status.toLowerCase();
    if (s.includes("peligro")) return "st-en";
    if (s.includes("vulnerable")) return "st-vu";
    if (s.includes("casi")) return "st-nt";
    return "st-lc";
  }
  function openSpecies(i, canChoose = false, obj = null) {
    const s = obj || eco().species[i];
    const chooser = $("#sd-choose");
    chooser.dataset.sp = i;
    chooser.classList.toggle("hidden", !canChoose || !window.BUDDIES[s.name] || i === state.buddyIdx);
    $("#sd-emoji").textContent = s.emoji;
    // Foto real desde Wikipedia (si hay internet); mientras carga se ve el emoji
    const img = $("#sd-img");
    img.hidden = true; $("#sd-credit").hidden = true; $("#sd-emoji").hidden = false;
    $("#sd-photo").style.removeProperty("--bg");
    img.onload = () => {
      img.hidden = false; $("#sd-emoji").hidden = true; $("#sd-credit").hidden = false;
      $("#sd-photo").style.setProperty("--bg", `url("${img.src}")`);
    };
    img.removeAttribute("src");
    img.alt = `Foto de ${s.name}`;
    Photos.get(s.sci).then((p) => {
      if ($("#sd-name").textContent !== s.name || !p.img) return;
      $("#sd-wiki").href = p.url;
      const list = p.list || [p.img];
      let k = 0;
      img.onerror = () => { if (++k < list.length) img.src = list[k]; };
      img.src = list[0];
    }).catch(() => {});
    $("#sd-name").textContent = s.name;
    $("#sd-sci").textContent = s.sci;
    $("#sd-status").textContent = "Estado: " + s.status;
    $("#sd-status").className = "status " + statusClass(s.status);
    $("#sd-fact").textContent = s.fact;
    $("#sd-threat").textContent = s.threat;
    $("#sd-help").textContent = s.help;
    $("#species-dialog").showModal();
  }
  $("#species-dialog").addEventListener("click", (ev) => {
    if (ev.target === ev.currentTarget) ev.currentTarget.close(); // clic fuera = cerrar
  });

  // ---------- Partida ----------
  function startGame() {
    const e = eco();
    state.bars = { n: 50, c: 50, e: 50 };
    state.deck = shuffle(e.dilemmas).slice(0, CFG.turns);
    state.turn = 0;
    state.history = [];
    state.lost = null;
    state.newMedals = [];
    state.minigames = 0;
    state.needs = { food: 70, fun: 70, health: 70 };
    state.picked = 0;
    state.questions = 0;
    state.talkedTurn = -1;
    Sound.ensure();
    Sound.ambient(state.ecoKey);
    const played = new Set(JSON.parse(localStorage.getItem("gdc-played") || "[]"));
    played.add(state.ecoKey);
    localStorage.setItem("gdc-played", JSON.stringify([...played]));
    if (played.size >= 4) award("explorador");

    paintScene(e);
    $("#eco-label").textContent = `${e.emoji} ${e.name} · ${e.place}`;
    show("#screen-game");
    renderBars();
    renderDilemma();
  }

  function narratePremise() {
    const d = state.deck[state.turn];
    const intro = d.isFollow ? "Años después... " : `Año ${year()}. `;
    setTimeout(() => Sound.speak(`${intro}${d.title}. ${d.text}`, "narrator"), 600);
  }
  $("#listen-btn").addEventListener("click", narratePremise);

  function renderDilemma() {
    const d = state.deck[state.turn];
    $("#year-label").textContent = `Año ${year()}`;
    $("#turn-label").textContent = `Decisión ${state.turn + 1} de ${state.deck.length}`;
    const [seasonName, seasonCls] = SEASONS[state.turn % 4];
    $("#season-label").textContent = seasonName;
    SEASONS.forEach(([, c]) => $("#scene").classList.remove(c));
    $("#scene").classList.add(seasonCls);
    $("#dilemma-eyebrow").textContent = d.isFollow ? `⏳ Consecuencia de tu decisión en «${d.fromTitle}»` : "Dilema";
    $("#dilemma-card").classList.toggle("follow", !!d.isFollow);
    $("#dilemma-title").textContent = d.title;
    $("#dilemma-text").textContent = d.text;
    state.options = shuffle(d.options); // el orden cambia para que no haya "respuesta del medio"
    renderAsk();
    narratePremise();

    // El escenario se arma para este dilema
    Stage.setup(d.setup);
    state.careLeft = 2;
    renderBuddyPanel();
    if (Math.random() < 0.5) Stage.litter(1 + Math.floor(Math.random() * 2), pickLitter);
    $("#options").innerHTML = state.options.map((o, i) =>
      `<button class="btn option" data-i="${i}">${escapeHtml(o.label)}</button>`).join("");
    showCard("#dilemma-card");
    renderAlbumCount();
    startCritters();
  }

  $("#options").addEventListener("click", async (ev) => {
    const btn = ev.target.closest(".option");
    if (!btn) return;
    const d = state.deck[state.turn];
    const opt = state.options[Number(btn.dataset.i)];
    document.querySelectorAll(".option").forEach((b) => (b.disabled = true));
    btn.classList.add("chosen");

    // Aplicar efectos a las barras
    const before = { ...state.bars };
    for (const k of KEYS) state.bars[k] = clamp(state.bars[k] + (opt.fx[k] || 0));
    state.history.push({ dilemma: d.title, choice: opt.label });
    Sound.play(opt.fx.n >= 5 ? "good" : opt.fx.n <= -5 ? "bad" : "click");
    if (d.isFollow && opt.fx.n >= 8) award("redencion");
    // ¿Esta decisión volverá en el futuro?
    const cons = window.CONSEQUENCES[d.title + "|" + opt.label];
    if (cons) {
      const slot = state.turn + 2 < state.deck.length ? state.turn + 2 : state.turn + 1 < state.deck.length ? state.turn + 1 : -1;
      if (slot > 0) state.deck[slot] = { ...cons, isFollow: true, fromTitle: d.title };
    }

    // Mostrar la consecuencia (la IA narra; si falla, texto de respaldo)
    showCard("#outcome-card");
    $("#outcome-year").textContent = `${CFG.yearsPerTurn} años después · ${year() + CFG.yearsPerTurn}`;
    $("#outcome-text").innerHTML = '<span class="typing">La naturaleza está respondiendo<span>.</span><span>.</span><span>.</span></span>';
    ["#deltas", "#companion-react", "#neighbor-text"].forEach((s) => ($(s).innerHTML = ""));
    $("#event-text").classList.add("hidden");
    $("#next-btn").disabled = true;

    Stage.clearLitter();
    stopCritters();
    openCinema(year() + CFG.yearsPerTurn);
    const played = Stage.play(opt.beats); // la decisión se ve en el escenario, en grande
    const narration = await getNarration(d, opt);
    typeText($("#outcome-text"), narration);
    typeText($("#cine-text"), narration, "cine");
    Sound.speak(narration, "narrator");

    // 35% de probabilidad de un evento inesperado (no en la última decisión)
    if (state.turn + 1 < state.deck.length && Math.random() < 0.35) {
      const evt = pick(window.EVENTS);
      for (const k of KEYS) state.bars[k] = clamp(state.bars[k] + (evt.fx[k] || 0));
      $("#event-text").textContent = evt.text;
      $("#event-text").classList.remove("hidden");
      $("#cine-event").textContent = evt.text;
      $("#cine-event").classList.remove("hidden");
      Stage.play("wait " + evt.beats);
    }
    played.then(() => setTimeout(() => $("#cine-next").classList.add("ready"), 400));

    // El compañero reacciona según lo que pasó con la naturaleza
    const mood = opt.fx.n >= 5 ? "happy" : opt.fx.n <= -5 ? "sad" : "neutral";
    $("#companion-react").innerHTML = `<span class="mini-avatar ${mood}">${buddySpecies().emoji}</span><span>${escapeHtml(pick(buddyLines()[mood]))}</span>`;
    // El ánimo del compañero baja con los años y con las decisiones que dañan su hogar
    const N = state.needs;
    N.food = clamp(N.food - 12);
    N.fun = clamp(N.fun - 8 + (opt.fx.n <= -10 ? -8 : opt.fx.n >= 8 ? 6 : 0));
    N.health = clamp(N.health - (opt.fx.n <= -10 ? 10 : 3));
    Stage.buddyEmote(mood === "happy" ? "💚" : mood === "sad" ? "💧" : "💭", mood === "neutral" ? 1 : 3);
    renderBuddyPanel();

    // Un vecino comenta la barra de comunidad o economía que más cambió
    const k = Math.abs(opt.fx.c) >= Math.abs(opt.fx.e) ? "c" : "e";
    if (opt.fx[k]) $("#neighbor-text").textContent = pick(window.NEIGHBORS[k][opt.fx[k] > 0 ? "up" : "down"]);

    renderDeltas(before, state.bars);
    renderBars();
    updateScene();

    const zero = KEYS.find((key) => state.bars[key] <= 0);
    if (zero) state.lost = zero;
    $("#next-btn").textContent = (zero || state.turn + 1 >= state.deck.length) ? "Ver resultado" : "Continuar";
    $("#next-btn").disabled = false;
  });

  $("#next-btn").addEventListener("click", () => {
    state.turn++;
    if (state.lost || state.turn >= state.deck.length) endGame();
    else if (MINIGAME_AFTER.includes(state.turn)) showCard("#mg-choose");
    else renderDilemma();
  });

  // Pide la narración a la API (Lambda + Bedrock). Si no hay API o falla, usa el texto de respaldo.
  async function getNarration(d, opt) {
    if (!CFG.apiUrl) {
      await sleep(700); // pequeña pausa dramática
      return opt.outcome;
    }
    const e = eco();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CFG.apiTimeoutMs);
    try {
      const res = await fetch(CFG.apiUrl.replace(/\/$/, "") + "/narrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          ecosystem: e.name, place: e.place,
          species: e.species.map((s) => s.name),
          companion: `${state.buddyName} (${buddySpecies().name})`,
          dilemma: d.title, context: d.text, choice: opt.label,
          fallback: opt.outcome, bars: state.bars,
          years: CFG.yearsPerTurn, year: year() + CFG.yearsPerTurn,
          history: state.history.slice(0, -1)
        })
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      return (data.narration || "").trim() || opt.outcome;
    } catch (err) {
      console.warn("Narración IA no disponible, usando respaldo:", err.message);
      return opt.outcome;
    } finally {
      clearTimeout(timer);
    }
  }

  const typeTimers = {};
  function typeText(el, text, key = "main") {
    el.textContent = "";
    let i = 0;
    clearInterval(typeTimers[key]);
    typeTimers[key] = setInterval(() => {
      i += 2;
      el.textContent = text.slice(0, i);
      if (i >= text.length) clearInterval(typeTimers[key]);
    }, key === "cine" ? 28 : 16);
  }

  // ---------- Cinemática: la escena se agranda mientras pasa la historia ----------
  function openCinema(y) {
    $("#cine-year").textContent = `${CFG.yearsPerTurn} años después · ${y}`;
    $("#cine-text").innerHTML = '<span class="typing">La naturaleza está respondiendo<span>.</span><span>.</span><span>.</span></span>';
    $("#cine-event").classList.add("hidden");
    $("#cine-next").classList.remove("ready");
    $("#cine-frame").appendChild($("#scene"));
    $("#cinema").classList.remove("hidden");
    document.body.classList.add("no-scroll");
    // por si la animación es muy larga, se puede saltar a los 4 segundos
    setTimeout(() => $("#cine-next").classList.add("ready"), 4000);
  }
  function closeCinema() {
    Sound.stopVoice();
    $(".game-left").prepend($("#scene"));
    $("#cinema").classList.add("hidden");
    document.body.classList.remove("no-scroll");
    clearInterval(typeTimers.cine);
  }
  $("#cine-next").addEventListener("click", closeCinema);

  function renderBars() {
    document.querySelectorAll(".bar").forEach((bar) => {
      const v = state.bars[bar.dataset.key];
      bar.querySelector(".fill").style.width = v + "%";
      bar.querySelector(".bar-val").textContent = v;
      bar.classList.toggle("danger", v <= 20);
    });
  }

  function renderDeltas(before, after) {
    $("#deltas").innerHTML = KEYS.map((k) => {
      const d = after[k] - before[k];
      const cls = d > 0 ? "up" : d < 0 ? "down" : "same";
      return `<span class="delta ${cls}">${BAR_NAMES[k]} ${d > 0 ? "+" : ""}${d}</span>`;
    }).join("");
  }

  // ---------- Escena visual ----------
  function paintScene(e) {
    const s = $("#scene");
    const t = e.theme;
    s.style.setProperty("--sky1", t.sky1);
    s.style.setProperty("--sky2", t.sky2);
    s.style.setProperty("--back", t.back);
    s.style.setProperty("--front", t.front);
    s.style.setProperty("--sun", t.sun);
    Stage.init(s, e);
    Stage.buddy(buddySpecies().emoji, state.buddyName, () => care("pet"));
    $("#species-row").innerHTML = e.species.map((sp, i) =>
      `<button class="sp" data-sp="${i}" title="Ver ficha: ${escapeHtml(sp.name)}"><span class="sp-ico">${sp.emoji}</span><span class="sp-name">${escapeHtml(sp.name)}</span></button>`).join("");
    tagSceneAnimals();
    updateScene();
  }
  $("#species-row").addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-sp]");
    if (b) openSpecies(Number(b.dataset.sp));
  });

  // Los animales del paisaje se pueden tocar: abren la ficha de ESE animal
  function tagSceneAnimals() {
    const stage = $("#scene .stage");
    if (!stage || stage.dataset.watch) return;
    stage.dataset.watch = "1";
    const tag = () => {
      const list = eco().species;
      stage.querySelectorAll(".prop:not(.tagged)").forEach((p) => {
        p.classList.add("tagged");
        const i = list.findIndex((sp) => sp.emoji === p.textContent.trim());
        if (i >= 0) { p.classList.add("is-species"); p.dataset.sp = i; p.dataset.name = list[i].name; }
      });
    };
    new MutationObserver(tag).observe(stage, { childList: true });
    tag();
    stage.addEventListener("click", (ev) => {
      const p = ev.target.closest(".prop.is-species");
      if (p) { ev.stopPropagation(); openSpecies(Number(p.dataset.sp)); }
    });
  }

  // La escena pierde color y especies cuando baja la Naturaleza
  function updateScene() {
    const n = state.bars.n;
    $("#scene").style.setProperty("--life", (0.5 + n / 200).toFixed(2));
    // El compañero es el último en irse; las demás especies desaparecen antes
    const order = eco().species.map((_, i) => i).filter((i) => i !== state.buddyIdx);
    order.unshift(state.buddyIdx);
    document.querySelectorAll("#species-row .sp").forEach((el) => {
      const rank = order.indexOf(Number(el.dataset.sp));
      el.classList.toggle("gone", n < 10 + rank * 12);
    });
  }

  // ---------- Minijuegos ----------
  let mg = null; // estado del minijuego actual

  $("#mg-choose").addEventListener("click", (ev) => {
    const b = ev.target.closest(".mg-pick");
    if (!b) return;
    const key = b.dataset.mg;
    mg = { key, timers: [] };
    $("#mg-result").classList.add("hidden");
    const oldArea = $("#mg-area");
    const area = oldArea.cloneNode(false); // área nueva, sin eventos de minijuegos anteriores
    area.className = "";
    area.removeAttribute("style");
    oldArea.replaceWith(area);
    $("#mg-timer").textContent = "";
    showCard("#mg-play");
    ({ n: playRescue, c: playTrivia, e: playMemory })[key]();
  });

  function mgCountdown(seconds, onEnd) {
    let left = seconds;
    $("#mg-timer").textContent = `⏱ ${left}s`;
    const t = setInterval(() => {
      left--;
      $("#mg-timer").textContent = `⏱ ${left}s`;
      if (left <= 0) { clearInterval(t); onEnd(); }
    }, 1000);
    mg.timers.push(t);
  }

  function mgFinish(bonus, text) {
    if (mg.done) return;
    mg.done = true;
    mg.timers.forEach((t) => { clearInterval(t); clearTimeout(t); });
    bonus = Math.max(0, Math.min(12, Math.round(bonus)));
    const before = state.bars[mg.key];
    state.bars[mg.key] = clamp(before + bonus);
    state.minigames += bonus;
    renderBars();
    updateScene();
    $("#mg-timer").textContent = "";
    $("#mg-result-text").innerHTML = `${escapeHtml(text)}<br><b class="bonus">${BAR_NAMES[mg.key]} +${state.bars[mg.key] - before}</b>`;
    $("#mg-result").classList.remove("hidden");
    if (bonus > 0) {
      const sp = pick(eco().species).emoji;
      Stage.play({
        n: `bloom:🌱@${20 + Math.random() * 50},${30 + Math.random() * 50} return:${sp} react:💚`,
        c: "talk react:❤️",
        e: `build:🛖@${15 + Math.random() * 70} crowd:🧳 react:💰`
      }[mg.key]);
    }
  }
  $("#mg-done").addEventListener("click", renderDilemma);

  // 🌱 Rescate: tocar amenazas, no tocar especies nativas
  function playRescue() {
    const e = eco();
    $("#mg-title").textContent = "🌱 Rescate";
    $("#mg-help").textContent = `Toca las amenazas (${e.bad.join(" ")}) antes de que desaparezcan. ¡No toques a las especies nativas!`;
    const area = $("#mg-area");
    area.className = "rescue-area";
    area.style.setProperty("--sky1", e.theme.sky2);
    area.style.setProperty("--front", e.theme.front);
    let hits = 0, misses = 0;
    const spawn = () => {
      const isBad = Math.random() < 0.7;
      const el = document.createElement("button");
      el.className = "target";
      el.textContent = isBad ? pick(e.bad) : pick(e.species).emoji;
      el.style.left = 5 + Math.random() * 82 + "%";
      el.style.top = 8 + Math.random() * 72 + "%";
      el.addEventListener("click", () => {
        if (el.dataset.used) return;
        el.dataset.used = 1;
        if (isBad) { hits++; el.classList.add("pop"); } else { misses++; el.classList.add("oops"); }
        setTimeout(() => el.remove(), 300);
      });
      area.appendChild(el);
      setTimeout(() => el.remove(), 1400);
    };
    mg.timers.push(setInterval(spawn, 600));
    mgCountdown(15, () => {
      area.innerHTML = "";
      if (!hits) return mgFinish(0, "No alcanzaste a retirar amenazas esta vez. ¡La próxima será!");
      mgFinish(hits - misses * 2, `Retiraste ${hits} amenaza${hits === 1 ? "" : "s"}` + (misses ? ` y asustaste a ${misses} especie${misses === 1 ? "" : "s"} nativa${misses === 1 ? "" : "s"}.` : " sin molestar a ninguna especie. ¡Impecable!"));
    });
  }

  // 👥 Trivia: 3 preguntas, +4 por respuesta correcta
  function playTrivia() {
    const qs = shuffle(eco().trivia).slice(0, 3);
    $("#mg-title").textContent = "👥 Trivia del territorio";
    $("#mg-help").textContent = "Una comunidad informada toma mejores decisiones. Cada acierto suma +4.";
    let i = 0, correct = 0;
    const area = $("#mg-area");
    const render = () => {
      const q = qs[i];
      const answers = shuffle(q.a.map((text, idx) => ({ text, ok: idx === q.ok })));
      area.innerHTML = `<p class="quiz-count">Pregunta ${i + 1} de ${qs.length}</p>
        <p class="quiz-q">${escapeHtml(q.q)}</p>
        <div class="options">${answers.map((a, j) => `<button class="btn option" data-ok="${a.ok}" data-j="${j}">${escapeHtml(a.text)}</button>`).join("")}</div>`;
      area.querySelectorAll(".option").forEach((b) => b.addEventListener("click", async () => {
        area.querySelectorAll(".option").forEach((x) => {
          x.disabled = true;
          if (x.dataset.ok === "true") x.classList.add("right");
        });
        if (b.dataset.ok === "true") correct++; else b.classList.add("wrong");
        await sleep(1300);
        i++;
        if (i < qs.length) render();
        else {
          area.innerHTML = "";
          if (correct === qs.length) award("sabio");
          mgFinish(correct * 4, `Acertaste ${correct} de ${qs.length} preguntas.`);
        }
      }));
    };
    render();
  }

  // 💰 Feria local: memoria de productos típicos, +2 por par
  function playMemory() {
    const e = eco();
    $("#mg-title").textContent = "💰 Feria local";
    $("#mg-help").textContent = `Encuentra los pares de productos de la zona: ${e.feriaNames}.`;
    const area = $("#mg-area");
    area.className = "memory-grid";
    const cards = shuffle([...e.feria, ...e.feria]);
    area.innerHTML = cards.map((c, i) => `<button class="mem" data-i="${i}" data-v="${c}"><span>${c}</span></button>`).join("");
    let open = [], pairs = 0, lock = false;
    area.addEventListener("click", (ev) => {
      const b = ev.target.closest(".mem");
      if (!b || lock || b.classList.contains("flip") || mg.done) return;
      b.classList.add("flip");
      open.push(b);
      if (open.length < 2) return;
      const [a, c] = open;
      open = [];
      if (a.dataset.v === c.dataset.v) {
        a.classList.add("match"); c.classList.add("match");
        pairs++;
        if (pairs === e.feria.length) mgFinish(12, "¡Encontraste todos los productos! La feria fue un éxito.");
      } else {
        lock = true;
        setTimeout(() => { a.classList.remove("flip"); c.classList.remove("flip"); lock = false; }, 700);
      }
    });
    mgCountdown(40, () => mgFinish(pairs * 2, `Encontraste ${pairs} de ${e.feria.length} pares.`));
  }

  // ---------- Cuidar al compañero ----------
  const mood = () => Math.round((state.needs.food + state.needs.fun + state.needs.health) / 3);
  function friendBonus() { return mood() >= 70 ? 20 : mood() >= 50 ? 10 : 0; }

  function renderAsk() {
    const L = buddyLines();
    let line = pick(L.ask), cls = "";
    // Si el compañero está contento, da una pista sobre la opción más peligrosa para la naturaleza
    if (mood() >= 60) {
      const worst = [...state.options].sort((a, b) => a.fx.n - b.fx.n)[0];
      if (worst.fx.n <= -10) { line = `💡 ${state.buddyName} susurra: «"${worst.label}"... eso me da mucho miedo.»`; cls = "hint"; }
    } else if (mood() < 30) {
      line = `${state.buddyName} está triste y no quiere hablar. Cuídalo un poco.`; cls = "sad-line";
    }
    $("#companion-ask").className = "companion-line " + cls;
    $("#companion-ask").innerHTML = `<span class="mini-avatar">${buddySpecies().emoji}</span><span>${escapeHtml(line)}</span>`;
  }

  function renderBuddyPanel() {
    $("#game-avatar").innerHTML = avatar();
    $("#buddy-title").textContent = `${state.buddyName}, tu compañero`;
    const NAMES = { food: "🍽️", fun: "😊", health: "🩺" };
    $("#buddy-needs").innerHTML = Object.entries(NAMES).map(([k, ic]) =>
      `<div class="need-mini ${state.needs[k] < 30 ? "low" : ""}" title="${k}"><span>${ic}</span><div class="track"><div class="fill need-${k}" style="width:${state.needs[k]}%"></div></div><b>${state.needs[k]}</b></div>`).join("");
    $("#food-emoji").textContent = buddyInfo().food;
    const low = Object.entries(state.needs).sort((a, b) => a[1] - b[1])[0];
    $("#buddy-tip").textContent = mood() >= 60
      ? "Está feliz: te dará pistas en los dilemas."
      : low[1] < 30 ? { food: "¡Tiene hambre!", fun: "Está aburrido, juega con él.", health: "No se siente bien, cúralo." }[low[0]]
      : "Cuídalo para que te dé pistas.";
    $("#care-left").textContent = state.careLeft
      ? `Puedes cuidarlo ${state.careLeft} ${state.careLeft === 1 ? "vez" : "veces"} más este año. También puedes acariciarlo tocándolo en el paisaje.`
      : "Ya lo cuidaste este año. Vuelve en la próxima decisión.";
    document.querySelectorAll(".care-btn").forEach((b) => (b.disabled = !state.careLeft));
    Stage.buddyMood(mood());
  }

  function care(kind) {
    if (!$("#screen-game").classList.contains("active") || !$("#cinema").classList.contains("hidden")) return;
    if (kind === "pet") {
      // acariciar en el paisaje: rápido, una vez por año
      if (state.petted === state.turn) { Stage.buddyEmote("😊", 1); return; }
      state.petted = state.turn;
      state.needs.fun = clamp(state.needs.fun + 5);
      Stage.buddyEmote("❤️");
      Stage.float("+5 😊", 50, 55);
      renderBuddyPanel();
      $("#buddy-tip").textContent = `${state.buddyName} cierra los ojos, tranquilo.`;
      return;
    }
    if (!state.careLeft) return;
    stopCritters();
    Care.open(kind, {
      name: state.buddyName, emoji: buddySpecies().emoji, species: buddySpecies().name, needs: state.needs,
      onClose: (finished) => {
        if (finished) state.careLeft--;
        renderBuddyPanel();
        if (!$("#dilemma-card").classList.contains("hidden")) { renderAsk(); startCritters(); }
        Stage.buddyEmote(finished ? "💖" : "💭", finished ? 3 : 1);
      }
    });
  }
  document.querySelectorAll(".care-btn").forEach((b) => b.addEventListener("click", () => care(b.dataset.care)));

  function pickLitter() {
    state.bars.n = clamp(state.bars.n + 1);
    state.picked++;
    Sound.play("pop");
    if (state.picked >= 4) award("limpio");
    renderBars();
    updateScene();
  }

  // ---------- Álbum de fotos ----------
  const albumAll = (key) => [...window.ECOSYSTEMS[key].species, window.RARE[key]];
  function loadAlbum() { return JSON.parse(localStorage.getItem("gdc-album") || "{}"); }
  function renderAlbumCount() {
    const got = (loadAlbum()[state.ecoKey] || []).length;
    $("#album-count").textContent = `📸 ${got}/${albumAll(state.ecoKey).length}`;
  }
  let critterTimer;
  function startCritters() {
    stopCritters();
    critterTimer = setInterval(() => {
      if ($("#dilemma-card").classList.contains("hidden") || $("#care-dialog").open || Math.random() > 0.65) return;
      const rare = Math.random() < 0.15;
      const sp = rare ? window.RARE[state.ecoKey] : pick(eco().species.filter((_, i) => i !== state.buddyIdx));
      Stage.critter(sp, rare, () => snapPhoto(sp));
    }, 4500);
  }
  function stopCritters() { clearInterval(critterTimer); }
  function snapPhoto(sp) {
    const album = loadAlbum();
    const list = album[state.ecoKey] = album[state.ecoKey] || [];
    Sound.play("camera");
    if (sp === window.RARE[state.ecoKey]) award("lince");
    if (!list.includes(sp.name)) {
      list.push(sp.name);
      localStorage.setItem("gdc-album", JSON.stringify(album));
      state.bars.c = clamp(state.bars.c + 2);
      renderBars();
      Stage.float("¡Nueva foto! +2 👥", 50, 62);
      if (list.length >= albumAll(state.ecoKey).length) award("foto");
    }
    renderAlbumCount();
  }
  function openAlbum() {
    const album = loadAlbum();
    $("#album-grid").innerHTML = Object.entries(window.ECOSYSTEMS).map(([key, e]) => {
      const got = album[key] || [];
      const all = albumAll(key);
      return `<h4>${e.emoji} ${escapeHtml(e.name)} · ${got.length}/${all.length}</h4>
        <div class="album-row">${all.map((sp, i) => {
          const has = got.includes(sp.name);
          const rare = i === all.length - 1;
          return `<button class="photo ${has ? "has" : ""} ${rare ? "rare" : ""}" ${has ? `data-eco="${key}" data-i="${i}"` : "disabled"}>
            <span class="ph-img" ${has ? `data-sci="${escapeHtml(sp.sci)}"` : ""}>${sp.emoji}</span><small>${has ? escapeHtml(sp.name) : rare ? "✨ ¿?" : "¿?"}</small></button>`;
        }).join("")}</div>`;
    }).join("");
    const got = loadMedals();
    $("#medal-grid").innerHTML = MEDALS.map((m) => `
      <div class="medal ${got.includes(m.id) ? "has" : ""}" title="${escapeHtml(m.desc)}">
        <span>${m.icon}</span><b>${escapeHtml(m.name)}</b><small>${escapeHtml(m.desc)}</small></div>`).join("");
    $("#album-dialog").showModal();
    document.querySelectorAll("#album-grid .ph-img[data-sci]").forEach((el) => {
      Photos.get(el.dataset.sci).then((p) => {
        if (!p.thumb) return;
        el.innerHTML = `<img src="${p.thumb}" alt="" loading="lazy"><i>${el.textContent}</i>`;
        el.classList.add("real");
      }).catch(() => {});
    });
  }
  $("#album-grid").addEventListener("click", (ev) => {
    const b = ev.target.closest(".photo.has");
    if (!b) return;
    const sp = albumAll(b.dataset.eco)[Number(b.dataset.i)];
    $("#album-dialog").close();
    openSpecies(-1, false, sp);
  });
  document.querySelectorAll("[data-album]").forEach((b) => b.addEventListener("click", openAlbum));

  // ---------- Medallas ----------
  function loadMedals() { return JSON.parse(localStorage.getItem("gdc-medals") || "[]"); }
  function award(id) {
    const got = loadMedals();
    if (got.includes(id)) return;
    got.push(id);
    localStorage.setItem("gdc-medals", JSON.stringify(got));
    (state.newMedals = state.newMedals || []).push(id);
    const m = MEDALS.find((x) => x.id === id);
    Sound.play("medal");
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `<span>${m.icon}</span><div><small>¡Nueva medalla!</small><b>${escapeHtml(m.name)}</b></div>`;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3800);
  }

  // ---------- Sonido y voz ----------
  function renderToggles() {
    const P = Sound.prefs;
    $("#sfx-toggle").innerHTML = (!P.sfx ? "🔇" : P.amb + P.fx < 0.4 ? "🔈" : "🔊") + " <span>Sonido</span>";
    $("#snd-on").checked = P.sfx;
    $("#snd-voice").checked = P.voice;
    $("#snd-amb").value = P.amb;
    $("#snd-mus").value = P.mus;
    $("#snd-fx").value = P.fx;
    $("#snd-vv").value = P.vv;
  }
  $("#sfx-toggle").addEventListener("click", (e) => {
    e.stopPropagation();
    Sound.ensure();
    $("#sound-panel").classList.toggle("hidden");
  });
  $("#sound-panel").addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", () => $("#sound-panel").classList.add("hidden"));
  $("#snd-on").addEventListener("change", (e) => {
    Sound.ensure();
    Sound.setSfx(e.target.checked);
    if (e.target.checked && state.ecoKey) Sound.ambient(state.ecoKey);
    renderToggles();
  });
  $("#snd-voice").addEventListener("change", (e) => { Sound.setVoice(e.target.checked); renderToggles(); });
  [["#snd-mus", "mus"], ["#snd-amb", "amb"], ["#snd-fx", "fx"], ["#snd-vv", "vv"]].forEach(([sel, k]) =>
    $(sel).addEventListener("input", (e) => { Sound.setLevel(k, Number(e.target.value)); renderToggles(); }));
  $("#snd-fx").addEventListener("change", () => Sound.play("good")); // muestra cómo suena
  $("#snd-vv").addEventListener("change", () => Sound.speak("Así sonará la voz del narrador.", "narrator"));
  renderToggles();
  // El navegador solo deja sonar después del primer clic o tecla: ahí parte la música
  const firstGesture = () => {
    Sound.ensure();
    Sound.music(state.ecoKey || "start");
    if (state.ecoKey) Sound.ambient(state.ecoKey);
    document.removeEventListener("pointerdown", firstGesture);
    document.removeEventListener("keydown", firstGesture);
  };
  document.addEventListener("pointerdown", firstGesture);
  document.addEventListener("keydown", firstGesture);

  // ---------- Conversar ----------
  $("#talk-btn").addEventListener("click", () => {
    stopCritters();
    Chat.open({
      name: state.buddyName, species: buddySpecies(), eco: eco(), art: buddyInfo().art, mood,
      onTalk: () => {
        state.questions++;
        if (state.questions >= 5) award("curioso");
        if (state.talkedTurn !== state.turn) {
          state.talkedTurn = state.turn;
          state.needs.fun = clamp(state.needs.fun + 4);
          renderBuddyPanel();
        }
      }
    });
  });
  $("#chat-dialog").addEventListener("close", () => { if (!$("#dilemma-card").classList.contains("hidden")) startCritters(); });

  // ---------- Final ----------
  function score() {
    const { n, c, e } = state.bars;
    const base = n + c + e + 2 * Math.min(n, c, e);
    const survived = state.lost ? state.turn / state.deck.length : 1;
    return Math.round(base * survived) + friendBonus();
  }

  function endGame() {
    stopCritters();
    const e = eco();
    const pts = score();
    const names = { n: "la naturaleza", c: "la comunidad", e: "la economía" };
    let tier = window.TITLES[0];
    for (const t of window.TITLES) if (pts >= t.min) tier = t;
    if (state.lost) tier = window.TITLES[0];

    $("#end-eyebrow").textContent = state.lost
      ? `Tu guardia terminó en el año ${year()}`
      : `Completaste ${state.deck.length * CFG.yearsPerTurn} años de guardia`;
    $("#end-title").textContent = state.lost ? `Colapsó ${names[state.lost]}` : tier.title;
    $("#end-text").textContent = state.lost
      ? `Sin equilibrio, ${names[state.lost]} de ${e.name} no resistió. Cada parte del ecosistema depende de las otras.`
      : tier.text;
    $("#end-avatar").innerHTML = avatar();
    $("#end-scene").innerHTML = "";
    const snap = $("#scene").cloneNode(true);
    snap.removeAttribute("id");
    snap.querySelectorAll("button").forEach((b) => (b.disabled = true));
    $("#end-scene").appendChild(snap);
    $("#end-bye").textContent = state.lost
      ? `${state.buddyName}: «No te rindas, guardián. Aprendimos mucho. ¿Lo intentamos otra vez?»`
      : state.bars.n >= 60
        ? `${state.buddyName}: «¡Gracias por cuidar mi hogar! Nunca te voy a olvidar.»`
        : `${state.buddyName}: «Lo logramos, aunque la naturaleza quedó algo herida. La próxima vez, ¡más cuidado conmigo!»`;
    $("#end-score").textContent = pts;
    $("#end-friend").textContent = friendBonus()
      ? `Incluye +${friendBonus()} de bonus por la amistad con ${state.buddyName} ❤️`
      : `Cuida mejor a ${state.buddyName} para ganar un bonus de amistad.`;

    if (!state.lost) {
      const { n, c, e: ec } = state.bars;
      if (n >= 80) award("verde");
      if (n >= 60 && c >= 60 && ec >= 60) award("equilibrio");
      if (tier === window.TITLES[window.TITLES.length - 1]) award("gran");
    }
    if (mood() >= 80) award("amigo");
    const mine = loadMedals();
    $("#end-medals").innerHTML = `<p class="eyebrow">Tus medallas · ${mine.length}/${MEDALS.length}</p>` +
      MEDALS.map((m) => `<span class="medal-mini ${mine.includes(m.id) ? "has" : ""} ${state.newMedals.includes(m.id) ? "new" : ""}" title="${escapeHtml(m.name + ": " + m.desc)}">${m.icon}</span>`).join("");
    Sound.play(state.lost ? "bad" : "medal");
    drawCertificate(e, pts, state.lost ? "Aprendiz de guardián" : tier.title);
    saveScore(pts);
    const rec = $("#end-record");
    if (state.prevBest == null) rec.textContent = "🎉 ¡Tu primer puntaje en el ranking!";
    else if (pts > state.prevBest) rec.textContent = `🏆 ¡Nuevo récord personal! Antes tenías ${state.prevBest}.`;
    else rec.textContent = `Tu récord sigue siendo ${state.prevBest} puntos. En el ranking se guarda solo tu mejor partida.`;
    Sound.speak(`${$("#end-title").textContent}. ${$("#end-text").textContent}`, "narrator");
    // Viaje por Chile: la zona cambia de color según el resultado
    const oldPhase = Journey.phase(state.ecoKey);
    const justCompleted = Journey.record(state.ecoKey, { won: !state.lost, nature: state.bars.n, title: state.lost ? "" : tier.title, score: pts });
    Journey.renderEnd(state.ecoKey, oldPhase);
    Journey.render(state.ecoKey);
    if (justCompleted) {
      award("embajador");
      setTimeout(() => Journey.openGrand(state.player), 2500);
    }
    renderRanking("#ranking-end");
    renderRanking("#ranking-start");
    show("#screen-end");
  }

  function drawCertificate(e, pts, title) {
    const cv = $("#certificate");
    const g = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    const grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, e.theme.sky1);
    grad.addColorStop(1, e.theme.front);
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,255,255,0.92)";
    roundRect(g, 50, 50, W - 100, H - 100, 30);
    g.fill();
    g.strokeStyle = e.theme.back;
    g.lineWidth = 6;
    roundRect(g, 70, 70, W - 140, H - 140, 22);
    g.stroke();

    g.textAlign = "center";
    g.fillStyle = "#1d3b2a";
    g.font = "600 30px system-ui, sans-serif";
    g.fillText("CERTIFICADO DE GUARDIÁN", W / 2, 160);
    g.font = '90px "Noto Color Emoji", serif';
    g.fillText(`${e.emoji} ${buddySpecies().emoji}`, W / 2, 270);
    g.font = "700 64px Georgia, serif";
    g.fillText(state.player, W / 2, 370);
    g.font = "28px system-ui, sans-serif";
    g.fillStyle = "#3d5a48";
    g.fillText(`protegió ${e.name} durante ${state.turn * CFG.yearsPerTurn} años junto a ${state.buddyName}`, W / 2, 425);
    g.font = "600 40px system-ui, sans-serif";
    g.fillStyle = "#1d3b2a";
    g.fillText(title, W / 2, 500);
    g.font = "26px system-ui, sans-serif";
    g.fillStyle = "#3d5a48";
    const { n, c, e: eco$ } = state.bars;
    g.fillText(`🌱 ${n}   ·   👥 ${c}   ·   💰 ${eco$}`, W / 2, 560);
    g.font = "700 54px system-ui, sans-serif";
    g.fillStyle = "#1d3b2a";
    g.fillText(`Huella: ${pts}`, W / 2, 640);
    g.font = "22px system-ui, sans-serif";
    g.fillStyle = "#5b7464";
    const where = state.fromChile ? `Región de ${state.place}` : `Desde ${state.place}`;
    g.fillText(`${where} · ${new Date().toLocaleDateString("es-CL")} · Guardianes de Chile`, W / 2, 700);
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  $("#download-btn").addEventListener("click", () => {
    const a = document.createElement("a");
    a.download = `certificado-guardian-${state.player.replace(/\s+/g, "-")}.png`;
    a.href = $("#certificate").toDataURL("image/png");
    a.click();
  });

  $("#share-btn").addEventListener("click", async () => {
    const text = `Fui guardián de ${eco().name} en Guardianes de Chile y logré una huella de ${score()} 🌿 ¿Puedes superarme?`;
    try {
      const blob = await new Promise((r) => $("#certificate").toBlob(r, "image/png"));
      const file = new File([blob], "certificado.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ text, files: [file], title: "Guardianes de Chile" });
        return;
      }
      if (navigator.share) { await navigator.share({ text, url: location.href, title: "Guardianes de Chile" }); return; }
    } catch (_) { /* el usuario canceló */ }
    await navigator.clipboard?.writeText(`${text} ${location.href}`);
    $("#share-btn").textContent = "¡Texto copiado!";
    setTimeout(() => ($("#share-btn").textContent = "Compartir"), 2000);
  });

  $("#restart-btn").addEventListener("click", () => { Sound.stopAmbient(); Sound.stopVoice(); show("#screen-start"); });

  // ---------- Ranking (en línea con DynamoDB; respaldo local) ----------
  // Cada jugador aparece una sola vez, con su mejor puntaje.
  // Si hay API, el ranking se comparte entre todos los jugadores (Lambda + DynamoDB).
  // Si no hay internet o falla, se muestra el ranking guardado en este navegador.
  let onlineRanking = null;
  const playerKey = (s) => (s.player || "").trim().toLowerCase();
  function bestPerPlayer(list) {
    const best = {};
    for (const s of list) {
      const k = playerKey(s);
      if (!best[k] || s.score > best[k].score) best[k] = s;
    }
    return Object.values(best);
  }
  function loadScores() {
    return bestPerPlayer(JSON.parse(localStorage.getItem("gdc-scores") || "[]")
      .map((s) => ({ ...s, place: s.place || s.region, fromChile: s.fromChile !== false })));
  }
  async function rankingApi(path, body) {
    if (!CFG.apiUrl) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch(CFG.apiUrl.replace(/\/$/, "") + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify(body || {})
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      return Array.isArray(data.places) && Array.isArray(data.top) ? data : null;
    } catch (err) {
      console.warn("Ranking en línea no disponible, usando el local:", err.message);
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  function refreshRankings() {
    renderRanking("#ranking-end");
    renderRanking("#ranking-start");
  }
  async function loadOnlineRanking() {
    const data = await rankingApi("/ranking");
    if (data) { onlineRanking = data; refreshRankings(); }
  }
  function saveScore(pts) {
    const scores = loadScores();
    const prev = scores.find((s) => playerKey(s) === playerKey({ player: state.player }));
    state.prevBest = prev ? prev.score : null;
    const entry = { player: state.player, place: state.place, fromChile: state.fromChile, eco: state.ecoKey, score: pts };
    rankingApi("/score", entry).then((data) => { if (data) { onlineRanking = data; refreshRankings(); } });
    if (prev && prev.score >= pts) return; // no superó su récord: se queda el anterior
    const others = scores.filter((s) => s !== prev);
    others.push({ ...entry, at: Date.now() });
    localStorage.setItem("gdc-scores", JSON.stringify(others.slice(-200)));
  }
  function localRanking() {
    const scores = loadScores();
    const byPlace = {};
    for (const s of scores) {
      const key = (s.fromChile ? "cl:" : "xx:") + s.place;
      byPlace[key] = byPlace[key] || { place: s.place, fromChile: s.fromChile, total: 0 };
      byPlace[key].total += s.score;
    }
    return {
      places: Object.values(byPlace).sort((a, b) => b.total - a.total).slice(0, 6),
      top: [...scores].sort((a, b) => b.score - a.score).slice(0, 6)
    };
  }
  function renderRanking(sel) {
    const el = $(sel);
    if (!el) return;
    const online = !!onlineRanking;
    const data = onlineRanking || localRanking();
    const source = online
      ? `<p class="muted">🌐 Ranking en línea de todos los guardianes${onlineRanking.totalPlayers ? ` · ${onlineRanking.totalPlayers} jugadores` : ""}</p>`
      : (CFG.apiUrl ? '<p class="muted">📱 Ranking de este dispositivo (sin conexión al ranking en línea)</p>' : "");
    if (!data.top.length) {
      el.innerHTML = source + '<p class="muted">Aún no hay partidas. ¡Sé el primer guardián de tu región o país!</p>';
      return;
    }
    const places = data.places.slice(0, 6);
    const top = data.top.slice(0, 6);
    const max = Math.max(1, places[0] ? places[0].total : 1);
    el.innerHTML = source + `
      <div class="rank-cols">
        <div>
          <h4>Regiones y países</h4>
          <ol class="rank">${places.map((p) => `
            <li><span>${escapeHtml(placeLabel(p))}</span><span class="rank-bar"><i style="width:${(p.total / max) * 100}%"></i></span><b>${p.total}</b></li>`).join("")}
          </ol>
        </div>
        <div>
          <h4>Mejores guardianes</h4>
          <ol class="rank">${top.map((s) => `
            <li><span>${window.ECOSYSTEMS[s.eco]?.emoji || ""} ${escapeHtml(s.player)}</span><small>${escapeHtml(s.place)}</small><b>${s.score}</b></li>`).join("")}
          </ol>
        </div>
      </div>`;
  }

  initStart();
  loadOnlineRanking();
})();
