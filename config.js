// Configuración del juego.
// apiUrl apunta a la Lambda con Bedrock. Si la IA falla o tarda,
// el juego usa los textos de respaldo de data.js.
// Déjalo en "" para jugar 100% sin internet.
window.GAME_CONFIG = {
  apiUrl: "https://jluyrqypz3yykwixvkwxpbg6ge0twpcb.lambda-url.us-east-2.on.aws/", // Lambda guardianes-narrador + Bedrock
  apiTimeoutMs: 7000,  // si la IA tarda más que esto, usamos el texto de respaldo
  turns: 6,            // dilemas por partida
  yearsPerTurn: 4      // años que pasan entre cada decisión
};
