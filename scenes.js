// Escenas animadas de cada dilema.
// "setup": lo que aparece en el escenario cuando se presenta el dilema.
// "beats": una animación por opción, en el mismo orden de las opciones en data.js / extras.js.
//
// Mini-lenguaje (separado por espacios):
//   set:E@x,x      coloca algo sin animación         build:E@x,x   lo construye (sube con polvo)
//   bloom:E@x,x    crece (plantas, animales)          wilt:E        se marchita / se pone gris
//   remove:E       desaparece                         burn:E        se quema y queda un tronco
//   return:E@x     un animal llega y se queda         leave:E       se va caminando
//   walk:E         alguien cruza el escenario         drive:E       un vehículo cruza rápido
//   crowd:E        un grupo cruza                      talk          personas conversando 💬
//   react:E        emociones sobre la gente           smoke         humo de fábricas o casas
//   lake / lake- / lake+   laguna (aparece / baja / sube)   red   la laguna se pone roja
//   night / fog / stars / rain / dry / shake   efectos de ambiente
//   E puede ser un emoji o un dibujo especial: panel (panel solar) o turbine (aerogenerador).

window.SCENES = {
  // ---------- Atacama ----------
  "Litio en el salar": { setup: "lake set:🦩@30,38,46", beats: [
    "drive:🚛 build:🏭@78 lake- leave:🦩 react:😢",
    "build:🏭@84 talk react:👍",
    "talk return:🦩@54 react:❤️ walk:🧳"] },
  "Boom turístico": { setup: "set:♨️@30,62", beats: [
    "crowd:🧳 build:🗑️@38,52,70 react:😍",
    "walk:🧑🏽 crowd:🧳 react:😍",
    "build:🚧@50 return:🦊@66 react:😠"] },
  "Planta solar gigante": { setup: "set:🌸@14,21,28,35 set:⛏️@82", beats: [
    "drive:🚛 wilt:🌸 build:panel@14,22,30,38 react:😢",
    "talk build:panel@74,82,90 crowd:🧳 react:😍 react:📸",
    "build:🏭@88 smoke react:😐"] },
  "Ropa en el desierto": { setup: "set:👕@40,46,52", beats: [
    "build:👕@58,64 burn:👕 smoke react:😷",
    "talk build:♻️@70 remove:👕 react:👏",
    "build:📄@25 talk react:😐"] },
  "Cielos oscuros": { setup: "night set:🔭@82 set:🏠@18,26", beats: [
    "build:💡@16,24,32 react:😞",
    "build:🔦@16,24 stars crowd:🧳 react:🤩"] },
  "Atrapanieblas": { setup: "fog", beats: [
    "build:🥅@25,35,45 bloom:🌱@30,40,50 react:😄",
    "drive:🚛 drive:🚛 react:😐"] },
  "Rally por el desierto": { setup: "set:🪨@40,56", beats: [
    "drive:🏎️ drive:🏎️ remove:🪨 react:😢",
    "talk drive:🏎️ walk:🧑🏽 react:😍"] },
  "Agua para el oasis": { setup: "set:🌳@30,38 set:🌾@46,54 set:🦙@72", beats: [
    "build:🛢️@62 bloom:🌾@66 leave:🦙 react:😐",
    "talk bloom:🌱@40,48 react:👍",
    "talk react:😠 walk:🧳"] },
  "Plástico en la caleta": { setup: "lake set:🛶@22 set:🧴@40,50,60", beats: [
    "crowd:🧑🏽 remove:🧴 build:♻️@72 react:😄",
    "build:🧴@68,74 react:😞"] },

  // ---------- Bosque valdiviano ----------
  "Plantaciones de pino": { setup: "set:🌳@20,30,40", beats: [
    "drive:🚛 remove:🌳 build:🌲@20,26,32,38,44 react:😐",
    "walk:🧑‍🌾 bloom:🌳@50,58 return:🦌@64 react:❤️",
    "talk bloom:🌳@50 build:🌲@70,76 react:👍"] },
  "Central hidroeléctrica": { setup: "lake set:🦦@40", beats: [
    "build:🧱@52 lake- leave:🦦 react:😢",
    "build:⚙️@72 talk react:👍",
    "build:🪧@28 crowd:🛶 react:😍"] },
  "Humo de leña": { setup: "set:🏠@15,25,35 smoke", beats: [
    "talk react:🥶",
    "build:🪵@46 walk:👷 react:😊",
    "smoke smoke react:😷"] },
  "Perros asilvestrados": { setup: "set:🐕@30,40 set:🦌@62", beats: [
    "walk:🧑‍⚕️ remove:🐕 return:🦌@72 react:❤️",
    "leave:🦌 build:🐕@50 react:😢"] },
  "Incendio forestal": { setup: "set:🌲@20,30 set:🏚️@78", beats: [
    "walk:🧑‍🚒 burn:🏚️ react:😮",
    "walk:🧑‍🚒 burn:🌲 react:😢"] },
  "Saberes mapuche": { setup: "set:🌿@40", beats: [
    "talk bloom:🌿@50,56 crowd:🧳 react:❤️",
    "talk react:😠"] },
  "Termas de lujo": { setup: "set:♨️@50", beats: [
    "drive:🚛 build:🏨@62 remove:🌳 react:😍",
    "build:🛖@30,40 crowd:🧳 react:😊"] },
  "Los cisnes del río": { setup: "lake set:🦢@35,45", beats: [
    "build:🏭@80 smoke lake- leave:🦢 react:😢",
    "build:🏭@86 talk react:👍",
    "build:🪧@20 crowd:🛶 return:🦢@55 react:😍"] },
  "Alerce ilegal": { setup: "set:🌲@40,50", beats: [
    "walk:👮 build:🚧@62 react:👍",
    "burn:🌲 drive:🚛 react:😢"] },

  // ---------- Patagonia ----------
  "Castores invasores": { setup: "lake set:🦫@40,48 set:🪵@56", beats: [
    "walk:👷 remove:🦫 bloom:🌲@50,58 react:👍",
    "crowd:🧳 build:🪵@62,68 react:📸",
    "build:🦫@60 build:🪵@68,74 lake+ react:😢"] },
  "Salmoneras en los fiordos": { setup: "lake", beats: [
    "build:⭕@38,48,58 drive:🚢 react:😟",
    "build:⭕@82 talk react:👍",
    "return:🐋@48 walk:🧳 react:😍"] },
  "Pumas y ovejas": { setup: "set:🐑@30,36,42 set:🐆@76", beats: [
    "walk:🤠 leave:🐆 build:🐇@50,56,62 react:😐",
    "build:🐕‍🦺@38 crowd:🧳 react:📸"] },
  "Mega represa": { setup: "lake", beats: [
    "build:🧱@46 build:🗼@20,72 lake+ react:😢",
    "talk build:panel@20,28 react:😊"] },
  "Fuego en el parque": { setup: "set:⛺@60 set:🔥@65", beats: [
    "walk:👮 remove:🔥 build:🪧@40 react:👍",
    "burn:🌲 crowd:🧳 react:😱",
    "walk:🧑🏽 talk remove:🔥 react:❤️"] },
  "El último huemul": { setup: "set:🦌@20 set:🚧@50", beats: [
    "talk remove:🚧 return:🦌@62,72 react:❤️",
    "leave:🦌 react:😢"] },
  "Pavimentar la ruta": { setup: "set:🪨@40", beats: [
    "build:🛣️@52 drive:🚗 drive:🚗 react:😊",
    "build:🌉@52 return:🦌@58 react:😍"] },
  "Cruceros a los glaciares": { setup: "lake set:🧊@72", beats: [
    "drive:🚢 build:🗑️@40 react:📸",
    "drive:🛥️ return:🐬@40 walk:🧳 react:😍"] },
  "Visones escapados": { setup: "lake set:🦆@35 set:🦡@50", beats: [
    "walk:👩‍🔬 remove:🦡 return:🦆@62 react:👍",
    "build:🦡@60,66 leave:🦆 react:😢"] },

  // ---------- Chiloé ----------
  "Salmonera en la bahía": { setup: "lake set:🛶@25", beats: [
    "build:⭕@45,55 build:🪧@18 react:😠",
    "build:⭕@85 talk react:👍",
    "crowd:🛶 return:🦀@50 react:😊"] },
  "Marea roja": { setup: "lake red", beats: [
    "talk walk:🧑🏽 react:🙏",
    "walk:🧑🏽 react:🤢",
    "walk:👩‍🔬 build:🔬@72 react:🤔"] },
  "Ballenas y barcos": { setup: "lake set:🐋@40", beats: [
    "drive:🚢 crowd:🧳 react:😍",
    "drive:🚢 leave:🐋 react:😢"] },
  "Musgo pompón": { setup: "set:🌱@30,40,50", beats: [
    "build:🚧@62 bloom:🌱@56 react:😐",
    "talk walk:🧑‍🌾 react:👍",
    "crowd:🧑🏽 wilt:🌱 react:😞"] },
  "Parque eólico": { setup: "set:🦊@40 set:🌳@30,50", beats: [
    "build:turbine@36,46,56 leave:🦊 react:😟",
    "talk build:turbine@76,86 react:😊"] },
  "Palafitos y turismo": { setup: "set:🏠@30,38,46", beats: [
    "crowd:🧳 walk:🧑🏽 react:😢",
    "talk react:❤️"] },
  "Pesca de arrastre": { setup: "lake set:🐟@40,50", beats: [
    "drive:🚢 remove:🐟 react:😢",
    "crowd:🛶 bloom:🐟@60 react:😊"] },
  "Boyas en la playa": { setup: "set:⚪@35,45,55", beats: [
    "talk remove:⚪ return:🐧@50 react:😊",
    "crowd:🧑🏽 remove:⚪ build:⚪@70 react:😐",
    "build:⚪@62,70 react:😞"] },
  "Iglesias y cruceros": { setup: "set:⛪@50", beats: [
    "drive:🚢 crowd:🧳 crowd:🧳 react:😩",
    "walk:🧑🏽 crowd:🧳 react:😍"] }
};

