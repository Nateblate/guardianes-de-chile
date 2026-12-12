// Sonido del juego: ambiente por ecosistema, efectos y voces.
// Todo se genera con el navegador (Web Audio), así no hay que descargar archivos de audio.
// Las voces usan Amazon Polly (cuando la API esté conectada) o la voz del navegador como respaldo.
window.Sound = (() => {
  let ctx, master, ambBus, sfxBus, musBus, ambientNodes = [], birdTimer, musicTimer;
  // sfx: sonido activado; amb/fx/vv: volumen de ambiente, efectos y voz (0 a 1)
  const prefs = Object.assign({ sfx: true, voice: true, amb: 0.5, fx: 0.7, vv: 0.9, mus: 0.4 }, JSON.parse(localStorage.getItem("gdc-sound") || "{}"));
  const save = () => localStorage.setItem("gdc-sound", JSON.stringify(prefs));

  function ensure() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = prefs.sfx ? 1 : 0;
      master.connect(ctx.destination);
      ambBus = ctx.createGain(); ambBus.gain.value = prefs.amb; ambBus.connect(master);
      sfxBus = ctx.createGain(); sfxBus.gain.value = prefs.fx; sfxBus.connect(master);
      musBus = ctx.createGain(); musBus.gain.value = prefs.mus; musBus.connect(master);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // color: "brown" (suave y grave, como olas) o "white" (siseo agudo, como viento o lluvia)
  function noiseBuffer(seconds = 2, color = "brown") {
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (color === "white") { d[i] = w * 0.5; continue; }
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    }
    return buf;
  }

  function loopNoise(color, filterType, freq, q, vol) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(4, color);
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = filterType; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(ambBus);
    src.start();
    ambientNodes.push(src);
    return { src, f, g };
  }
  function lfo(rate, depth, target) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = rate; g.gain.value = depth;
    o.connect(g).connect(target);
    o.start();
    ambientNodes.push(o);
  }

  // ---------- Ambiente ----------
  function ambient(ecoKey) {
    ensure();
    stopAmbient();
    if (ecoKey === "atacama" || ecoKey === "patagonia") {
      // Viento: siseo agudo cuyo tono sube y baja (silbido de ráfagas)
      const strong = ecoKey === "patagonia";
      const w = loopNoise("white", "bandpass", strong ? 700 : 900, strong ? 4 : 6, strong ? 0.22 : 0.14);
      lfo(0.13, strong ? 450 : 350, w.f.frequency);
      lfo(0.07, strong ? 0.12 : 0.08, w.g.gain);
      const w2 = loopNoise("white", "bandpass", 1800, 10, 0.05); // silbido fino
      lfo(0.21, 600, w2.f.frequency);
      // de vez en cuando una ráfaga fuerte
      ambientTimer = setInterval(() => {
        const t = ctx.currentTime;
        w.g.gain.cancelScheduledValues(t);
        w.g.gain.setTargetAtTime(strong ? 0.4 : 0.26, t, 0.6);
        w.g.gain.setTargetAtTime(strong ? 0.22 : 0.14, t + 2, 1.2);
      }, strong ? 7000 : 11000);
    } else if (ecoKey === "valdiviano") {
      // Lluvia: siseo agudo constante + gotas que caen al azar
      loopNoise("white", "highpass", 3500, 0.5, 0.07);
      loopNoise("brown", "lowpass", 400, 0.5, 0.06); // rumor de fondo
      ambientTimer = setInterval(() => {
        for (let i = 0; i < 4; i++) drop(Math.random() * 0.25);
      }, 220);
      birdTimer = setInterval(() => Math.random() < 0.4 && bird(), 4000);
    } else {
      // Olas: ruido grave que crece y se retira lentamente
      const o = loopNoise("brown", "lowpass", 650, 0.4, 0.26);
      lfo(0.11, 0.22, o.g.gain);
      lfo(0.11, 250, o.f.frequency);
      birdTimer = setInterval(() => Math.random() < 0.35 && gull(), 5000);
    }
  }
  let ambientTimer;

  // ---------- Música ----------
  // Melodía tranquila que se compone sola con una escala pentatónica (siempre suena armónica).
  const SCALES = {
    atacama: [220, 247, 277, 330, 370, 440, 494],      // tono andino, más abierto
    valdiviano: [196, 220, 262, 294, 330, 392, 440],
    patagonia: [174, 196, 233, 262, 294, 349, 392],    // más grave y amplio
    chiloe: [262, 294, 330, 392, 440, 523, 587],
    start: [262, 294, 330, 392, 440, 523, 587]
  };
  let musicKey = null;
  function note(freq, when, dur, vol, type = "triangle") {
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(musBus);
    o.start(t);
    o.stop(t + dur + 0.1);
  }
  function music(key = "start") {
    ensure();
    if (musicKey === key) return;
    stopMusic();
    musicKey = key;
    const sc = SCALES[key] || SCALES.start;
    let step = 0, last = 3;
    const bar = () => {
      if (!prefs.sfx) return;
      // acorde suave de fondo cada 4 compases
      if (step % 4 === 0) [0, 2, 4].forEach((k) => note(sc[k] / 2, 0, 3.6, 0.035, "sine"));
      // 3 o 4 notas de melodía que se mueven poco a poco
      const n = 3 + (Math.random() < 0.5 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        if (Math.random() < 0.2) continue; // silencios para que respire
        last = Math.max(0, Math.min(sc.length - 1, last + [-2, -1, 1, 1, 2][Math.floor(Math.random() * 5)]));
        note(sc[last], i * 0.45, 0.9, 0.05);
      }
      step++;
    };
    bar();
    musicTimer = setInterval(bar, 1800);
  }
  function stopMusic() { clearInterval(musicTimer); musicKey = null; }
  function stopAmbient() {
    ambientNodes.forEach((n) => { try { n.stop(); } catch (_) {} });
    ambientNodes = [];
    clearInterval(birdTimer);
    clearInterval(ambientTimer);
  }
  function drop(when) {
    if (!ctx || !prefs.sfx) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(2500 + Math.random() * 2500, t);
    o.frequency.exponentialRampToValueAtTime(800, t + 0.03);
    g.gain.setValueAtTime(0.025 * Math.random(), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    o.connect(g).connect(ambBus);
    o.start(t); o.stop(t + 0.05);
  }
  function gull() {
    [0, 0.3].forEach((w) => tone(1400, 0.25, "sawtooth", 0.025, w, 900, ambBus));
  }

  // ---------- Efectos ----------
  function tone(freq, dur, type = "sine", vol = 0.25, when = 0, slideTo, bus = sfxBus) {
    if (!ctx || !prefs.sfx) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function burst(dur = 0.12, freq = 800, vol = 0.4, when = 0) {
    if (!ctx || !prefs.sfx) return;
    const t = ctx.currentTime + when;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuffer(0.3);
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(sfxBus);
    s.start(t);
    s.stop(t + dur + 0.05);
  }
  function bird() {
    const base = 2200 + Math.random() * 1200;
    for (let i = 0; i < 3; i++) tone(base, 0.09, "sine", 0.06, i * 0.13, base * 1.3, ambBus);
  }
  const fx = {
    click: () => tone(660, 0.06, "triangle", 0.12),
    good: () => [523, 659, 784].forEach((f, i) => tone(f, 0.25, "sine", 0.18, i * 0.09)),
    bad: () => [392, 330, 262].forEach((f, i) => tone(f, 0.3, "triangle", 0.16, i * 0.12)),
    build: () => [0, 0.18, 0.36].forEach((w) => burst(0.09, 300, 0.5, w)),
    pop: () => tone(880, 0.08, "sine", 0.18, 0, 1400),
    camera: () => { burst(0.05, 3000, 0.5); burst(0.08, 1500, 0.4, 0.07); },
    eat: () => [0, 0.12].forEach((w) => tone(300, 0.08, "square", 0.08, w, 200)),
    sick: () => tone(300, 0.5, "sawtooth", 0.08, 0, 120),
    heart: () => [784, 1047].forEach((f, i) => tone(f, 0.18, "sine", 0.12, i * 0.1)),
    quake: () => burst(0.8, 80, 0.8),
    cheer: () => { for (let i = 0; i < 8; i++) burst(0.06, 2000 + Math.random() * 1500, 0.15, i * 0.05); },
    medal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, "triangle", 0.18, i * 0.11))
  };
  function play(name) { if (ctx && prefs.sfx) fx[name]?.(); }

  // ---------- Voces ----------
  let audioEl, voices = [];
  const loadVoices = () => (voices = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("es")));
  if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

  function stopVoice() {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (audioEl) { audioEl.pause(); audioEl = null; }
  }

  // who: "narrator" o "buddy". Intenta Amazon Polly (vía la API) y si no, la voz del navegador.
  async function speak(text, who = "narrator") {
    if (!prefs.voice || !text) return;
    stopVoice();
    const api = window.GAME_CONFIG.apiUrl;
    if (api) {
      try {
        const res = await fetch(api.replace(/\/$/, "") + "/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: text.slice(0, 600), voice: who })
        });
        if (res.ok) {
          const { audio } = await res.json();
          audioEl = new Audio("data:audio/mpeg;base64," + audio);
          audioEl.volume = prefs.vv;
          await audioEl.play();
          return;
        }
      } catch (_) { /* usamos la voz del navegador */ }
    }
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    const v = voices.find((x) => x.lang === "es-CL") || voices.find((x) => x.lang === "es-US" || x.lang === "es-MX") || voices[0];
    if (v) u.voice = v;
    u.lang = v ? v.lang : "es-CL";
    u.rate = who === "buddy" ? 1.08 : 0.98;
    u.pitch = who === "buddy" ? 1.45 : 0.95;
    u.volume = prefs.vv;
    speechSynthesis.speak(u);
  }

  function setSfx(on) {
    prefs.sfx = on; save();
    if (master) master.gain.value = on ? 1 : 0;
  }
  // kind: "amb", "fx" o "vv"; value de 0 a 1
  function setLevel(kind, value) {
    prefs[kind] = value; save();
    if (kind === "amb" && ambBus) ambBus.gain.value = value;
    if (kind === "fx" && sfxBus) sfxBus.gain.value = value;
    if (kind === "mus" && musBus) musBus.gain.value = value;
    if (kind === "vv" && audioEl) audioEl.volume = value;
  }
  function setVoice(on) { prefs.voice = on; save(); if (!on) stopVoice(); }

  return { ensure, ambient, stopAmbient, music, stopMusic, play, speak, stopVoice, setSfx, setVoice, setLevel, prefs };
})();
