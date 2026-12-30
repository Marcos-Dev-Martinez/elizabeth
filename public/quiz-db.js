// ─────────────────────────────────────────────────────────────────────────
// Lo que comparten la pantalla del anfitrión y la de los jugadores.
// Se habla con la base de datos de Firebase con fetch, sin librerías.
//
// Cada sala son estos nodos (ver database.rules.LEEME.md):
//   quiz_CODIGO_status      en qué momento va la partida
//   quiz_CODIGO_players     { idJugador: { name, joined } }
//   quiz_CODIGO_scores      { idJugador: { name, total, last } }
//   quiz_CODIGO_answers_N   { idJugador: { a, at } }
//
// La clave es un id al azar y no el nombre: así el nombre puede llevar
// puntos o emojis, y cada jugador escribe solo en su hueco. Antes cada uno
// reescribía la lista entera y, si dos respondían a la vez, uno borraba al otro.
// ─────────────────────────────────────────────────────────────────────────
const FB = 'https://queen-elizabeth-i-default-rtdb.firebaseio.com';
const TOTAL_QUESTIONS = 15;
const QUESTION_TIME = 20;

// Firebase lo cambia por la hora de su servidor. Los relojes de los móviles
// no van a la vez, y los puntos dependen de quién contesta antes.
const SERVER_TIME = { '.sv': 'timestamp' };

const wait = ms => new Promise(ok => setTimeout(ok, ms));

// Guarda y devuelve lo guardado (con la hora ya puesta), o undefined si falla
async function saveState(room, key, val) {
  for (let intento = 0; intento < 3; intento++) {
    try {
      const r = await fetch(`${FB}/quiz_${room}_${key}.json`, { method: 'PUT', body: JSON.stringify(val) });
      if (r.ok) return await r.json();
      if (r.status === 401) return undefined; // lo han parado las reglas: insistir no sirve
    } catch (e) { /* sin conexión: se vuelve a probar */ }
    await wait(500);
  }
  return undefined;
}

// Devuelve lo que hay, null si no existe y undefined si no hay conexión
async function loadState(room, key) {
  try {
    const r = await fetch(`${FB}/quiz_${room}_${key}.json`);
    return r.ok ? await r.json() : undefined;
  } catch (e) { return undefined; }
}

// Borra una sala entera de una vez
function roomNodes(room) {
  const nodos = {};
  ['status', 'players', 'scores'].forEach(k => { nodos[`quiz_${room}_${k}`] = null; });
  for (let i = 0; i < TOTAL_QUESTIONS; i++) nodos[`quiz_${room}_answers_${i}`] = null;
  return JSON.stringify(nodos);
}

async function deleteRoom(room) {
  try {
    const r = await fetch(`${FB}/.json`, { method: 'PATCH', body: roomNodes(room) });
    return r.ok;
  } catch (e) { return false; }
}

// Lo mismo, para cuando se cierra la pestaña: el navegador lo envía aunque
// la página ya no esté. Solo sabe hacer POST, por eso el parámetro.
function deleteRoomOnExit(room) {
  return navigator.sendBeacon(`${FB}/.json?x-http-method-override=PATCH`, roomNodes(room));
}

function randomCode(letras, largo) {
  const n = crypto.getRandomValues(new Uint32Array(largo));
  return Array.from(n, x => letras[x % letras.length]).join('');
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const pantalla = document.getElementById(id);
  pantalla.classList.add('active');
  pantalla.focus({ preventScroll: true }); // para que el lector de pantalla empiece por aquí
  window.scrollTo(0, 0);
}