// Animación de los imprevistos (mismo orden que window.EVENTS)
window.EVENT_BEATS = [
  "dry wilt:🌱 react:🥵",
  "shake shake react:😱",
  "talk react:📉",
  "rain rain react:☔",
  "crowd:🧳 react:📸",
  "walk:👩‍🔬 react:🤩",
  "dry react:🥵"
];

// Compañeros posibles: nombre sugerido, artículo y comida favorita.
// Las plantas no pueden ser compañeras.
window.BUDDIES = {
  "Flamenco andino": { nick: "Tika", art: "un", food: "🦐" },
  "Vicuña": { nick: "Wari", art: "una", food: "🌾" },
  "Zorro culpeo": { nick: "Kulpi", art: "un", food: "🫐" },
  "Pudú": { nick: "Pudi", art: "un", food: "🍃" },
  "Monito del monte": { nick: "Momo", art: "un", food: "🫐" },
  "Huillín": { nick: "Huilli", art: "un", food: "🐟" },
  "Chucao": { nick: "Chuqui", art: "un", food: "🐛" },
  "Huemul": { nick: "Huenu", art: "un", food: "🌿" },
  "Puma": { nick: "Pangui", art: "un", food: "🥩" },
  "Cóndor andino": { nick: "Mañke", art: "un", food: "🍖" },
  "Choique": { nick: "Choki", art: "un", food: "🌱" },
  "Ballena azul": { nick: "Azulita", art: "una", food: "🦐" },
  "Chungungo": { nick: "Chungo", art: "un", food: "🦀" },
  "Pingüino de Humboldt": { nick: "Pingo", art: "un", food: "🐟" },
  "Zorro de Darwin": { nick: "Darwin", art: "un", food: "🫐" }
};

