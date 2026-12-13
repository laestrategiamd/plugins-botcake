# Fase 3: el montaje en Botcake

Todo se hace con el navegador automatizado del plugin, sobre la sesion del usuario. Tu
haces los clics; el usuario solo inicia sesion. Se monta **una cuenta a la vez**: primero
Facebook o Instagram, la que el usuario prefiera, y la otra en la siguiente tanda.

> 🔴 **Despues de cada pantalla, compruebas.** Botcake muestra cosas como guardadas antes
> de guardarlas. Nunca digas "listo" sin haber vuelto a mirar la pantalla.

**Como se navega:** en cada pantalla, busca el elemento por el texto que lleva (boton,
pestaña, casilla), haz clic, y vuelve a mirar la pantalla antes del siguiente clic. Las
referencias a elementos cambian cada vez que la pantalla cambia: no reutilices una vieja.
Evita las fotos de pantalla: gastan mucho. Usa la lectura de la pantalla como texto, y
las fotos solo cuando el usuario tenga que ver algo.

Desde el rediseno de 2026, la pantalla de comentarios de Botcake separa las funciones
basicas de las avanzadas. Si una pestana o un interruptor de esta guia no esta donde dice,
buscalo en la parte de funciones avanzadas de esa misma pantalla antes de darlo por
perdido. Las direcciones (`botcake.io/<identificador>/comment`) no cambiaron.

> 🔴 **Los interruptores de arriba de la pantalla de comentarios guardan al instante**, sin
> pasar por "Guardar y activar": "Respuesta automatica a comentarios", "Bandeja de entrada
> automatica" y los de la IA (es probable que "Responder segun publicaciones especificas",
> en la misma fila, tambien). Y guardar el primer texto publico puede encender solos los dos
> primeros. Por eso el orden de esta fase:
> primero el mensaje privado (paso 2, no responde a nadie), despues el "si" del usuario, y
> solo despues la pantalla de comentarios (pasos 3 a 6).

---

## Paso 1. Entrar `[el usuario inicia sesion]`

1. Abre `https://botcake.io` en el navegador automatizado.
2. Dile: *"Se abrio Botcake. Inicia sesion tu ahi, con Facebook o con tu cuenta de
   Pancake. Yo no veo ni necesito la contrasena. Cuando veas tu pagina, escribeme
   listo."*
3. Cuando confirme, entra a la pagina o cuenta que se va a montar. **Comprueba el nombre
   de la marca** en la barra lateral antes de tocar nada: es facil quedar en otra cuenta.
   Las cuentas de Instagram tienen un identificador que empieza por `igo_`; las de
   Facebook, un numero. Anota el identificador en `mis-comentarios.json`
   (`cuentas.<red>.identificador`): sale en la direccion de la pantalla,
   `botcake.io/<identificador>/...`.

Si al entrar aparece un aviso de Meta que tapa la pantalla, cierralo (la X o la tecla
Escape) antes de seguir; si no, los clics no llegan.

---

## Paso 2. El mensaje privado con sus cinco versiones

Es un flujo, o sea un pequeño camino de pasos que Botcake ejecuta. Su primer paso es un
**aleatorizador**: un reparto al azar entre las cinco versiones del mensaje.

1. Ve a `botcake.io/<identificador>/flows`.
2. **Añadir nuevo** > **Nuevo flujo** > nombre `DM Facebook` (o `DM Instagram`) >
   **Confirmar**. Se abre el editor.
3. En "Elegir primer paso" elige **Aleatorizador**.
4. Vienen dos variaciones. Pulsa **Nueva variacion** tres veces, hasta tener cinco.
   Compruebalo contando las casillas de porcentaje: tienen que ser cinco.
5. Escribe `20` en cada casilla de porcentaje. El total tiene que decir `100%`.
6. Conecta cada opcion (A, B, C, D, E) a un mensaje:
   - En la opcion, **Elegir el siguiente paso** > **Seleccionar mensaje**.
   - La opcion A crea el mensaje sola (aparece como `Flujo #2`).
   - Las opciones B a E abren una ventana "Seleccionar mensaje": pulsa **Crear nuevo**,
     aparece un `Flujo #N` nuevo en la lista, **haz clic sobre ese `Flujo #N`** y
     **Confirmar**.
