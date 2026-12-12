// Contenido extra de la versión 2: compañero animal, presentación de la zona,
// minijuegos, dilemas adicionales, vecinos y países.
// Se mezcla con window.ECOSYSTEMS (de data.js) al final de este archivo.

window.COUNTRIES = [
  "Argentina", "Bolivia", "Brasil", "Colombia", "Ecuador", "España", "Estados Unidos",
  "México", "Paraguay", "Perú", "Uruguay", "Venezuela", "Otro país"
];

// Vecinos que comentan según la barra que más cambió con tu decisión.
window.NEIGHBORS = {
  n: {
    up: ["👩‍🔬 Camila, bióloga: «Los monitoreos muestran que la fauna está volviendo. ¡Vamos bien!»",
         "👴 Don Arturo, guardaparques jubilado: «Hace años que no veía el paisaje así de vivo.»"],
    down: ["👩‍🔬 Camila, bióloga: «Los conteos de fauna bajaron. Si seguimos así, algunas especies no volverán.»",
           "👴 Don Arturo, guardaparques jubilado: «Yo conocí este lugar lleno de vida. Me duele verlo así.»"]
  },
  c: {
    up: ["👩 Doña Rosa, vecina: «La gente está contenta, guardián. Se nota que nos escucha.»",
         "🧒 Tomás, 12 años: «¡En el colegio hicimos un mural del parque! Quiero ser guardaparques como usted.»"],
    down: ["👩 Doña Rosa, vecina: «A las familias les está costando. No se olvide de nosotros.»",
           "🧒 Tomás, 12 años: «Mi papá dice que nos vamos a tener que ir del pueblo...»"]
  },
  e: {
    up: ["🧑‍🍳 Luis, emprendedor: «¡Este año abrí mi segundo local! Hay movimiento en el pueblo.»",
         "👷 María, trabajadora: «Por fin hay trabajo estable cerca de casa.»"],
    down: ["🧑‍🍳 Luis, emprendedor: «Las ventas están malas. Si esto sigue, cierro.»",
           "👷 María, trabajadora: «Estoy buscando pega en otra ciudad. Aquí no hay nada.»"]
  }
};