// Frases genéricas para compañeros que no son el recomendado del ecosistema. {n} = nombre.
window.BUDDY_LINES = {
  ask: ["{n} te mira atento: «Piénsalo bien, guardián.»", "{n}: «Esta decisión también es sobre mi casa...»", "{n}: «Confío en ti.»"],
  happy: ["{n} salta de alegría: «¡Gracias, guardián! Mi hogar está mejor.»", "{n}: «¡Volvieron otros de mi especie! ¡Qué felicidad!»"],
  sad: ["{n} se esconde: «Esto me da miedo, guardián...»", "{n}: «Mi hogar está cambiando y no me gusta.»"],
  neutral: ["{n}: «Nada cambió mucho. Sigamos atentos.»", "{n}: «Ni bueno ni malo. Seguimos.»"]
};

// Pegar las escenas a cada dilema y opción
for (const eco of Object.values(window.ECOSYSTEMS)) {
  for (const d of eco.dilemmas) {
    const sc = window.SCENES[d.title];
    if (!sc) { console.warn("Dilema sin escena:", d.title); continue; }
    d.setup = sc.setup;
    d.options.forEach((o, i) => (o.beats = sc.beats[i] || "talk"));
  }
}
window.EVENTS.forEach((ev, i) => (ev.beats = window.EVENT_BEATS[i] || "react:😮"));
