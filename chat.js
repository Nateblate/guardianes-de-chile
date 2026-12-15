// Conversar con el compañero.
// Si la API está conectada, responde Amazon Bedrock en personaje.
// Si no, responde un "cerebro local" con los datos de la ficha de la especie.
window.Chat = (() => {
  const $ = (s) => document.querySelector(s);
  let ctx = null, history = [], busy = false;
  let aiDown = false; // si la IA falla una vez, el resto de la partida responde al tiro con la ficha

  const QUICK = ["¿Qué comes?", "¿Dónde vives?", "¿Por qué estás en peligro?", "¿Cómo te puedo ayudar?", "Cuéntame un dato curioso", "¿Cómo te sientes?"];

  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  function localAnswer(q) {
    const s = ctx.species, n = norm(q);
    const diet = (window.DIETS[s.name] || []).map(([, name]) => name.toLowerCase());
    const dietText = [...new Set(diet)].join(" y ");
    const m = ctx.mood();
    const first = (t) => t.charAt(0).toLowerCase() + t.slice(1);
    if (/(come|comida|aliment|hambre|dieta)/.test(n))
      return `Yo como ${dietText || "lo que me da la naturaleza"}. ¡Y nunca me des comida humana, me hace mal! Por eso en la naturaleza nadie debe alimentar a la fauna.`;
    if (/(donde|vives|casa|hogar|habitat)/.test(n))
      return `Vivo en ${ctx.eco.name}, ${first(ctx.eco.place)}. ${ctx.eco.zone.where} ${ctx.eco.zone.climate}`;
    if (/(peligro|amenaz|extin|problema|miedo|riesgo)/.test(n))
      return `Mi especie está clasificada como "${s.status}". Lo que más nos afecta: ${first(s.threat)}`;
    if (/(ayud|proteg|cuid|hacer|salvar)/.test(n))
      return `¡Gracias por preguntar! ${s.help} Y en este juego, cada decisión que protege la naturaleza también me ayuda.`;
    if (/(dato|curios|sabias|cuentame|interesante)/.test(n))
      return `¿Sabías que...? ${s.fact}`;
    if (/(sientes|estas|animo|feliz|triste)/.test(n))
      return m >= 70 ? "¡Me siento genial! Me cuidas mucho y mi hogar está bien. 💚"
        : m >= 40 ? "Estoy bien, aunque me vendría bien un poco más de cariño o comida."
        : "No me siento muy bien... ¿me cuidas un poquito en el centro de rescate?";
    if (/(nombre|llamas|quien eres)/.test(n))
      return `Me llamo ${ctx.name} y soy ${ctx.art} ${s.name.toLowerCase()} (${s.sci}).`;
    if (/(hola|buenas|hey)/.test(n))
      return `¡Hola, guardián! Pregúntame lo que quieras sobre mí o sobre ${ctx.eco.name}.`;
    if (/(cientific|latin)/.test(n))
      return `Mi nombre científico es ${s.sci}. Los científicos lo usan para que todo el mundo sepa de qué especie hablan.`;
    return `Mmm, eso no lo sé bien... Pregúntame qué como, dónde vivo, por qué estoy en peligro o cómo ayudarme. 🐾`;
  }

  async function answer(q) {
    const api = window.GAME_CONFIG.apiUrl;
    if (api && !aiDown) {
      try {
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(api.replace(/\/$/, "") + "/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            name: ctx.name, species: ctx.species.name, sci: ctx.species.sci, status: ctx.species.status,
            facts: [ctx.species.fact, ctx.species.threat, ctx.species.help].join(" "),
            ecosystem: ctx.eco.name, mood: ctx.mood(), question: q.slice(0, 300), history: history.slice(-6)
          })
        });
        clearTimeout(t);
        if (res.ok) {
          const data = await res.json();
          if (data.answer) { $("#chat-mode").textContent = "Respuestas con IA (Amazon Bedrock)"; return data.answer.trim(); }
        }
      } catch (_) { /* usamos el cerebro local */ }
      aiDown = true;
      $("#chat-mode").textContent = "IA no disponible: respondo con la ficha de la especie";
    }
    await new Promise((r) => setTimeout(r, 500));
    return localAnswer(q);
  }

  function add(who, text) {
    const el = document.createElement("div");
    el.className = "msg msg-" + who; // "msg-" evita chocar con la clase .buddy del escenario
    el.innerHTML = who === "buddy" ? `<span class="msg-av">${ctx.species.emoji}</span><p></p>` : "<p></p>";
    el.querySelector("p").textContent = text;
    $("#chat-log").appendChild(el);
    $("#chat-log").scrollTop = $("#chat-log").scrollHeight;
    return el;
  }

  async function ask(q) {
    q = q.trim();
    if (!q || busy) return;
    busy = true;
    add("me", q);
    Sound.play("click");
    const typing = add("buddy", "...");
    typing.classList.add("typing-msg");
    const a = await answer(q);
    typing.remove();
    add("buddy", a);
    history.push({ q, a });
    Sound.speak(a, "buddy");
    ctx.onTalk?.();
    busy = false;
  }

  function open(context) {
    ctx = context;
    history = [];
    $("#chat-title").textContent = `Conversa con ${ctx.name}`;
    $("#chat-avatar").textContent = ctx.species.emoji;
    $("#chat-log").innerHTML = "";
    $("#chat-quick").innerHTML = QUICK.map((q) => `<button type="button" class="chip">${q}</button>`).join("");
    $("#chat-mode").textContent = !window.GAME_CONFIG.apiUrl ? "Respuestas con la ficha de la especie"
      : aiDown ? "IA no disponible: respondo con la ficha de la especie" : "Con IA (Amazon Bedrock) o la ficha de la especie";
    add("buddy", `¡Hola! Soy ${ctx.name}. Pregúntame lo que quieras sobre mí o sobre ${ctx.eco.name}.`);
    $("#chat-dialog").showModal();
    setTimeout(() => $("#chat-input").focus(), 50);
  }

  $("#chat-quick").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (b) ask(b.textContent);
  });
  $("#chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#chat-input").value;
    $("#chat-input").value = "";
    ask(q);
  });
  $("#chat-close").addEventListener("click", () => { Sound.stopVoice(); $("#chat-dialog").close(); });

  return { open };
})();