window.ECO_EXTRAS = {
  atacama: {
    lat: 23.5,
    zone: {
      where: "Norte de Chile, entre la cordillera de los Andes y el océano Pacífico, en la región de Antofagasta.",
      climate: "Desierto extremo: casi no llueve, el sol es intenso de día y las noches son heladas.",
      facts: [
        "Es el desierto no polar más seco del mundo. Hay lugares donde no se ha registrado lluvia en décadas.",
        "Sus cielos limpios atraen a los observatorios astronómicos más importantes del planeta.",
        "El pueblo lickanantay (atacameño) habita estos oasis desde hace más de 10.000 años."
      ]
    },
    companion: {
      idx: 0, nick: "Tika",
      hello: "¡Hola, guardián! Soy Tika, una flamenca andina. Vivo en las lagunas del salar con mi bandada. El agua aquí es un tesoro... ¿me ayudarás a cuidarla?",
      ask: ["Tika te mira desde la laguna: «Piénsalo bien, guardián.»", "Tika: «Mis pollitos dependen de esta decisión...»", "Tika: «En el desierto, cada gota cuenta.»"],
      happy: ["Tika baila sobre una pata: «¡La laguna brilla! Gracias, guardián.»", "Tika: «¡Llegaron más flamencos a anidar! Esto es por ti.»"],
      sad: ["Tika baja la cabeza: «El agua está bajando... tengo miedo por mi bandada.»", "Tika: «Algunos flamencos se fueron y no volvieron, guardián.»"],
      neutral: ["Tika: «Nada cambió mucho para nosotros. Seguimos atentos.»", "Tika: «Bueno... podría haber sido peor.»"]
    },
    trivia: [
      { q: "¿Por qué Atacama tiene tantos observatorios astronómicos?", a: ["Por sus cielos secos y despejados", "Porque está cerca de la Luna", "Porque siempre llueve", "Por sus bosques"], ok: 0 },
      { q: "¿De dónde sacan los flamencos su color rosado?", a: ["Del sol del desierto", "De las algas y pequeños crustáceos que comen", "De la sal", "Nacen rosados"], ok: 1 },
      { q: "¿Qué es la camanchaca?", a: ["Un baile típico", "Un tipo de cactus", "Una niebla costera densa", "Un volcán"], ok: 2 },
      { q: "¿Qué pueblo originario habita los oasis del salar de Atacama?", a: ["Rapanui", "Kawésqar", "Lickanantay (atacameño)", "Selk'nam"], ok: 2 }
    ],
    feria: ["🧂", "🍋", "🧶", "🌽", "🏺", "🍯"],
    feriaNames: "sal del salar, limón de Pica, textiles andinos, maíz altiplánico, cerámica y arrope de chañar",
    bad: ["🗑️", "👕", "🛢️", "🚙"],
    dilemmas: [
      {
        title: "Agua para el oasis",
        text: "Agricultores de un oasis piden perforar un pozo profundo para regar alfalfa y vender a la minería.",
        options: [
          { label: "Autorizar el pozo", fx: { n: -14, c: 4, e: 12 }, outcome: "Los cultivos crecen, pero el pozo baja la napa y se secan los bofedales donde pastaban las vicuñas." },
          { label: "Riego tecnificado con el agua actual", fx: { n: 4, c: 8, e: 2 }, outcome: "Con goteo, los agricultores riegan más con la misma agua. Cuesta aprender, pero el oasis sigue verde." },
          { label: "Negar el permiso", fx: { n: 6, c: -10, e: -6 }, outcome: "El agua se mantiene, pero los agricultores se sienten abandonados y algunos venden sus tierras." }
        ]
      },
      {
        title: "Plástico en la caleta",
        text: "Una caleta de pescadores tiene sus playas cubiertas de plástico que llega por el mar.",
        options: [
          { label: "Limpiezas comunitarias y reciclaje", fx: { n: 10, c: 10, e: -4 }, outcome: "Cada mes los vecinos limpian y con el plástico fabrican tablas. Hasta los niños participan." },
          { label: "Dejar que la municipalidad lo vea", fx: { n: -8, c: -4, e: 0 }, outcome: "Nadie se hace cargo. Los chungungos del norte se enredan en restos de redes." }
        ]
      }
    ]
  },

  valdiviano: {
    lat: 39.8,
    zone: {
      where: "Sur de Chile, en la región de Los Ríos, alrededor de la ciudad de Valdivia y la cordillera de la Costa.",
      climate: "Templado y muy lluvioso: puede llover más de 2.000 mm al año. Verde todo el año.",
      facts: [
        "Es una de las pocas selvas templadas lluviosas del planeta y está en la lista de lugares con más especies únicas.",
        "Aquí crecen alerces que pueden vivir más de 3.000 años.",
        "En 1960 ocurrió aquí el terremoto más fuerte registrado en la historia: magnitud 9,5."
      ]
    },
    companion: {
      idx: 0, nick: "Pudi",
      hello: "Hola... perdón, soy un poco tímido. Me llamo Pudi y soy un pudú, uno de los ciervos más pequeños del mundo. Este bosque es mi casa. ¿Lo vas a cuidar?",
      ask: ["Pudi se asoma entre los helechos: «¿Qué vas a hacer, guardián?»", "Pudi: «Mi familia vive cerca de aquí...»", "Pudi: «El bosque tardó miles de años en crecer.»"],
      happy: ["Pudi da saltitos: «¡Huele a bosque nuevo! Gracias, guardián.»", "Pudi: «¡Vi a mis primos volver al bosque! Estoy feliz.»"],
      sad: ["Pudi tiembla: «Hay menos lugares para esconderme...»", "Pudi: «Escuché motosierras toda la noche. Tengo miedo.»"],
      neutral: ["Pudi: «Mmm... el bosque sigue igual. Eso no está mal.»", "Pudi: «No pasó nada malo. Sigamos con cuidado.»"]
    },
    trivia: [
      { q: "El monito del monte es...", a: ["Un mono pequeño", "Un marsupial, pariente lejano del canguro", "Un roedor", "Un pájaro"], ok: 1 },
      { q: "¿Cuántos años puede vivir un alerce?", a: ["50 años", "200 años", "Más de 3.000 años", "10 años"], ok: 2 },
      { q: "¿Qué provoca el humo de leña húmeda en las ciudades del sur?", a: ["Más lluvia", "Contaminación del aire y enfermedades respiratorias", "Nada", "Más turistas"], ok: 1 },
      { q: "¿Qué pueblo originario habita la zona de Los Ríos?", a: ["Mapuche-huilliche", "Aymara", "Diaguita", "Yagán"], ok: 0 }
    ],
    feria: ["🍺", "🍯", "🍓", "🍄", "🧀", "🪵"],
    feriaNames: "cerveza artesanal, miel de ulmo, murta, digüeñes, queso de campo y artesanía en madera",
    bad: ["🔥", "🐕", "🪓", "🗑️"],
    dilemmas: [
      {
        title: "Los cisnes del río",
        text: "Una planta de celulosa quiere descargar sus residuos en un humedal donde viven cisnes de cuello negro.",
        options: [
          { label: "Permitir la descarga", fx: { n: -22, c: -8, e: 14 }, outcome: "Los cisnes enferman y muchos mueren. El humedal se vuelve noticia nacional por la tragedia." },
          { label: "Exigir tratamiento de aguas y monitoreo", fx: { n: 6, c: 8, e: -6 }, outcome: "La planta invierte en tratamiento. Los cisnes siguen en el humedal y la ciudadanía vigila." },
          { label: "Declarar el humedal Santuario", fx: { n: 12, c: 6, e: -10 }, outcome: "El humedal queda protegido y se convierte en un lugar de paseo en bote para ver aves." }
        ]
      },
      {
        title: "Alerce ilegal",
        text: "Descubres una red que saca madera de alerce muerto quemado, que es ilegal comercializar.",
        options: [
          { label: "Denunciar y aumentar fiscalización", fx: { n: 10, c: 2, e: -4 }, outcome: "La red cae y el alerce queda tranquilo. Algunos vecinos que vivían de eso están molestos." },
          { label: "Hacer la vista gorda", fx: { n: -12, c: 0, e: 6 }, outcome: "Siguen quemando alerces para poder venderlos como madera muerta. Un bosque milenario arde." }
        ]
      }
    ]
  },

  patagonia: {
    lat: 49,
    zone: {
      where: "Extremo sur de Chile, en las regiones de Aysén y Magallanes, hasta casi tocar la Antártica.",
      climate: "Frío y ventoso. Al oeste llueve mucho y hay glaciares; al este se abre la estepa seca.",
      facts: [
        "Los Campos de Hielo Sur son una de las mayores reservas de hielo del mundo fuera de los polos.",
        "El parque Torres del Paine recibe visitantes de todo el planeta cada año.",
        "Aquí vivieron pueblos como los aónikenk, kawésqar y selk'nam, adaptados al frío extremo."
      ]
    },
    companion: {
      idx: 0, nick: "Huenu",
      hello: "Bienvenido, guardián. Soy Huenu, un huemul. Mi especie está en el escudo de Chile, pero quedamos muy pocos. Confío en ti para cuidar estas montañas.",
      ask: ["Huenu te observa desde la ladera: «Elige con calma.»", "Huenu: «Quedamos tan pocos que cada decisión importa.»", "Huenu: «El viento trae noticias... ¿qué harás?»"],
      happy: ["Huenu levanta la cabeza orgulloso: «¡Nació una cría en el valle! Gracias.»", "Huenu: «El bosque de lenga está sano. Así da gusto vivir.»"],
      sad: ["Huenu se aleja despacio: «Cada vez nos cuesta más encontrar un lugar seguro.»", "Huenu: «Perdimos a dos de la manada este invierno...»"],
      neutral: ["Huenu: «Las montañas siguen en pie. Sigamos atentos.»", "Huenu: «Ni bueno ni malo. La Patagonia es paciente.»"]
    },
    trivia: [
      { q: "¿Qué dos animales aparecen en el escudo de Chile?", a: ["Puma y cóndor", "Huemul y cóndor", "Pudú y águila", "Zorro y loro"], ok: 1 },
      { q: "¿De dónde vienen los castores que hoy dañan la Patagonia?", a: ["Son nativos", "Fueron traídos desde Canadá en 1946", "Llegaron nadando desde África", "De Australia"], ok: 1 },
      { q: "En el choique (ñandú), ¿quién incuba los huevos?", a: ["La hembra", "El macho", "Nadie, se incuban solos", "Los abuelos"], ok: 1 },
      { q: "¿Qué son los Campos de Hielo Sur?", a: ["Un desierto", "Una de las mayores reservas de hielo fuera de los polos", "Una ciudad", "Un lago"], ok: 1 }
    ],
    feria: ["🐑", "🫐", "🧶", "🍖", "🎣", "🍫"],
    feriaNames: "lana de oveja, calafate, tejidos, cordero al palo, pesca con mosca y chocolate artesanal",
    bad: ["🦫", "🔥", "🗑️", "🐕"],
    dilemmas: [
      {
        title: "Cruceros a los glaciares",
        text: "Una naviera ofrece traer grandes cruceros hasta el frente de un glaciar, con miles de pasajeros.",
        options: [
          { label: "Aceptar cruceros grandes", fx: { n: -12, c: 2, e: 14 }, outcome: "Llegan miles de turistas, pero el ruido y los desechos alejan a delfines y lobos marinos del fiordo." },
          { label: "Solo embarcaciones pequeñas locales", fx: { n: 4, c: 10, e: 4 }, outcome: "Los lancheros locales llevan grupos pequeños. El fiordo sigue tranquilo y el dinero queda en la zona." }
        ]
      },
      {
        title: "Visones escapados",
        text: "Visones americanos escapados de antiguos criaderos de pieles atacan nidos de aves y peces de los ríos.",
        options: [
          { label: "Programa de trampeo con científicos", fx: { n: 12, c: 2, e: -6 }, outcome: "Las aves acuáticas vuelven a anidar en las orillas. Los pescadores notan más truchas y peces nativos." },
          { label: "Ignorarlo", fx: { n: -12, c: -2, e: 0 }, outcome: "Los visones se expanden por toda la cuenca y desaparecen nidos de patos y caiquenes." }
        ]
      }
    ]
  },

  chiloe: {
    lat: 42.5,
    zone: {
      where: "Sur de Chile, en la región de Los Lagos: una isla grande y decenas de islas más pequeñas en el mar interior.",
      climate: "Templado, húmedo y lluvioso. El mar marca la vida de todos los días.",
      facts: [
        "Sus iglesias de madera, construidas sin clavos metálicos, son Patrimonio de la Humanidad de la UNESCO.",
        "Chiloé tiene cientos de variedades de papas nativas, y es uno de los posibles orígenes de la papa en el mundo.",
        "Su mitología es famosa: el Caleuche, la Pincoya y el Trauco son parte de su cultura."
      ]
    },
    companion: {
      idx: 1, nick: "Chungo",
      hello: "¡Hola, hola! Soy Chungo, un chungungo, la nutria marina más pequeña del mundo. Floto de espalda comiendo jaibas. ¿Me ayudas a que este mar siga limpio?",
      ask: ["Chungo flota de espalda: «¿Y? ¿Qué decides?»", "Chungo: «El mar nos da todo, guardián.»", "Chungo: «La Pincoya dice que elijas con el corazón.»"],
      happy: ["Chungo da volteretas en el agua: «¡Hay jaibas por todas partes! ¡Gracias!»", "Chungo: «¡Vi una ballena azul pasar! El mar está feliz.»"],
      sad: ["Chungo: «El agua tiene un sabor raro... no me gusta.»", "Chungo se esconde en las rocas: «Encontré a un amigo enredado en una red.»"],
      neutral: ["Chungo: «El mar sigue igual. Eso ya es algo.»", "Chungo: «Mmm, ni fu ni fa. Sigamos.»"]
    },
    trivia: [
      { q: "¿Qué son los palafitos de Chiloé?", a: ["Botes de pesca", "Casas construidas sobre pilotes en el agua", "Un plato típico", "Iglesias"], ok: 1 },
      { q: "¿Cuál es el animal más grande que ha existido?", a: ["El tiranosaurio", "El elefante", "La ballena azul", "El tiburón ballena"], ok: 2 },
      { q: "¿Qué es una minga en Chiloé?", a: ["Un trabajo comunitario donde los vecinos se ayudan", "Una canción", "Una red de pesca", "Un tipo de papa"], ok: 0 },
      { q: "¿Qué reconocimiento tienen las iglesias de madera de Chiloé?", a: ["Ninguno", "Patrimonio de la Humanidad (UNESCO)", "Monumento a la lluvia", "Récord Guinness"], ok: 1 }
    ],
    feria: ["🥔", "🦪", "🧶", "🍲", "🍎", "🧺"],
    feriaNames: "papas nativas, choritos, lana tejida, curanto, chicha de manzana y cestería",
    bad: ["🛢️", "🗑️", "🧴", "🕸️"],
    dilemmas: [
      {
        title: "Boyas en la playa",
        text: "Las playas se llenan de boyas de plumavit que se desprenden de cultivos de mitílidos (choritos).",
        options: [
          { label: "Exigir boyas que no se deshagan", fx: { n: 10, c: 6, e: -6 }, outcome: "Los cultivos cambian sus boyas. Las playas quedan limpias y los pingüinos dejan de tragar plumavit." },
          { label: "Organizar limpiezas cada verano", fx: { n: 4, c: 8, e: -2 }, outcome: "Los voluntarios limpian, pero cada invierno llegan más boyas. Es un parche, no una solución." },
          { label: "No hacer nada", fx: { n: -12, c: -4, e: 4 }, outcome: "El plumavit se rompe en miles de pedacitos que terminan en el estómago de peces y aves." }
        ]
      },
      {
        title: "Iglesias y cruceros",
        text: "Llegan cruceros con miles de turistas a visitar las iglesias patrimoniales en pocas horas.",
        options: [
          { label: "Recibir todos los cruceros", fx: { n: -4, c: -6, e: 14 }, outcome: "Las calles colapsan unas horas y luego quedan vacías. Los vecinos sienten que su isla es una vitrina." },
          { label: "Rutas guiadas por vecinos y cupos", fx: { n: 2, c: 10, e: 6 }, outcome: "Los vecinos cuentan las leyendas del Caleuche y la Pincoya. Los turistas se van encantados." }
        ]
      }
    ]
  }
};

