# Guardianes de Chile 🌿

Juego web educativo creado para el **Hackathon Powered by AWS – Reto 4 (Videojuego web)**.

🎮 **Juega aquí:** [nateblate.github.io/guardianes-de-chile](https://nateblate.github.io/guardianes-de-chile/) (link corto, te lleva al juego en AWS)

☁️ **Link directo en AWS CloudFront:** https://d16aomk8dut7y7.cloudfront.net

Eliges un ecosistema real de Chile (Desierto de Atacama, bosque valdiviano, Patagonia o mar de Chiloé), te conviertes en su guardián junto a un compañero animal y enfrentas dilemas ambientales reales: litio, represas, salmoneras, incendios, especies invasoras... Cada decisión mueve tres barras: 🌱 Naturaleza, 👥 Comunidad y 💰 Economía. Si una llega a 0, pierdes.

Lo especial: **las decisiones tienen consecuencias años después**. Una IA (Amazon Bedrock) narra qué le pasó al territorio por lo que elegiste, y tu compañero animal responde tus preguntas en un chat. Al terminar, tu puntaje suma al **ranking en línea por región de Chile**, guardado en Amazon DynamoDB.

## Qué aprendes jugando

- Cómo funcionan los ecosistemas de Chile y sus especies amenazadas (huemul, pudú, huillín, flamenco andino...).
- Que casi ninguna decisión ambiental es gratis: siempre hay que equilibrar naturaleza, comunidad y economía.
- Que los efectos de una decisión pueden aparecer mucho tiempo después.

## Arquitectura en AWS

```mermaid
flowchart LR
    J["👧 Jugador<br/>(navegador)"] -->|HTTPS| CF["Amazon CloudFront<br/>CDN + HTTPS"]
    CF -->|Origin Access Control| S3[("Amazon S3<br/>bucket privado<br/>HTML · CSS · JS")]
    J -->|"POST /narrate · /chat · /score · /ranking<br/>(CORS solo desde CloudFront)"| URL["Lambda Function URL"]
    URL --> L["AWS Lambda<br/>guardianes-narrador<br/>Node.js · arm64"]
    L -->|Converse API| B["Amazon Bedrock<br/>Amazon Nova 2 Lite"]
    L -->|"/score · /ranking"| D[("Amazon DynamoDB<br/>guardianes-ranking")]
    L -.->|logs| CW["Amazon CloudWatch"]
```

| Servicio | Para qué lo usamos |
|---|---|
| **Amazon S3** | Guarda los archivos del juego en un bucket **privado** (sin acceso público). |
| **Amazon CloudFront** | Entrega el juego rápido y con HTTPS en todo el mundo. Es el único que puede leer el bucket (Origin Access Control). |
| **AWS Lambda** | La función `guardianes-narrador` recibe la decisión del jugador y arma la petición a la IA. Se expone con una Function URL con CORS limitado al dominio del juego. |
| **Amazon Bedrock** | El modelo **Amazon Nova 2 Lite** narra las consecuencias de cada decisión y hace hablar al compañero animal. |
| **Amazon DynamoDB** | Tabla `guardianes-ranking` (bajo demanda) con el mejor puntaje de cada jugador. La Lambda suma los puntos por región de Chile o país y arma el ranking que ven todos. |
| **Amazon CloudWatch** | Registra los logs y errores de la Lambda. |

### Decisiones de diseño

- **Ranking justo.** Cada jugador guarda solo su mejor partida (escritura condicional en DynamoDB), los nombres se limpian y los puntajes imposibles se rechazan. Si no hay conexión, el juego muestra el ranking guardado en el navegador.
- **Funciona aunque la IA falle.** Cada dilema tiene un texto de respaldo escrito a mano. Si Bedrock no responde en 7 segundos, el juego usa ese texto y sigue sin cortes. También se puede jugar sin internet abriendo `index.html`.
- **Costos controlados.** Cada llamada a Bedrock tiene un tope de 260 tokens de salida y las entradas se recortan en la Lambda. Una narración cuesta menos de US$0,001. Sin servidores encendidos: S3, CloudFront y Lambda cobran solo por uso.
- **Seguro por defecto.** Bucket privado, HTTPS obligatorio, CORS restringido al dominio de CloudFront, y el prompt pide contenido apto para niños y niñas.
- **Etiquetas.** Los recursos llevan la etiqueta `Proyecto = GuardianesDeChile`.

## Estructura del repositorio

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura de las pantallas (inicio, juego, final) |
| `styles.css` | Diseño visual |
| `config.js` | URL de la API de IA (vacía = modo sin internet) |
| `data.js` | Ecosistemas, especies, dilemas y textos de respaldo |
| `consequences.js` | Decisiones que vuelven como nuevos dilemas años después |
| `game.js` | Lógica principal del juego, certificado y ranking |
| `chat.js` | Chat con el compañero animal (IA o respuestas locales) |
| `stage.js`, `scenes.js` | Escenario animado del ecosistema |
| `care.js`, `extras.js`, `photos.js`, `sound.js` | Cuidado del compañero, minijuegos, fotos de especies y sonido |
| `backend/narrador/index.mjs` | Código de la Lambda: narración con Amazon Bedrock y ranking con DynamoDB |
| `docs/index.html` | Link corto en GitHub Pages que redirige al juego en CloudFront |

## Cómo desplegarlo en tu propia cuenta de AWS

1. **S3:** crea un bucket privado y sube los archivos del juego a la raíz (sin la carpeta `backend`).
2. **CloudFront:** crea una distribución con el bucket como origen, activa "Allow private S3 bucket access to CloudFront" y define `index.html` como *default root object*.
3. **DynamoDB:** crea la tabla `guardianes-ranking` con clave de partición `pk` (String), modo bajo demanda.
4. **Lambda:** crea una función Node.js, pega `backend/narrador/index.mjs`, sube el timeout a 15 s y dale permisos `bedrock:InvokeModel`, `dynamodb:UpdateItem` y `dynamodb:Scan` sobre la tabla. Variables opcionales: `TABLE_NAME` (por defecto `guardianes-ranking`), `MODEL_ID` (por defecto `us.amazon.nova-2-lite-v1:0`), `BEDROCK_REGION` (por defecto `us-east-1`) y `MAX_TOKENS` (por defecto 260).
5. **Function URL:** auth `NONE`, CORS con tu dominio de CloudFront, método `POST` y encabezado `content-type`.
6. Pon la Function URL en `apiUrl` de `config.js`, súbelo a S3 y crea una invalidación `/*` en CloudFront.

## Equipo

**Jaime Silva López (Nathan)**

Proyecto creado para el Hackathon Powered by AWS (Chile, diciembre 2026), con ayuda de Claude Code.
