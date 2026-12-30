# Las reglas de la base de datos — por qué son así

`database.rules.json` **no puede llevar comentarios**. Las reglas de Realtime
Database son JSON estricto, y el JSON no admite `//`. Si le metes comentarios,
`firebase deploy` falla con:

```
Error: Syntax error in database rules:
2:3: Expected 'rules' property.
```

(Dice eso porque lo primero que encuentra no es la clave `rules`, que tiene que
ser la única de primer nivel.)

Por eso la explicación vive aquí, en un archivo aparte.

---

## Qué hacen

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "$nodo": {
      ".read":  "$nodo.matches(/^quiz_[A-Z0-9]{3,8}_[a-zA-Z0-9_]+$/)",
      ".write": "$nodo.matches(/^quiz_[A-Z0-9]{3,8}_[a-zA-Z0-9_]+$/)"
    }
  }
}
```

**La raíz está cerrada** (`.read: false`, `.write: false`). Eso es lo importante:
antes esta base de datos estaba abierta de par en par. El quiz lee y escribe por
REST sin login, y eso sólo funcionaba permitiéndolo todo a todo el mundo. Como
la URL está a la vista en el código de la página, **cualquiera podía descargarse
la base entera o borrarla con un solo comando** — incluidos los nombres de tus
compañeros de clase.

**`$nodo` es un comodín**: vale para cualquier nodo que cuelgue de la raíz. La
condición dice que sólo se puede leer o escribir si el nombre del nodo encaja
con el patrón `quiz_CODIGO_loquesea`. Así no se puede volcar la base completa
(la raíz sigue cerrada), ni vaciarla, ni ensuciarla con nodos inventados.

## El `{3,8}`

Los códigos de sala tienen siempre 4 caracteres. El patrón acepta de 3 a 8 para
dejar margen si algún día se alargan.

## Qué se guarda y cuándo se borra

| Nodo | Qué lleva |
|---|---|
| `quiz_CODIGO_status` | En qué momento va la partida |
| `quiz_CODIGO_players` | `{ id: { name, joined } }` |
| `quiz_CODIGO_scores` | `{ id: { name, total, last } }` |
| `quiz_CODIGO_answers_0` … `_14` | `{ id: { a, at } }` |

La clave es un id al azar, no el nombre. `at` y `joined` los pone el servidor.

- Las respuestas de una pregunta se borran al empezar la siguiente.
- La sala entera se borra 90 segundos después del ranking final, al pulsar
  «Play Again» o al cerrar la pantalla del anfitrión.
- Si el ordenador se apaga a mitad de partida, se borra la próxima vez que se
  abra el quiz en ese mismo navegador, pasadas tres horas.

## Lo que estas reglas NO arreglan

El quiz no tiene cuentas. Quien conozca un código de sala puede leer y escribir
en esa sala. Es inherente al diseño y no se arregla con reglas: haría falta
autenticación. Las salas duran una partida, así que el riesgo es pequeño.

## Cómo se despliegan

Desde la carpeta `elizabeth`:

```
firebase deploy
```

**Sin `--only hosting`** — si pones eso, sube la web pero no las reglas.
