// Contenido del juego: regiones, ecosistemas, especies y dilemas.
// Cada opción tiene "fx" (efecto en las barras: n = Naturaleza, c = Comunidad, e = Economía)
// y "outcome" (texto de respaldo que se muestra si la IA no responde).

window.REGIONS = [
  "Arica y Parinacota", "Tarapacá", "Antofagasta", "Atacama", "Coquimbo",
  "Valparaíso", "Metropolitana", "O'Higgins", "Maule", "Ñuble", "Biobío",
  "La Araucanía", "Los Ríos", "Los Lagos", "Aysén", "Magallanes"
];

window.ECOSYSTEMS = {
  atacama: {
    name: "Desierto de Atacama",
    place: "Salar de Atacama y altiplano",
    emoji: "🏜️",
    blurb: "El desierto más árido del mundo, con salares, flamencos y cielos perfectos.",
    theme: { sky1: "#f7b267", sky2: "#fde4cf", back: "#d08c60", front: "#e9b384", sun: "#fff3b0" },
    items: ["🌵", "🪨", "🌵", "🏔️"],
    species: [
      { emoji: "🦩", name: "Flamenco andino", sci: "Phoenicoparrus andinus", status: "Vulnerable",
        fact: "Es el flamenco más escaso del mundo. Filtra diminutas algas del agua salada con su pico curvo, y de ellas saca su color rosado.",
        threat: "La extracción de agua y minerales en los salares seca las lagunas donde se alimenta y anida.",
        help: "Visitar lagunas por senderos marcados, sin acercarse a las colonias, y apoyar el uso responsable del agua." },
      { emoji: "🦙", name: "Vicuña", sci: "Vicugna vicugna", status: "Preocupación menor",
        fact: "Vive sobre los 3.500 metros y su lana es una de las fibras más finas del planeta. En los años 60 casi se extinguió y hoy se recuperó.",
        threat: "La caza furtiva por su lana y los caminos que cortan sus rutas.",
        help: "Comprar solo lana de vicuña certificada, esquilada por comunidades andinas sin dañar al animal." },
      { emoji: "🦊", name: "Zorro culpeo", sci: "Lycalopex culpaeus", status: "Preocupación menor",
        fact: "Es el zorro más grande de Chile. Controla poblaciones de roedores y ayuda a dispersar semillas.",
        threat: "Atropellos, caza por conflicto con ganaderos y alimentación por turistas, que lo vuelve dependiente.",
        help: "Nunca alimentar zorros en la carretera y manejar despacio en zonas rurales." },
      { emoji: "🌺", name: "Garra de león", sci: "Bomarea ovallei", status: "En peligro",
        fact: "Una flor roja que solo crece en la costa de Atacama y aparece en años lluviosos con el desierto florido. Sus bulbos esperan años bajo tierra.",
        threat: "Turistas que la arrancan, vehículos fuera de camino y extracción ilegal de bulbos.",
        help: "En el desierto florido: mirar, fotografiar y nunca cortar flores ni salir de las huellas." }
    ],
    dilemmas: [
      {
        title: "Litio en el salar",
        text: "Una empresa minera quiere extraer litio usando agua del salar. Promete empleos y baterías para autos eléctricos.",
        options: [
          { label: "Aprobar sin condiciones", fx: { n: -25, c: -5, e: 25 }, outcome: "Llegaron camiones, empleos y dinero. Pero las lagunas bajaron y los flamencos dejaron de anidar. Los pueblos atacameños denuncian que sus vegas se secan." },
          { label: "Aprobar con límite de agua y monitoreo", fx: { n: -8, c: 8, e: 12 }, outcome: "La extracción avanza más lento, pero un comité con comunidades mide el agua cada mes. Los flamencos siguen ahí, aunque en menor número." },
          { label: "Rechazar el proyecto", fx: { n: 10, c: -5, e: -15 }, outcome: "El salar sigue intacto y los flamencos prosperan. Muchos jóvenes, sin embargo, emigran a Calama buscando trabajo." }
        ]
      },
      {
        title: "Boom turístico",
        text: "San Pedro de Atacama se llena: 10.000 turistas al mes quieren ver géiseres y lagunas altiplánicas.",
        options: [
          { label: "Acceso libre para todos", fx: { n: -15, c: 5, e: 15 }, outcome: "Hostales llenos y caja feliz. Pero hay basura en las lagunas y huellas de vehículos que tardarán décadas en borrarse." },
          { label: "Cupos diarios y guías locales", fx: { n: 5, c: 12, e: 5 }, outcome: "Los guías atacameños cuentan la historia de su territorio. Menos turistas, pero mejor cuidados y mejor pagados." },
          { label: "Cerrar las lagunas un tiempo", fx: { n: 12, c: -10, e: -12 }, outcome: "La fauna se recupera rápido, pero los emprendedores turísticos quiebran y la comunidad se molesta contigo." }
        ]
      },
      {
        title: "Planta solar gigante",
        text: "Proponen una planta solar de 500 hectáreas. Energía limpia para todo el norte, pero sobre zona de desierto florido.",
        options: [
          { label: "Construirla donde proponen", fx: { n: -12, c: 0, e: 18 }, outcome: "Chile exporta energía limpia y baja su huella de carbono. Pero ese rincón ya no florece cuando llueve." },
          { label: "Moverla a un terreno ya intervenido", fx: { n: 5, c: 5, e: 8 }, outcome: "Costó más negociar, pero la planta funciona sobre una antigua faena minera. El desierto florido sigue sorprendiendo." },
          { label: "Rechazarla", fx: { n: 3, c: -5, e: -10 }, outcome: "El terreno queda igual, pero la región sigue dependiendo de termoeléctricas a carbón." }
        ]
      },
      {
        title: "Ropa en el desierto",
        text: "Toneladas de ropa usada importada se acumulan en un basural ilegal en pleno desierto. Algunos la queman.",
        options: [
          { label: "Mirar para otro lado", fx: { n: -18, c: -10, e: 5 }, outcome: "El cerro de ropa crece y el humo tóxico llega a los barrios cercanos. La foto da la vuelta al mundo." },
          { label: "Crear una planta de reciclaje textil", fx: { n: 12, c: 10, e: -8 }, outcome: "Con apoyo de emprendedores locales, la ropa se convierte en paneles aislantes para casas. Es caro, pero enorgullece a la región." },
          { label: "Multar a los importadores", fx: { n: 8, c: 3, e: -5 }, outcome: "Llega menos ropa, aunque el basural antiguo sigue ahí. Es un paso, no una solución." }
        ]
      },
      {
        title: "Cielos oscuros",
        text: "Un nuevo pueblo minero quiere instalar iluminación potente. Los observatorios astronómicos reclaman contaminación lumínica.",
        options: [
          { label: "Luminarias normales y baratas", fx: { n: -8, c: 5, e: 8 }, outcome: "El pueblo es más seguro de noche, pero los astrónomos pierden calidad de cielo y también las aves nocturnas se desorientan." },
          { label: "Luminarias que apuntan al suelo", fx: { n: 6, c: 6, e: -4 }, outcome: "Cuestan un poco más, pero el cielo sigue siendo de los mejores del planeta y nace el astroturismo." }
        ]
      },
      {
        title: "Atrapanieblas",
        text: "Una comunidad costera propone redes atrapanieblas para obtener agua de la camanchaca y regar huertos.",
        options: [
          { label: "Financiar el proyecto", fx: { n: 8, c: 12, e: -6 }, outcome: "Las redes recogen cientos de litros diarios. Brotan huertos y hasta una pequeña cervecería artesanal con agua de niebla." },
          { label: "Mejor traer agua en camiones aljibe", fx: { n: -4, c: 2, e: -10 }, outcome: "El agua llega, pero cara y contaminando con camiones. La comunidad sigue dependiendo de terceros." }
        ]
      },
      {
        title: "Rally por el desierto",
        text: "Una carrera internacional de autos quiere pasar por zonas arqueológicas con geoglifos.",
        options: [
          { label: "Autorizar la ruta", fx: { n: -10, c: -8, e: 14 }, outcome: "Millones la ven por TV, pero las ruedas destruyen geoglifos de más de mil años. Eso no se recupera nunca." },
          { label: "Cambiar la ruta lejos de los geoglifos", fx: { n: 2, c: 6, e: 6 }, outcome: "La carrera se hace igual y los geoglifos quedan protegidos. Algunos pilotos hasta los visitan a pie." }
        ]
      }
    ]
  },

  valdiviano: {
    name: "Bosque valdiviano",
    place: "Selva templada lluviosa de Los Ríos",
    emoji: "🌲",
    blurb: "Selva lluviosa milenaria, hogar del pudú, el monito del monte y alerces gigantes.",
    theme: { sky1: "#7fb7be", sky2: "#d3f3ee", back: "#3a7d44", front: "#5fa35a", sun: "#f1faee" },
    items: ["🌲", "🌳", "🍄", "🌲", "🌿"],
    species: [
      { emoji: "🦌", name: "Pudú", sci: "Pudu puda", status: "Casi amenazado",
        fact: "Es uno de los ciervos más pequeños del mundo: mide unos 40 cm de alto. Es tímido y se esconde entre quilas y helechos.",
        threat: "Ataques de perros, atropellos y pérdida del bosque nativo.",
        help: "Mantener a los perros en casa o con correa en zonas rurales y apoyar la conservación del bosque nativo." },
      { emoji: "🐒", name: "Monito del monte", sci: "Dromiciops gliroides", status: "Casi amenazado",
        fact: "No es un mono: es un marsupial, pariente lejano de los canguros, considerado un fósil viviente. Hiberna en invierno y dispersa las semillas del quintral.",
        threat: "Tala del bosque nativo y reemplazo por plantaciones donde no puede vivir.",
        help: "Preferir productos de madera certificada y proteger bosques antiguos con árboles con musgo y quilas." },
      { emoji: "🦦", name: "Huillín", sci: "Lontra provocax", status: "En peligro",
        fact: "Es una nutria de río que solo vive en Chile y Argentina. Necesita ríos limpios con orillas llenas de vegetación.",
        threat: "Represas, contaminación de ríos, el visón invasor y la destrucción de la vegetación de las orillas.",
        help: "No botar basura en los ríos, respetar la vegetación de las riberas y reportar avistamientos a científicos." },
      { emoji: "🐦", name: "Chucao", sci: "Scelorchilus rubecula", status: "Preocupación menor",
        fact: "Pequeño pájaro de pecho rojizo que casi no vuela y camina por el suelo del bosque. Según la tradición mapuche, su canto anuncia buena o mala suerte.",
        threat: "Pérdida del sotobosque y depredación por gatos y perros.",
        help: "Mantener los gatos dentro de casa y conservar el sotobosque de quila y helechos." }
    ],
    dilemmas: [
      {
        title: "Plantaciones de pino",
        text: "Una forestal quiere reemplazar 2.000 hectáreas de bosque nativo degradado por pinos y eucaliptos.",
        options: [
          { label: "Permitir las plantaciones", fx: { n: -22, c: -5, e: 20 }, outcome: "La madera se exporta y entra dinero. Pero los esteros se secan en verano y el riesgo de incendio se dispara." },
          { label: "Restaurar con especies nativas", fx: { n: 15, c: 5, e: -12 }, outcome: "Coigües, robles y ulmos vuelven a crecer. El pudú regresa, aunque la ganancia tardará décadas." },
          { label: "Mosaico: nativo en quebradas, plantación en el resto", fx: { n: -5, c: 5, e: 10 }, outcome: "Un acuerdo intermedio protege el agua en las quebradas. No es perfecto, pero todos ceden algo." }
        ]
      },
      {
        title: "Central hidroeléctrica",
        text: "Proponen una represa en un río donde vive el huillín, una nutria de río en peligro.",
        options: [
          { label: "Construir la represa", fx: { n: -20, c: -8, e: 18 }, outcome: "La represa genera energía, pero el río se corta. El huillín desaparece aguas abajo y una comunidad mapuche pierde un lugar sagrado." },
          { label: "Pequeñas centrales de pasada", fx: { n: -5, c: 6, e: 8 }, outcome: "Generan menos, pero el río sigue fluyendo. Las comunidades son socias del proyecto." },
          { label: "Declarar el río santuario", fx: { n: 14, c: 6, e: -10 }, outcome: "El río queda libre. El huillín es ahora símbolo del turismo de kayak en la zona." }
        ]
      },
      {
        title: "Humo de leña",
        text: "En invierno, la ciudad cercana tiene uno de los aires más contaminados de Chile por leña húmeda.",
        options: [
          { label: "Prohibir la leña de golpe", fx: { n: 8, c: -15, e: -5 }, outcome: "El aire mejora, pero muchas familias pasan frío porque no pueden pagar calefacción eléctrica." },
          { label: "Subsidiar leña seca y aislación", fx: { n: 10, c: 12, e: -10 }, outcome: "Casas más abrigadas, menos humo y menos tala. Cuesta caro, pero los niños se enferman menos." },
          { label: "No hacer nada", fx: { n: -8, c: -10, e: 3 }, outcome: "Cada invierno la ciudad desaparece bajo el humo y los hospitales colapsan con enfermedades respiratorias." }
        ]
      },
      {
        title: "Perros asilvestrados",
        text: "Jaurías de perros abandonados atacan pudúes en el bosque. La gente quiere a los perros.",
        options: [
          { label: "Campaña de esterilización y adopción", fx: { n: 10, c: 10, e: -6 }, outcome: "Con veterinarios voluntarios bajan los ataques. La comunidad aprende sobre tenencia responsable." },
          { label: "Ignorar el problema", fx: { n: -15, c: 0, e: 0 }, outcome: "Los ataques siguen y el pudú se vuelve casi imposible de ver en el bosque." }
        ]
      },
      {
        title: "Incendio forestal",
        text: "Un verano seco trae un incendio que avanza hacia el bosque. Tienes recursos para una sola estrategia.",
        options: [
          { label: "Brigadas y cortafuegos en el bosque nativo", fx: { n: 12, c: -5, e: -8 }, outcome: "El bosque milenario se salva, aunque algunas plantaciones y galpones se queman." },
          { label: "Proteger primero las casas y plantaciones", fx: { n: -15, c: 10, e: 5 }, outcome: "No hay casas perdidas, pero se queman alerces de cientos de años que nadie verá crecer de nuevo." }
        ]
      },
      {
        title: "Saberes mapuche",
        text: "Comunidades mapuche-huilliche proponen administrar juntos el parque con sus conocimientos tradicionales.",
        options: [
          { label: "Co-administración del parque", fx: { n: 12, c: 15, e: 0 }, outcome: "Los lawentuchefe enseñan sobre plantas medicinales y el turismo cultural crece con respeto." },
          { label: "Mantener la administración estatal", fx: { n: 0, c: -10, e: 3 }, outcome: "Nada cambia, pero crece la desconfianza entre el parque y las comunidades vecinas." }
        ]
      },
      {
        title: "Termas de lujo",
        text: "Un inversionista quiere construir un hotel de termas de lujo en medio del bosque.",
        options: [
          { label: "Aprobarlo", fx: { n: -12, c: 3, e: 16 }, outcome: "Llegan turistas de todo el mundo. El camino nuevo, eso sí, partió el bosque en dos." },
          { label: "Solo cabañas pequeñas de la comunidad", fx: { n: 3, c: 10, e: 6 }, outcome: "Menos lujo, pero el dinero queda en las familias locales y el bosque sigue continuo." }
        ]
      }
    ]
  },

  patagonia: {
    name: "Patagonia",
    place: "Campos de hielo y estepa de Aysén y Magallanes",
    emoji: "🏔️",
    blurb: "Glaciares, fiordos y estepa. Territorio del huemul, el puma y el cóndor.",
    theme: { sky1: "#5c7aaa", sky2: "#cfe0f5", back: "#8a9bb0", front: "#b7c48c", sun: "#ffffff" },
    items: ["🏔️", "🌾", "🏔️", "🪨"],
    species: [
      { emoji: "🦌", name: "Huemul", sci: "Hippocamelus bisulcus", status: "En peligro",
        fact: "Aparece en el escudo de Chile junto al cóndor. Quedan menos de 1.500 en el país, repartidos en grupos pequeños y aislados.",
        threat: "Perros, ganado que trae enfermedades, caza furtiva y caminos que separan sus poblaciones.",
        help: "Apoyar parques y corredores biológicos, no llevar perros a zonas de huemules y manejar lento en la Carretera Austral." },
      { emoji: "🐆", name: "Puma", sci: "Puma concolor", status: "Preocupación menor",
        fact: "Es el felino más grande de Chile y el gran depredador de la Patagonia. Regula las poblaciones de guanacos y liebres.",
        threat: "Caza por conflicto con ganaderos que pierden ovejas.",
        help: "Apoyar a ganaderos que usan perros protectores y cercos en vez de cazar pumas." },
      { emoji: "🦅", name: "Cóndor andino", sci: "Vultur gryphus", status: "Vulnerable",
        fact: "Una de las aves voladoras más grandes del mundo: sus alas abiertas miden más de 3 metros. Puede planear horas sin aletear.",
        threat: "Envenenamiento con cebos que ponen para matar zorros y pumas, y choques con tendidos eléctricos.",
        help: "Rechazar el uso de venenos en el campo y reportar cóndores heridos a centros de rehabilitación." },
      { emoji: "🐦", name: "Choique", sci: "Rhea pennata", status: "Preocupación menor",
        fact: "Es el ñandú de la Patagonia: no vuela pero corre a 60 km/h. ¡El macho es el que incuba los huevos y cuida a los polluelos!",
        threat: "Cercos que cortan sus rutas, perros y recolección de sus huevos.",
        help: "Respetar a la fauna en los caminos y no recolectar huevos silvestres." }
    ],
    dilemmas: [
      {
        title: "Castores invasores",
        text: "Los castores, traídos desde Canadá en 1946, están inundando y matando bosques de lenga.",
        options: [
          { label: "Programa de control de castores", fx: { n: 15, c: -3, e: -8 }, outcome: "Los bosques empiezan a recuperarse. Algunos critican el programa, pero los ríos vuelven a correr." },
          { label: "Aprovecharlos para turismo", fx: { n: -12, c: 5, e: 8 }, outcome: "Los turistas fotografían castores, mientras miles de lengas muertas quedan de pie como esqueletos." },
          { label: "No intervenir", fx: { n: -15, c: 0, e: 0 }, outcome: "Los castores avanzan hacia el norte. Cada año hay más bosque inundado." }
        ]
      },
      {
        title: "Salmoneras en los fiordos",
        text: "Una empresa quiere instalar 20 jaulas de salmón en un fiordo prístino.",
        options: [
          { label: "Aprobar", fx: { n: -20, c: 3, e: 20 }, outcome: "Hay empleos en planta, pero escapan salmones, el fondo marino se llena de desechos y los lobos marinos son ahuyentados." },
          { label: "Solo en zonas ya intervenidas", fx: { n: -5, c: 5, e: 8 }, outcome: "Los fiordos más puros quedan libres. La producción es menor, pero más controlada." },
          { label: "Prohibir en toda el área", fx: { n: 14, c: -5, e: -12 }, outcome: "Los fiordos siguen cristalinos y llegan ballenas. Algunos trabajadores deben migrar." }
        ]
      },
      {
        title: "Pumas y ovejas",
        text: "Los estancieros reclaman que los pumas matan sus ovejas y piden cazarlos.",
        options: [
          { label: "Permitir la caza", fx: { n: -18, c: 5, e: 8 }, outcome: "Hay menos ataques, pero sin pumas aumentan las liebres y guanacos, que degradan la estepa." },
          { label: "Perros protectores y compensación", fx: { n: 10, c: 8, e: -6 }, outcome: "Perros pastores reducen los ataques y el puma se vuelve atractivo para el turismo de avistamiento." }
        ]
      },
      {
        title: "Mega represa",
        text: "Un consorcio propone cinco represas en ríos patagónicos y miles de kilómetros de tendido eléctrico.",
        options: [
          { label: "Aprobar", fx: { n: -25, c: -10, e: 25 }, outcome: "Santiago tiene más energía, pero los ríos más caudalosos de Chile se transforman en lagos y las torres cruzan parques." },
          { label: "Rechazar y apostar por energía local", fx: { n: 12, c: 8, e: -10 }, outcome: "Los ríos siguen libres. La región instala paneles y eólicas pequeñas en sus pueblos." }
        ]
      },
      {
        title: "Fuego en el parque",
        text: "Turistas encendieron un fuego prohibido y amenaza con quemar el parque. ¿Qué medidas tomas después?",
        options: [
          { label: "Reglas estrictas y multas altas", fx: { n: 10, c: -3, e: -5 }, outcome: "Hay menos imprudencias. Algunos visitantes se quejan, pero el bosque de lenga se recupera lentamente." },
          { label: "Seguir igual para no espantar turistas", fx: { n: -15, c: 0, e: 8 }, outcome: "Al año siguiente hay otro incendio. Las lengas tardan cien años en volver." },
          { label: "Educación y guardaparques en senderos", fx: { n: 8, c: 8, e: -6 }, outcome: "Los guardaparques explican el riesgo y los turistas se vuelven aliados del parque." }
        ]
      },
      {
        title: "El último huemul",
        text: "Quedan menos de 1.500 huemules en Chile. Un estudio propone un corredor biológico que atraviesa campos privados.",
        options: [
          { label: "Pagar a los dueños por conservar", fx: { n: 15, c: 8, e: -12 }, outcome: "Los campos se conectan y aparecen huemules donde no se veían hace 30 años." },
          { label: "Dejarlo para después", fx: { n: -10, c: 0, e: 3 }, outcome: "Las poblaciones de huemul quedan aisladas y cada vez nacen menos crías." }
        ]
      },
      {
        title: "Pavimentar la ruta",
        text: "Quieren pavimentar un camino de ripio que llega hasta un glaciar remoto.",
        options: [
          { label: "Pavimentar", fx: { n: -10, c: 10, e: 12 }, outcome: "Los pueblos quedan mejor conectados y llegan más turistas. También más atropellos de fauna." },
          { label: "Mantener ripio con pasos de fauna", fx: { n: 6, c: 2, e: 2 }, outcome: "El viaje sigue siendo una aventura y los huemules cruzan seguros." }
        ]
      }
    ]
  },

  chiloe: {
    name: "Mar de Chiloé",
    place: "Archipiélago y mar interior de Los Lagos",
    emoji: "🌊",
    blurb: "Islas, palafitos y un mar donde se alimenta la ballena azul.",
    theme: { sky1: "#6d8fa6", sky2: "#d6e6ee", back: "#4f8a8b", front: "#2f6f8f", sun: "#eef6f9" },
    items: ["🏠", "⛵", "🌲", "🐚"],
    species: [
      { emoji: "🐋", name: "Ballena azul", sci: "Balaenoptera musculus", status: "En peligro",
        fact: "Es el animal más grande que ha existido en la Tierra, más que cualquier dinosaurio. El golfo de Corcovado, cerca de Chiloé, es una de sus zonas de alimentación más importantes.",
        threat: "Choques con barcos, ruido submarino y enredos en redes y cabos de cultivos.",
        help: "Hacer avistamientos solo con operadores responsables que mantienen distancia y apoyar áreas marinas protegidas." },
      { emoji: "🦦", name: "Chungungo", sci: "Lontra felina", status: "En peligro",
        fact: "Es la nutria marina más pequeña del mundo y vive en costas rocosas del Pacífico. Come crustáceos y peces flotando de espalda.",
        threat: "Caza histórica por su piel, perros en la costa, redes de pesca y contaminación.",
        help: "No dejar perros sueltos en playas rocosas y no botar basura ni redes al mar." },
      { emoji: "🐧", name: "Pingüino de Humboldt", sci: "Spheniscus humboldti", status: "Vulnerable",
        fact: "Vive en las costas de Chile y Perú gracias a la fría corriente de Humboldt. En Chiloé conviven con pingüinos de Magallanes en los islotes de Puñihuil.",
        threat: "Captura accidental en redes, sobrepesca de su alimento y perturbación de sus colonias.",
        help: "Visitar pingüineras sin desembarcar en los islotes y preferir pescado de pesca sustentable." },
      { emoji: "🦊", name: "Zorro de Darwin", sci: "Lycalopex fulvipes", status: "En peligro",
        fact: "Es uno de los zorros más amenazados del mundo y casi solo vive en Chiloé y Nahuelbuta. Charles Darwin lo describió en 1834.",
        threat: "Perros que le transmiten enfermedades y lo atacan, y pérdida del bosque.",
        help: "Vacunar y controlar perros en zonas rurales, y conservar los bosques de Chiloé." }
    ],
    dilemmas: [
      {
        title: "Salmonera en la bahía",
        text: "Proponen una salmonera justo en la bahía donde pescan los pescadores artesanales.",
        options: [
          { label: "Aprobar", fx: { n: -18, c: -8, e: 18 }, outcome: "Hay trabajo en la planta, pero los antibióticos y desechos afectan a los mariscos. Los pescadores protestan." },
          { label: "Aprobar lejos de la costa con control", fx: { n: -6, c: 5, e: 10 }, outcome: "La salmonera funciona con monitoreo independiente. Tensa, pero hay acuerdo." },
          { label: "Rechazar", fx: { n: 10, c: 5, e: -12 }, outcome: "La bahía sigue limpia y los mariscadores mantienen su forma de vida." }
        ]
      },
      {
        title: "Marea roja",
        text: "Aparece una gran marea roja. Los mariscos son tóxicos y los pescadores no pueden trabajar.",
        options: [
          { label: "Bono de emergencia para pescadores", fx: { n: 0, c: 12, e: -12 }, outcome: "Las familias resisten la crisis. Se crea un fondo permanente para futuras mareas rojas." },
          { label: "Permitir pescar igual, con advertencias", fx: { n: -3, c: -18, e: 5 }, outcome: "Hay intoxicaciones graves. La confianza en el marisco chilote se derrumba." },
          { label: "Investigar las causas con científicos", fx: { n: 8, c: 4, e: -6 }, outcome: "Descubren que las aguas cálidas y los nutrientes de la industria agravan el fenómeno. Ahora hay datos para decidir." }
        ]
      },
      {
        title: "Ballenas y barcos",
        text: "Barcos de carga cruzan la ruta de alimentación de la ballena azul y ha habido choques.",
        options: [
          { label: "Bajar la velocidad de los barcos", fx: { n: 12, c: 3, e: -6 }, outcome: "Los choques casi desaparecen y el avistamiento de ballenas se vuelve un atractivo mundial." },
          { label: "No regular", fx: { n: -14, c: 0, e: 5 }, outcome: "Una ballena azul aparece varada. La noticia indigna al país." }
        ]
      },
      {
        title: "Musgo pompón",
        text: "Recolectores extraen musgo de las turberas para exportarlo. Las turberas guardan agua y carbono.",
        options: [
          { label: "Prohibir la extracción", fx: { n: 12, c: -8, e: -6 }, outcome: "Las turberas se recuperan y guardan agua para el verano. Los recolectores pierden un ingreso." },
          { label: "Extracción sostenible con rotación", fx: { n: 4, c: 8, e: 4 }, outcome: "Con capacitación, los recolectores extraen sin destruir la turbera. Es un modelo que otros copian." },
          { label: "Dejar que extraigan libremente", fx: { n: -16, c: 3, e: 8 }, outcome: "Las turberas se secan y en verano falta agua en las islas." }
        ]
      },
      {
        title: "Parque eólico",
        text: "Proponen un parque eólico en una isla donde vive el zorro de Darwin, endémico y en peligro.",
        options: [
          { label: "Construirlo igual", fx: { n: -12, c: 0, e: 14 }, outcome: "Hay energía limpia, pero los caminos fragmentan el hábitat del zorro." },
          { label: "Reubicarlo en praderas ganaderas", fx: { n: 5, c: 6, e: 6 }, outcome: "Los aerogeneradores giran sobre praderas y los dueños reciben arriendo. El zorro sigue en su bosque." }
        ]
      },
      {
        title: "Palafitos y turismo",
        text: "Los palafitos se pusieron de moda. Inversionistas compran casas para arrendarlas a turistas.",
        options: [
          { label: "Dejar que el mercado decida", fx: { n: -3, c: -12, e: 14 }, outcome: "Los barrios se llenan de turistas y las familias chilotas ya no pueden pagar arriendo." },
          { label: "Limitar arriendos turísticos", fx: { n: 2, c: 10, e: -4 }, outcome: "Los barrios mantienen su vida, su minga y su identidad. El turismo crece más lento." }
        ]
      },
      {
        title: "Pesca de arrastre",
        text: "Grandes barcos piden permiso para pesca de arrastre cerca de las islas.",
        options: [
          { label: "Permitir", fx: { n: -20, c: -10, e: 15 }, outcome: "Los barcos sacan toneladas, pero destruyen el fondo marino. Los pescadores artesanales ya no encuentran nada." },
          { label: "Reservar la zona para pesca artesanal", fx: { n: 10, c: 12, e: -5 }, outcome: "Los peces se recuperan y los pescadores locales venden su captura con sello sustentable." }
        ]
      }
    ]
  }
};

