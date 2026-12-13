# Fases 6 y 7: conectar y montar

Aqui se construye el bot de verdad. Casi todo lo haces tu con `mibot`; el usuario pone las
manos solo donde la plataforma no deja otra salida, y siempre con un clic mientras tu le
dices exactamente donde. **Los dos tipos de paso estan marcados.**

> 🔴 **La regla de esta fase: despues de cada paso, compruebas.** Botcake tiene varias
> pantallas que muestran el cambio hecho **antes** de guardarlo, varios botones que abren
> una segunda confirmacion, y respuestas que dicen "success" sin haber guardado nada. Es
> facilisimo dar por hecho que guardo cuando no guardo. Nunca digas "listo" sin haberlo
> leido de vuelta. Cada subcomando de `mibot` relee y te lo dice, y `mibot verificar` lo
> revisa todo junto al final.

Todos los comandos se corren **desde la carpeta del proyecto del usuario**.

---

## FASE 6: Conexion

### Paso 1. Abrir Botcake en el navegador automatizado `[lo haces tu]`

Con la herramienta del navegador del plugin, abre `https://botcake.io`. Si el usuario tiene
Google Chrome, se usa ese y no hay que instalar nada. Si la herramienta responde que no
encuentra un navegador, instala uno con:

```bash
npx playwright install chromium
```

Tarda un par de minutos la primera vez. Avisale.

### Paso 2. El usuario inicia sesion `[lo hace el usuario]`

Con Botcake abierto en el navegador automatizado, dile, tal cual:

> "Se abrio una ventana del navegador en Botcake. **Inicia sesion tu ahi**, con tu correo y
> tu contrasena. Yo no las veo ni las necesito. Cuando ya estes dentro y veas tu pagina,
> escribeme *listo*."

**Tu no pides usuario ni contrasena, nunca.** Si el usuario te las escribe en el chat de
todos modos: diselo, pidele que cambie la contrasena, y sigue con este mismo procedimiento.

La sesion queda guardada en el perfil del navegador, asi que en las siguientes tandas ya no
tiene que volver a entrar.

### Paso 3. Guardar la llave de sesion y elegir la pagina `[lo haces tu]`

La llave de sesion esta en las cookies del navegador (`token_jwt`). **No la traigas al
chat:** la guardas directo a un archivo. Con la herramienta `browser_evaluate` del navegador
del plugin, en la pestana de Botcake, corre esta funcion con la opcion
`filename: ".botcake-llave"`:

```js
() => document.cookie.split('; ').find(c => c.startsWith('token_jwt=')).slice(10)
```

El archivo queda en la carpeta del proyecto y la llave no aparece en la conversacion.
Enseguida:

```bash
mibot sesion --archivo .botcake-llave
```

`mibot` comprueba que la llave empiece por `eyJ`, la guarda en `.botcake-sesion` y **borra
`.botcake-llave`**. Si dice que no tiene la forma correcta, se leyo otra cosa: repite este
paso. Si el modo Auto frena la herramienta al guardar el archivo, pidele al usuario que pase
a Manual para este paso y vuelva a Auto despues.

🔴 **La llave es como la contrasena de la cuenta.** No la escribas en ningun mensaje al
usuario, no la repitas, no la muestres. **No la busques en el trafico de red del
navegador**: cada direccion de ese trafico la lleva completa, y listarlo la deja impresa
en la conversacion.

Despues, la pagina. En vez de sacar su identificador del navegador, se lista:

```bash
mibot paginas
```

Ensenale al usuario los **nombres** de sus paginas (no hace falta ensenarle los
identificadores) y preguntale en cual va el bot. Con su respuesta:

```bash
mibot pagina <identificador de esa pagina>
```

`mibot sesion` guarda todo en `.botcake-sesion`, solo legible por el usuario, y anade ese
archivo, `mi-bot.json` y la carpeta de respaldos al `.gitignore` para que nunca se suban a
ningun lado.

**La llave caduca.** Si en otra tanda algo falla con `Invalid access_token`, se repiten
los pasos 2 y 3 (la pagina elegida se conserva: solo se vuelve a guardar la llave).