7. Escribe cada mensaje: en "Pasos adjuntos" haz clic en el paso (`Flujo #N`), pulsa el
   lapiz (**Cambiar nombre**) y ponle `DM FB 01` a `DM FB 05` (o `DM IG 0N`), Enter. Haz
   clic en el cuadro del mensaje (dice `0/1200`) y escribe el texto aprobado. Para volver
   a las opciones, haz clic en el paso inicial `Aleatorizador #1`.
8. **Solo en Instagram, en `DM IG 05`:** el boton "Ir a WhatsApp".
   - **Agregar boton** > aparece "Boton #1" > haz clic en "Boton #1".
   - En la ventanita "Editar boton": titulo `Ir a WhatsApp` > **Abrir sitio web** > en la
     casilla de la direccion escribe `https://wa.me/<pais><numero>` > **Guardar** (el de
     la ventanita, no el del flujo). Si ese Guardar no responde al clic, este codigo lo
     pulsa por dentro de la pagina:
     ```js
     () => { const tip = [...document.querySelectorAll('[role="tooltip"]')].find(t => t.textContent.includes('Editar botón')); const b = [...tip.querySelectorAll('button')].find(x => x.textContent.trim() === 'Guardar'); b.click(); }
     ```
9. Guarda el flujo con el boton del encabezado: dice **Guardar** si es nuevo y
   **Actualizar** si ya existia. Los dos guardan.
10. **Comprueba:** recarga la pagina del flujo y cuenta que siguen los cinco pasos con su
    texto. Anota el nombre del flujo en `mis-comentarios.json` (`cuentas.<red>.flujo_privado`).

---

## Antes del paso 3: el "si"

El flujo del paso 2 no le escribe a nadie mientras no este enlazado. Lo que sigue si: en la
pantalla de comentarios todo guarda al instante y desde el primer texto la pagina puede
empezar a responder a clientes reales. Antes de abrirla, pregunta con estas palabras:

> "El mensaje privado ya esta listo. Lo que sigue es cargar las respuestas en la pantalla de
> comentarios de Botcake, y esa pantalla se enciende sola al guardar: desde que cargue el
> primer texto, cada persona que comente en tu pagina va a recibir la respuesta publica y el
> mensaje privado, y se van a ocultar los comentarios con telefonos, enlaces o las palabras
> de la lista. ¿Lo cargo y lo enciendo?"

Sin un "si" con palabras, no abres `botcake.io/<identificador>/comment`. Si dice que no o
que despues, guardas `mis-comentarios.json` con `encendido: false` y ahi queda: el mensaje
privado queda listo y los textos aprobados quedan guardados para el dia que diga que si.

---

## Paso 3. Las seis respuestas publicas

1. Ve a `botcake.io/<identificador>/comment`, pestaña **Comentarios**. Lee primero como
   estan los interruptores de arriba y no toques **Responder segun publicaciones
   especificas**: encendido, solo responden las publicaciones configuradas una por una y
   todo lo que montas aqui deja de aplicar al resto.
2. Enciende los interruptores **Respuesta automatica a comentarios** y **Bandeja de
   entrada automatica** (guardan al instante). Si la pantalla dice "Has desactivado la
   respuesta automatica", es que el primero esta apagado: enciendelo y aparece el panel.
3. En "Comentarios predeterminados": el primero con **Crear nuevo**; los otros cinco con
   **Añadir nuevo** (aparece despues de guardar el primero).
4. En la ventana, escribe el texto en el cuadro "Responder comentario nivel 1". Al
   teclear `{{user_full_name}}` tal cual, Botcake lo convierte en una pastilla con el
   nombre. Comprueba que la pastilla quedo dentro del texto. **Guardar**. Si el cuadro no
   acepta el texto, mira si empieza por `{{user_full_name}}`: lo rechaza; el nombre va
   despues del saludo.
5. **Comprueba:** al terminar tienen que verse seis tarjetas, cada una con su texto y su
   pastilla de nombre.

Para corregir un texto ya guardado: el boton que se ve en la tarjeta es **Eliminar**, no
editar. Para editar, haz clic **sobre el texto** de la tarjeta: se abre "Editar respuesta
al comentario". Dentro, clic en el cuadro, seleccionar todo (Ctrl+A o Cmd+A), borrar,
escribir el nuevo (la pastilla se vuelve a formar) y **Guardar**.

---

## Paso 4. Enlazar el mensaje privado

1. Pestaña **Bandeja de entrada** > fila "Contenido de la bandeja de entrada del
   comentario".
