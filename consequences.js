// Consecuencias que vuelven: algunas decisiones generan un nuevo dilema años después.
// Clave: "Título del dilema|Texto de la opción elegida".
window.CONSEQUENCES = {
  "Litio en el salar|Aprobar sin condiciones": {
    title: "Los pozos se secaron",
    text: "Años después de aprobar la mina sin límites, los pozos de las comunidades atacameñas están secos. Piden una solución urgente.",
    setup: "set:🏭@80 set:🏠@20,28 dry",
    options: [
      { label: "Obligar a la minera a devolver agua y restaurar vegas", fx: { n: 10, c: 8, e: -12 }, outcome: "La minera reduce su extracción y financia la recuperación de vegas. Vuelve un hilo de agua y algunos flamencos.", beats: "talk build:🌱@40,48 lake+ return:🦩@45 react:👏" },
      { label: "Traer agua en camiones aljibe", fx: { n: 0, c: -4, e: -8 }, outcome: "Las familias reciben agua, pero dependen de los camiones. El salar sigue bajando.", beats: "drive:🚛 drive:🚛 react:😐" },
      { label: "No hacer nada", fx: { n: -10, c: -15, e: 3 }, outcome: "Las familias abandonan el pueblo. Un territorio habitado por miles de años queda vacío.", beats: "walk:🧳 walk:🧳 react:😢" }
    ]
  },
  "Planta solar gigante|Construirla donde proponen": {
    title: "El desierto florido no volvió",
    text: "Llovió como nunca, pero donde están los paneles no brotó ni una flor. Los turistas que venían por el desierto florido se van decepcionados.",
    setup: "set:panel@20,28,36",
    options: [
      { label: "Restaurar parte del terreno con semillas nativas", fx: { n: 10, c: 4, e: -6 }, outcome: "Entre los paneles se siembran especies nativas. Algunos rincones vuelven a florecer.", beats: "walk:🧑‍🌾 bloom:🌸@24,32,40 react:😍" },
      { label: "Ofrecer tours a la planta solar", fx: { n: -2, c: -2, e: 6 }, outcome: "Algunos visitantes se interesan por la energía solar, pero la mayoría extraña las flores.", beats: "crowd:🧳 react:😐" }
    ]
  },
  "Plantaciones de pino|Permitir las plantaciones": {
    title: "Megaincendio en las plantaciones",
    text: "Un verano extremo y miles de hectáreas de pino seco: el fuego avanza rápido hacia los pueblos.",
    setup: "set:🌲@20,26,32,38 dry",
    options: [
      { label: "Cortafuegos con bosque nativo y brigadas", fx: { n: 6, c: 6, e: -10 }, outcome: "Las franjas de bosque nativo frenan el fuego. Se pierde madera, pero se salvan los pueblos.", beats: "burn:🌲 walk:🧑‍🚒 bloom:🌳@50,56 react:😮‍💨" },
      { label: "Replantar pinos después", fx: { n: -10, c: -5, e: 8 }, outcome: "El ciclo se repite: plantaciones, sequía y fuego. Cada vez queda menos suelo fértil.", beats: "burn:🌲 build:🌲@60,66 react:😟" }
    ]
  },
  "Central hidroeléctrica|Construir la represa": {
    title: "El río ya no llega al mar",
    text: "Bajo la represa, el río se volvió un hilo de agua. Los pescadores de la desembocadura y los huillines están desapareciendo.",
    setup: "set:🧱@52",
    options: [
      { label: "Exigir un caudal ecológico mínimo", fx: { n: 10, c: 5, e: -6 }, outcome: "La represa debe dejar pasar más agua. El río respira de nuevo y vuelven los peces.", beats: "lake lake+ return:🦦@40 react:😊" },
      { label: "Dejarlo así", fx: { n: -8, c: -6, e: 2 }, outcome: "La desembocadura se llena de arena y la caleta de pescadores se queda sin trabajo.", beats: "walk:🧳 react:😢" }
    ]
  },
  "Castores invasores|No intervenir": {
    title: "Los castores llegaron al continente",
    text: "Los castores cruzaron el estrecho de Magallanes y ya inundan bosques en el continente.",
    setup: "lake set:🦫@40,48,56",
    options: [
      { label: "Plan binacional de control con Argentina", fx: { n: 12, c: 3, e: -10 }, outcome: "Chile y Argentina coordinan esfuerzos. La expansión se frena y los bosques comienzan a recuperarse.", beats: "talk remove:🦫 bloom:🌲@50,58 react:🤝" },
      { label: "Seguir sin intervenir", fx: { n: -15, c: -3, e: 0 }, outcome: "Cada año hay más bosque muerto. El daño ya alcanza parques nacionales.", beats: "build:🦫@62 build:🍂@68,74 react:😢" }
    ]
  },
  "Salmoneras en los fiordos|Aprobar": {
    title: "Escape masivo de salmones",
    text: "Una tormenta rompió las jaulas: 600.000 salmones escaparon al fiordo y se comen a los peces nativos.",
    setup: "lake set:⭕@38,48",
    options: [
      { label: "Exigir recaptura y multar a la empresa", fx: { n: 8, c: 4, e: -6 }, outcome: "Se recaptura parte de los salmones y la empresa paga una multa que financia monitoreo.", beats: "crowd:🛶 remove:⭕ react:👍" },
      { label: "Dejarlo pasar", fx: { n: -12, c: -6, e: 2 }, outcome: "Los salmones invasores se instalan en ríos y lagos. Los peces nativos casi desaparecen.", beats: "build:🐟@40,50,60 react:😢" }
    ]
  },
  "Pesca de arrastre|Permitir": {
    title: "El mar quedó vacío",
    text: "Después de años de arrastre, los pescadores artesanales vuelven con las redes vacías.",
    setup: "lake set:🛶@25,35",
    options: [
      { label: "Veda y área marina protegida", fx: { n: 14, c: -4, e: -10 }, outcome: "Es duro al principio, pero en pocos años los peces vuelven y la pesca se recupera.", beats: "talk return:🐟@45,55 react:😊" },
      { label: "Buscar peces cada vez más lejos", fx: { n: -6, c: -8, e: -4 }, outcome: "Los botes salen más lejos y con más riesgo. Algunos pescadores no regresan.", beats: "drive:🛶 react:😟" }
    ]
  },
  "Palafitos y turismo|Dejar que el mercado decida": {
    title: "Chiloé pierde su identidad",
    text: "Los barrios de palafitos están llenos de arriendos turísticos y las familias chilotas se fueron a la periferia.",
    setup: "set:🏠@30,38,46",
    options: [
      { label: "Plan de vivienda para familias locales", fx: { n: 0, c: 12, e: -6 }, outcome: "Las familias vuelven a sus barrios. La minga y las fiestas costumbristas recuperan vida.", beats: "crowd:🧑🏽 talk react:❤️" },
      { label: "Seguir igual", fx: { n: 0, c: -12, e: 6 }, outcome: "Chiloé se llena de visitantes, pero cada vez quedan menos chilotos para contar sus leyendas.", beats: "crowd:🧳 react:😢" }
    ]
  }
};