// Mezclar el contenido extra con los ecosistemas originales
for (const [key, extra] of Object.entries(window.ECO_EXTRAS)) {
  const eco = window.ECOSYSTEMS[key];
  const { dilemmas, ...rest } = extra;
  Object.assign(eco, rest);
  eco.dilemmas = eco.dilemmas.concat(dilemmas);
}

// Especies raras que a veces aparecen para fotografiar (una por ecosistema)
window.RARE = {
  atacama: { emoji: "🦉", name: "Tucúquere", sci: "Bubo magellanicus", status: "Preocupación menor",
    fact: "Es el búho más grande de Chile. Caza de noche y ayuda a controlar las plagas de roedores.",
    threat: "Atropellos, venenos para ratones y pérdida de las quebradas con vegetación.",
    help: "No usar venenos contra roedores en el campo y respetar sus nidos en las quebradas." },
  valdiviano: { emoji: "🦉", name: "Concón", sci: "Strix rufipes", status: "Preocupación menor",
    fact: "Un búho de patas rojizas que vive en bosques antiguos. Su nombre imita su canto.",
    threat: "Tala de bosques antiguos con árboles huecos, donde anida.",
    help: "Proteger los árboles viejos y huecos del bosque nativo." },
  patagonia: { emoji: "🦨", name: "Chingue patagónico", sci: "Conepatus humboldtii", status: "Preocupación menor",
    fact: "Cuando se siente amenazado lanza un líquido de olor muy fuerte. Come insectos y pequeños animales de la estepa.",
    threat: "Atropellos y ataques de perros.",
    help: "Manejar despacio de noche en la estepa y mantener a los perros controlados." },
  chiloe: { emoji: "🐬", name: "Delfín chileno", sci: "Cephalorhynchus eutropia", status: "Casi amenazado",
    fact: "Es el único delfín que vive solo en Chile. Es pequeño, oscuro y muy tímido.",
    threat: "Redes de pesca, salmoneras y tráfico de embarcaciones.",
    help: "Hacer avistamientos manteniendo distancia y apoyar la pesca responsable." }
};
