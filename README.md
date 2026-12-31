# Amigo invisible

Un amigo invisible sin servidor, sin cuentas y sin internet. Quien organiza hace el sorteo en su móvil y manda un único código al grupo. Cada persona lo pega en su app y solo puede abrir su resultado.

Hay versión Android (APK, sin permiso de internet) y versión web para iPhone, que funciona sin conexión después de abrirla una vez.

**Versión web:** https://campopenedo.github.io/amigo-invisible/ (en iPhone, ábrela en Safari y añádela a la pantalla de inicio)

## Cómo se usa

1. Cada persona manda su código de entrada a quien organiza, por el chat que sea.
2. Quien organiza los pega, pone fecha, lugar y tope, y sortea.
3. Manda el código del grupo. Cada uno lo pega y ve a quién regala.

## Cómo funciona

- **Llaves.** Cada app crea un par X25519. La pública viaja en el código de entrada; la privada no sale del móvil, salvo que su dueño guarde una copia.
- **Sorteo.** Se baraja a todos y cada uno regala al siguiente: sirve igual con pares e impares y nadie se toca a sí mismo. Si hay parejas excluidas, se vuelve a barajar; si aun así no sale, se busca cualquier reparto válido con emparejamiento por caminos alternos. El azar sale de `crypto.getRandomValues`.
- **Sobres.** Cada resultado se cifra con la llave pública de su dueño y una llave de un solo uso (X25519 + XSalsa20-Poly1305). Todos miden lo mismo y van mezclados.
- **Firma.** El código del grupo va firmado (Ed25519) con una llave propia de cada sorteo. Nadie más puede cambiar la cita ni anular el sorteo.
- **Versiones.** Si se repite el sorteo o cambia la fecha, el código nuevo sustituye al anterior y el viejo se rechaza.

La criptografía es de [TweetNaCl.js](https://github.com/dchest/tweetnacl-js) 1.0.3 (`app/nacl.js`), sin modificar.

## Estilos

La app cambia de colores y de guirnalda según el día: 13 fiestas y, el resto del año, las cuatro estaciones. Cada estilo tiene versión clara y oscura. Está todo en `app/temas.js`, con dibujos SVG propios, y una prueba comprueba el contraste de todos.

## Qué no protege

- El sorteo se hace en el móvil de quien organiza. Con una app modificada podría ver o amañar el resultado.
- La app no comprueba que un código de entrada sea de quien dice ser: eso lo da el chat por el que llega.
- Quien organiza puede leer las listas de deseos, y las huellas de a quién regaló cada uno en sorteos ya pasados, que sirven para no repetir.
- Quien cargue la copia de otra persona adopta su llave, y esa persona podría abrir sus resultados. La app avisa antes de cargarla.
- Los datos se guardan sin cifrar dentro de la app. Los protege el bloqueo del móvil.

## Carpetas

| Carpeta | Qué hay |
|---|---|
| `app/` | La app. `cifra.js`, `sorteo.js` y `datos.js` no tocan la pantalla; `app.js` es la pantalla |
| `android/` | La envoltura Android, en Java y sin librerías |
| `web/` | Lo que añade la versión web |
| `docs/` | La web ya preparada para GitHub Pages |
| `test/` | Las pruebas |

## Probar y compilar

```
node test/nucleo.js                             # cifrado, sorteo y datos
node test/temas.js                              # estilos, fechas y contraste
npm i playwright-core && node test/pantallas.js  # 4 móviles simulados en Chrome
web/build.sh                                    # prepara docs/
CLAVES=/ruta/a/tus/claves android/build.sh      # APK firmada en dist/
```

Para compilar la APK hacen falta aapt, dalvik-exchange, zipalign, apksigner y el `android.jar` de la API 23. La firma no está en el repositorio.