**Si un paso se frena sin que al usuario le aparezca ninguna solicitud de permiso**, es el
modo de permisos Auto de la app de Claude, que bloquea en silencio algunas acciones con
credenciales. Pidele al usuario que cambie el selector de permisos (al lado del boton de
enviar) a **Manual**, que apruebe ese paso cuando se lo pregunte, y que despues vuelva a
**Auto**.

### Paso 4. Comprobar que funciona `[lo haces tu]`

```bash
mibot probar
```

Tiene que responder que la conexion es correcta y decir cuantas etiquetas hay en esa
pagina. Ensenaselo al usuario.

Si falla, ve a `08-cuando-falla.md`.

### Paso 4b. Respaldo de lo que ya hay `[lo haces tu]`

```bash
mibot respaldo
```

Baja a la carpeta `respaldos/` todos los agentes que ya tenga la pagina, completos, y la
lista de flujos. **Es obligatorio antes de escribir nada**: Botcake no tiene papelera ni
historial, y si un paso se equivoca de agente, ese archivo es lo unico que permite
recuperar el prompt. Dile al usuario que existe y donde esta.

---

## FASE 7: El montaje, en orden

El orden importa: cada paso necesita el anterior. El usuario solo pone las manos en tres
momentos: crear el agente vacio (paso 5), los ajustes del agente (paso 9) y publicar el
flujo (paso 10).

> 💡 **Por que la base de conocimiento va despues del prompt y de la extraccion.** Cada vez
> que se escribe en el agente, sus archivos de conocimiento pueden quedar sin indice: el
> archivo sigue enganchado pero el bot deja de leerlo, y nada lo avisa. Por eso cada
> comando que escribe en el agente revisa el indice y lo repara si se cayo, la base se sube
> despues de las otras escrituras, y `mibot verificar` lo vuelve a revisar al final, cuando
> el usuario ya toco la pantalla.

### Antes de empezar: el saldo `[lo haces tu]`

Sin saldo el agente no contesta y Botcake no indexa la base de conocimiento. Compruebalo:

```bash
mibot saldo
```

Si dice **saldo insuficiente** (menos de 2 USD), que recargue el dueno de la cuenta antes de
seguir: Botcake > **Configuracion > Cuenta prepago** > **Recargar** (los datos de pago los
escribe el, nunca tu). Si `mibot` no pudo leer el saldo, que te diga cuanto sale en **Saldo de
la cuenta** en esa misma pantalla. Avisale que la recarga automatica existe pero no siempre
salta: conviene mirar el saldo cada semana. La forma mas rapida de mirarlo: en cualquier
pantalla de su pagina en Botcake, la barra lateral **USAGE** muestra las dos billeteras,
**WA $** (WhatsApp) y **BOTCAKE AI $** (la IA).

### Paso 5. Crear el agente vacio `[lo hace el usuario, tu le indicas]`

Guialo pantalla por pantalla:

> 1. En Botcake, menu de la izquierda: **Botcake AI** > **Lista de Agentes**.
> 2. Boton **Crear nuevo agente**.
> 3. Nombre: `<el nombre del bot>`. Descripcion: una linea.
> 4. ⚠️ **Deja SIN marcar la casilla "Usar como agente predeterminado".** Esa casilla es la
>    que lo pone a atender, y todavia no lo hemos probado.
> 5. Guardar.

**Si la pagina no tiene ningun agente todavia**, Botcake no muestra ese formulario:
**Crear nuevo agente** lo crea solo (una animacion de unos 10 segundos; si hay tienda en el
POS, la escanea) y abre **"Verifica tu informacion"** con una descripcion del negocio que
puede traer promesas que el negocio no hace. Que pulse **Omitir**: nace un agente vacio
llamado "Assistant #1", **marcado como agente predeterminado**. Que le cambie el nombre y
le quite la marca de predeterminado en **Botcake AI > Lista de Agentes**. Si no se la
quita y la Respuesta predeterminada de la pagina esta apagada, ese agente contesta solo a
todos los mensajes de la pagina desde ese momento, sin pasar por el flujo y sin haberlo
probado.