// Eventos inesperados: a veces ocurren entre decisiones, sin que el guardián los elija.
window.EVENTS = [
  { text: "⚠️ Imprevisto: un año de sequía extrema golpea la zona.", fx: { n: -8, c: -3, e: -4 } },
  { text: "⚠️ Imprevisto: un terremoto daña caminos y casas.", fx: { n: 0, c: -8, e: -8 } },
  { text: "⚠️ Imprevisto: una crisis económica mundial baja los precios de exportación.", fx: { n: 0, c: -3, e: -10 } },
  { text: "⚠️ Imprevisto: el fenómeno de El Niño trae lluvias torrenciales e inundaciones.", fx: { n: -4, c: -6, e: -4 } },
  { text: "✨ Buena noticia: un documental sobre tu ecosistema se vuelve viral.", fx: { n: 2, c: 4, e: 6 } },
  { text: "✨ Buena noticia: científicos descubren una especie nueva en tu zona.", fx: { n: 6, c: 3, e: 0 } },
  { text: "⚠️ Imprevisto: una ola de calor dispara el riesgo de incendios.", fx: { n: -7, c: -2, e: -2 } }
];

// Títulos según la huella final (de menor a mayor).
window.TITLES = [
  { min: 0, title: "Aprendiz de guardián", text: "El ecosistema sufrió, pero aprendiste que cada decisión tiene un costo. ¡Inténtalo de nuevo!" },
  { min: 180, title: "Guardián en formación", text: "Mantuviste el ecosistema en pie, aunque algo quedó desequilibrado." },
  { min: 250, title: "Guardián del territorio", text: "Lograste un buen equilibrio entre naturaleza, comunidad y economía." },
  { min: 340, title: "Gran Guardián de Chile", text: "Tu ecosistema florece y su gente prospera. ¡Eres un ejemplo para Chile!" }
];
