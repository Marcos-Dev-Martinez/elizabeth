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

## Ojo con el `{3,8}`

El código de sala se genera así:

```js
Math.random().toString(36).substring(2, 6)
```

Eso **no siempre da 4 caracteres**. `Math.random()` puede devolver un número que
en base 36 salga más corto, y entonces el código tiene 3. Con el patrón antiguo
`{4}`, esas salas quedaban bloqueadas sin que nadie entendiera por qué: el quiz
simplemente no funcionaba de vez en cuando.

`{3,8}` acepta de 3 a 8 caracteres y deja margen si algún día alargas el código.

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