**Si al abrir el agente sale "Conectar a la billetera Pancake"** aunque la pagina ya tenga
billetera con saldo, que pulse **Conectar** ahi mismo, dentro del editor del agente.
Mientras no lo haga, el agente no contesta (el registro de errores marca 4003 "Model not
active"), pero la base de conocimiento si se indexa: `mibot verificar` puede salir bien
con el agente mudo.

Cuando termine, lees el identificador del agente de la direccion de la pantalla
(`.../agents/<numero>`) y lo guardas en `mi-bot.json` (`montaje.agente_id`). Compruebalo:

```bash
mibot ver-agente <id_agente>
```

Tiene que salir con el nombre que le puso y el prompt vacio.

> 🔴 **Nunca intentes crear el agente por comando.** No existe una forma segura: la que
> parece existir escribe encima del agente que ya esta atendiendo y le borra el prompt.
> Son tres clics del usuario y se acabo.

### Paso 6. Escribir el prompt `[lo haces tu]`

```bash
mibot poner-prompt <id_agente> prompt-<negocio>.txt
```

Comprueba que cabe en 15.000 caracteres (si no, no escribe nada), escribe los **dos**
campos donde vive el prompt (el texto plano y el del editor), y relee: el numero de
caracteres tiene que coincidir en los dos con el archivo. Si se escribiera solo uno, el
agente seguiria con el prompt viejo y la comprobacion no lo delataria.

**Si el comando falla dos veces**, plan B: el pegado a mano (son 10 segundos):

> 1. Abre `prompt-<negocio>.txt`, selecciona todo y copia.
> 2. En el agente, pestana **Instruccion**. Borra lo que haya y pega.
> 3. **Guardar** y 🔴 **confirma en la ventana que sale.** Sin ese Confirmar no se guarda
>    nada y la pantalla se ve igual.

Y comprueba igual con `mibot ver-agente <id>`.

### Paso 7. La extraccion de datos `[lo haces tu]`

Es lo que hace que el bot **guarde** lo que averigua (nombre, ciudad, producto de
interes) en las casillas del cliente, donde el equipo lo ve al abrir la conversacion.
Sin este paso el bot pregunta el nombre y no lo anota en ningun lado.

Antes del comando, en `mi-bot.json` cada dato de `estilo.datos_a_capturar` tiene que tener
su instruccion de extraccion (la escribes tu, viene del bloque H del cuestionario):

```json
"datos_a_capturar": [
  {"campo": "Nombre", "instruccion": "El primer nombre del cliente, como lo dijo el. Si no lo dijo, vacio."},
  {"campo": "Ciudad", "instruccion": "La ciudad donde esta el cliente o a donde quiere el envio. Si no la dijo, vacio."},
  {"campo": "Interes", "instruccion": "El producto o servicio por el que pregunta, con el nombre exacto del catalogo. Si no lo dijo, vacio."}
]
```

Cada instruccion: que es el dato, como lo suele decir el cliente, en que formato se anota
y "si no lo dijo, vacio". **Maximo 200 caracteres cada una** (el comando lo comprueba).
Luego:

```bash
mibot extraer-datos <id_agente>
```

Crea las casillas que falten (todas de texto) y configura la extraccion en el agente.
Relee y te dice cuantas quedaron.

### Paso 8. Subir la base de conocimiento `[lo haces tu]`

```bash
mibot subir-kb <id_agente> conocimiento-<negocio>.txt "<una frase del archivo>"
```

Sube el archivo, comprueba que lo que quedo en Botcake es identico al archivo local, lo
engancha al agente, y espera (hasta 48 segundos) a que Botcake lo indexe. Al final
descarga lo que el agente tiene puesto y busca la frase dentro.

Dos cosas que pueden pasar y no son errores tuyos:

- **"Botcake ya tiene un archivo con este mismo contenido"**: Botcake no vuelve a subir un
  archivo identico a uno que ya subio alguna vez (aunque no este enganchado). Cambia la
  linea `# Actualizado:` de la cabecera del archivo y repite.
- **"quedo adjunto pero NO indexado"**: a veces tarda mas. Espera un minuto y comprueba con
  `mibot ver-conocimiento <id> "<frase>"`. Si sigue sin indice, mira el saldo (arriba).

**Al reemplazar una base** (mantenimiento, no primer montaje): sube la nueva con el mismo
comando (queda **junto** a la vieja), comprueba que la nueva esta indexada, y **en un
segundo paso quita la vieja** con `mibot quitar-kb <id_agente> <id del archivo viejo>` (los
ids salen en `mibot ver-agente`). Nunca al reves: si quitas primero, el agente se queda
sin conocimiento entre los dos pasos. No hay forma de borrar un archivo de la biblioteca de
la pagina; solo se desengancha del agente.

**Si el comando falla dos veces**, plan B por la interfaz:

> Conocimiento > **Anadir archivos** > **Subir** (ese boton ya abre el selector; no pulses
> ademas la zona de arrastrar) > elegir el archivo > **Confirmar** > desmarcar el archivo
> viejo y marcar el nuevo > **Agregar a la instruccion** > **Guardar** > **Confirmar**.
> 🔴 Entre marcar y Guardar la pantalla ya se ve con el archivo puesto **y no se ha guardado
> nada**.

Comprueba igual con `mibot ver-conocimiento <id> "<frase>"`.

### Paso 9. Los ajustes del agente `[lo hace el usuario, tu le indicas]`

Van todos seguidos, en un solo recorrido por la pantalla:

| Ajuste | Donde | Como se deja |
|--------|-------|--------------|
| **Modo Detalle** | Dentro del agente, arriba: un boton que dice **«Detalle ▾»** o **«Rapido ▾»**, al lado de «Mejoras de IA» | Clic en ese boton y, en el menu que se abre, elegir **Detalle** (la opcion elegida lleva ✓). Si la pantalla pide guardar: **Guardar** y **Confirmar**. En Rapido el bot no lee el prompt completo. Se comprueba a ojo: recargar la pagina, abrir otra vez ese menu y ver el ✓ en Detalle. |
| **Historial de chat** | Botcake AI > General > *Habilitar historial de chat* | **ENCENDIDO**. Si esta apagado el bot no recuerda nada y repite las mismas preguntas, por mucho que el prompt lo prohiba. Es la queja numero uno. |
| **Audiencia** | Botcake AI > General | **Todos**. En "Administradores" solo le contesta a los administradores de la pagina, y **no reconoce un numero de WhatsApp como administrador**: no sirve para probar por WhatsApp. Las pruebas van con la palabra clave de la Fase 8. |
| **Longitud maxima de un mensaje** | Botcake AI > General | **1000**. Con un valor bajo (por ejemplo 200) Botcake parte cada respuesta en 2 o 3 mensajes: cada pedazo se cobra, y una frase ancla partida en dos no la encuentra el revisor. |
| **Espera antes de responder** (smart delay) | Botcake AI > General | **10 segundos**. Viene en "Enviar inmediatamente": si el cliente manda dos mensajes seguidos, el bot contesta dos veces o suma mal las cantidades. |
| **Voz a texto** | Botcake AI > General | **Encendido**, y "Omitir mensajes que contienen voz" **apagado**. Asi el bot escucha las notas de voz. |
| **Modelo** | Dentro del agente | **gpt-5-mini** para empezar: la tabla oficial de Botcake lo da como el de mejor valor para atencion y ventas (el selector solo trae modelos de OpenAI). Con este modelo el prompt tiene que prohibir el voseo y la raya, y no llevar marcas internas (`03-prompt.md`): si las lleva, se las escribe al cliente. Tarda mas en contestar. En la prueba 3 de la Fase 8 se comprueba que busca en la base; si no busca, `08-cuando-falla.md`. Uno mas caro no arregla un prompt malo, y **cada cambio de modelo obliga a repetir todas las pruebas**. |
| **Importar producto** (solo si la pagina tiene tienda en el POS) | Dentro del agente, pestana **Herramientas** > **Pancake POS** | **Ningun producto**, si los productos estan en la base de conocimiento. Viene en "Importar todo": asi el agente ofrece productos del POS que no estan en la base, agotados incluidos, y una regla del prompt no lo frena. |
| **Seguimiento automatico** (mensajes cuando el cliente no contesta) | Dentro del agente | Decidelo con el usuario. Trae clientes de vuelta, pero tambien le escribe a quien el bot ya paso a una persona y sigue esperando. Si se enciende, se revisa en la primera semana junto a las conversaciones con `Asesor`; antes de quitarlo, mirar cuantos clientes contestan a esos mensajes. |
| **Pausa cuando contesta una persona** | Configuracion > Conversacion de Pancake > *Cuando el personal responde* > **Pausar Botcake AI** | Encendido. La **Duracion de pausa** viene en 3 minutos y llega hasta **24 horas**: elige con el usuario lo que tarda su equipo en terminar de atender un chat (con 3 minutos el bot vuelve a escribir en medio de la conversacion del asesor). Si la pantalla deja elegir como vuelve la IA, elige "despues del tiempo de pausa". Es lo que evita que el bot escriba encima de un asesor, pero **solo salta cuando el asesor escribe texto a mano** en el Multichat: si manda una plantilla o un flujo, la IA sigue contestando. No confundir con el interruptor vecino "Pausar Bot", que apaga todos los flujos. |
| **Horario** | Configuracion > Horario de funcionamiento (en el menu nuevo puede salir como **Horario laboral**, en el primer nivel) | Solo si el usuario NO quiere que conteste de noche. Si quiere 24 horas, no se toca. El horario de aqui, el del prompt y el de la base tienen que ser el mismo. |

Guardar en esta pantalla tambien escribe en el agente: por eso el paso 11 vuelve a revisar
la base de conocimiento.

### Paso 10. Montar el flujo y publicarlo

**Montar** `[lo haces tu]`:

```bash
mibot montar
```

Lee `mi-bot.json`, comprueba que cada frase ancla esta escrita tal cual en el prompt del
agente (si no, se niega y te dice cual falta), crea las etiquetas y las casillas que
falten, y construye el flujo completo: el paso que revisa si una persona ya atiende la
conversacion, el agente, el revisor, cada rama con sus acciones, el limite de dos intentos
cuando el agente no logra contestar, y la espera que devuelve la conversacion al principio.
Lo relee y te dice cuantos pasos quedaron.

Si avisa que una etiqueta "solo vive en Botcake", para: esa etiqueta no se ve en la bandeja
de Pancake. Que el usuario la borre en Botcake y repites.

**Si alguna etiqueta del bot ya existia** en la pagina (`mibot estado` las lista antes de
montar), `mibot montar` la reutiliza. Antes, pregunta al usuario si su pagina tiene
secuencias y que revise en Botcake > **Automatizacion** > **Secuencias** que ninguna
arranque con esa etiqueta: si alguna arranca con ella, cada cliente que el bot etiquete
entra en esa secuencia. En ese caso, cambia el nombre de esa etiqueta en `mi-bot.json`
antes de montar.

**Publicar** `[lo hace el usuario, tu le indicas]`. `mibot montar` deja el flujo como
borrador, y un borrador no se puede conectar a nada (Botcake responde "El Flujo
seleccionado no tiene contenido"):

> 1. Botcake > **Automatizacion** > **Flujos** > el flujo con el nombre del bot.
> 2. Se abre el editor con los pasos dibujados. Haz clic en cualquier paso.
> 3. Pulsa **Guardar**.

Diselo claro: **publicado no es encendido**. El flujo publicado sigue sin contestarle a
nadie hasta que se conecte a un punto de entrada, y eso es en la Fase 8.

### Paso 11. Revisar todo y dejarlo apagado `[lo haces tu]`

```bash
mibot verificar
```

Revisa por comando el prompt (los dos campos y el tope), la extraccion, que **cada
archivo de conocimiento tenga su indice** (si alguno lo perdio con los ajustes del paso 9,
lo repara) y que el flujo publicado sea igual al borrador. Todo tiene que salir `OK`. Si
algo sale `MAL`, el mismo comando dice que hacer. Lo que no ve: si el agente pide
"Conectar a la billetera Pancake" (paso 5). Con todo en `OK` el agente puede seguir mudo
por eso; lo delata la primera prueba de la Fase 8.

**No conectes el punto de entrada todavia.** Un flujo que no esta conectado a un punto de
entrada **no se dispara nunca**, y no da ningun error: se ve perfecto en el editor y no le
contesta a nadie. Eso, ahora mismo, es exactamente lo que queremos.

Diselo asi:

> "El bot ya esta montado completo, y esta apagado a proposito. No le contesta a nadie
> todavia. En la siguiente tanda lo probamos y, si te gusta como responde, lo encendemos."

Guarda todo en `mi-bot.json` y cierra la tanda 3.