2. La fila tiene dos botones sin nombre. **El segundo** (el icono de enlazar) abre la
   ventana "Elegir un mensaje" para escoger un flujo que ya existe. El primero abre un
   editor distinto ("Private Replies"): si lo abres por error, **Cancelar**.
3. En "Elegir un mensaje", marca `DM Facebook` (o `DM Instagram`) > **Confirmar**. Se
   abre una vista del flujo > **Guardar**.
4. **Comprueba:** la fila tiene que mostrar el nombre del flujo enlazado.

---

## Paso 5. La moderacion

Pestaña **Otras configuraciones**.

**General:** solo en Facebook, enciende "Me gusta automatico en comentarios despues de que
Botcake responda". Instagram no tiene esa opcion. Lo de "Transmision en vivo" y "grupo",
si aparece, se deja apagado.

**Ocultar comentarios:**

1. Enciende **Comentarios con numero de telefono**.
2. Enciende **Comentarios contienen palabra clave**. Aparece una casilla para escribir:
   teclea cada palabra de la lista aprobada y pulsa Enter despues de cada una (todas las
   de `mis-comentarios.json`). Enciende **Bloquear usuario que comenta la palabra clave** y
   deja **apagado** **Eliminar comentario que incumple las normas**: el comentario se oculta,
   no se borra.
3. Enciende **Comentarios contienen enlace** y deja marcado "Todos los enlaces".
4. "Ocultar todos los comentarios" y "Comentarios con imagenes, video, sticker o GIF" se
   quedan apagados.

**Comprueba:** vuelve a leer la pantalla y confirma los interruptores encendidos, que
«Eliminar comentario» quedo apagado, y que estan cargadas todas las palabras (cuentalas
contra la lista).

---

## Paso 6. Guardar y activar, y comprobar

Con el "si" ya dado (antes del paso 3), pulsa **Guardar y activar** (boton del encabezado
de `botcake.io/<identificador>/comment`). Si el clic no responde, este codigo lo pulsa por
dentro de la pagina:

```js
() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Guardar y activar'); b.click(); }
```

Puede tardar mas de un minuto sin mostrar ningun aviso. No lo pulses otra vez ni corras el
codigo dos veces: espera un minuto y sigue con la comprobacion.

**Comprueba:** recarga la pagina y lee tres cosas: que "Respuesta automatica a comentarios"
y "Bandeja de entrada automatica" siguen encendidos, que "Responder segun publicaciones
especificas" sigue apagado, y que en la pestaña Bandeja de entrada sigue el flujo `DM ...`
enlazado. Sin recargar no vale: la pantalla puede mostrar todo encendido sin haberlo
guardado.

Aqui termina la Fase 3. Guarda `mis-comentarios.json` (`cuentas.<red>.montado: true` y
`cuentas.<red>.encendido: true`).

---

## Opcional: que responda el bot del primer recorrido

Si el usuario ya monto su agente de inteligencia artificial con la skill hermana, Botcake
puede usarlo para responder los comentarios en vez de los seis textos fijos. Ofrecelo solo
si lo pide, y tocalo solo con su "si": cada interruptor de esta parte guarda al instante y
cambia lo que reciben sus clientes desde ese momento.

1. Antes: Botcake AI tiene que estar conectado en la pagina (Botcake > **Configuracion** >
   **Integraciones** > tarjeta **AI**). Consume saldo de Botcake AI como cualquier respuesta
   del agente.
2. En `botcake.io/<identificador>/comment`, pestana **Botcake AI**: enciende **IA responde
   comentarios** y, si tambien quiere que conteste el mensaje privado, **IA responde en la
   bandeja**. Los dos guardan solos.
3. Al encender aparece **Seleccionar agente**: una lista con el numero del agente encima de
   su nombre. Elige el del primer recorrido; elegir tambien guarda solo.
4. **Comprueba:** recarga y lee que los interruptores y el agente quedaron.

Con la IA encendida, la pestana Comentarios esconde los seis textos fijos: siguen guardados
y vuelven a verse al apagar la IA. La IA lee el comentario y la publicacion para contestar.
Si la IA falla, responde uno de los seis textos.

Y un aviso: el interruptor de arriba **Responder segun publicaciones especificas**, si se
enciende, hace que solo respondan las publicaciones configuradas una por una, y esta
configuracion general **deja de aplicar a todas las demas**. Si un dia los posts dejan de
responder, eso es lo primero que se revisa.
