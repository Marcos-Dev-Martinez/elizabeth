# Elizabeth I — The Virgin Queen

Web educativa sobre Isabel I de Inglaterra, con línea de tiempo, logros, desafíos históricos y un **quiz multijugador en tiempo real** al estilo Kahoot. Trabajo de clase de inglés.

**En vivo:** https://queen-elizabeth-i.web.app

## Tecnologías

- HTML5
- CSS3
- JavaScript
- Firebase Realtime Database
- Firebase Hosting

## Qué tiene de particular

- El quiz tiene dos pantallas: el anfitrión proyecta las preguntas y genera un código de sala, y los jugadores responden desde su móvil.
- Puntuación por velocidad de respuesta y ranking en vivo entre pregunta y pregunta. El tiempo lo mide el servidor, no el reloj de cada móvil.
- Las salas se borran solas al terminar la partida o al cerrar la pantalla del anfitrión.
- Cada jugador escribe solo en su hueco, así que dos respuestas a la vez no se pisan. Si recarga la página, vuelve a su partida.
- **Reglas de Realtime Database** que cierran la raíz y solo permiten acceder a los nodos de una sala concreta.
- Tipografías servidas desde la propia web y navegable con teclado.
- Página de privacidad que pide usar apodo en lugar del nombre real y contempla el límite de 14 años del artículo 7 de la LOPDGDD.

## Estructura

```
firebase.json     Configuración de Firebase Hosting y cabeceras de caché
.firebaserc       A qué proyecto de Firebase se despliega
public/           Todo lo que se publica
  quiz-host.html    La pantalla del proyector (aquí están las preguntas)
  quiz-player.html  La del móvil
  quiz-db.js        Lo que comparten: leer, guardar y borrar salas
```

## Cómo desplegarlo

```bash
firebase deploy
```

---

Hecho por **Marcos Martínez** — desarrollador web en Valencia.
