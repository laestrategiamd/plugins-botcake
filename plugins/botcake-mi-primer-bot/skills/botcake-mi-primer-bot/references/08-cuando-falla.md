# Cuando algo falla

**La regla:** el usuario tiene que poder terminar su bot aunque la parte automatica se
rompa. Nunca lo dejas a medias y sin salida. Si un paso automatico falla dos veces, pasas
al plan B de ese paso y sigues.

Y diselo con claridad, sin adornos: *"esto no me esta funcionando por mi lado; lo vamos a
hacer de otra forma, tu haces estos clics y yo te voy diciendo."*

---

## `mibot` no existe / `command not found` / `no se reconoce`

El acceso corto no entro al PATH de la terminal. Se llama por su ruta completa, entre
comillas (ver `SKILL.md`, seccion "El comando mibot"):

```bash
node "<carpeta base de la skill>/scripts/mibot.cjs" probar
```

Si tampoco: `node -v`. Si eso falla, es Node.js (abajo).

---

## `node: command not found` o `npx` falla

**Node.js no esta, o se instalo despues de abrir la app.**

- Si dice `command not found` / `no se reconoce`: no esta instalado, o la app de Claude se
  abrio antes de instalarlo. Si no esta, lo instalas tu con su permiso (`00-requisitos.md`,
  punto 4); si ya se instalo, que cierre y vuelva a abrir la app.
- Si la version es menor que 20 (el navegador del plugin dice «Playwright requires Node.js 20
  or higher»): el mismo instalador del punto 4 pone la ultima LTS.
- Si falla por permisos o por red: que lo corra el mismo en su terminal y te diga que sale.

---

## El navegador no abre, o abre en blanco

Que cierre cualquier otra ventana del navegador automatizado que haya quedado abierta y lo
intente otra vez. Si dice que no encuentra un navegador (o que falta un ejecutable de
Chromium), con su permiso: `npx -y -p @playwright/mcp@latest playwright install --no-shell
chromium` (un par de minutos), y que reinicie la app. Pasa tambien cuando una version nueva
del navegador del plugin pide un Chromium mas reciente. Si sigue, **plan B: todo el montaje a
mano** (abajo).

---

## `mibot probar` falla con `Invalid access_token` (codigo 102)

Una de dos:

1. **La llave caduco.** Se repiten los pasos 2 y 3 de la Fase 6 (el usuario comprueba que
   sigue con la sesion iniciada en el navegador; si se cerro, entra otra vez; tu vuelves a
   guardar la llave como en el paso 3: directo a `.botcake-llave` y
   `mibot sesion --archivo .botcake-llave`).
2. **Se copio la clave equivocada.** La "Api key" que enseña el panel de la pagina en
   Botcake NO sirve para esto; la que sirve es la cookie `token_jwt` del navegador. Las dos
   empiezan por `eyJ`, asi que la forma no delata el error: solo lo delata este codigo 102.

Si vuelve a fallar, plan B.

---

## `subir-kb` dice "ya tiene un archivo con este mismo contenido"

No es un error: Botcake no vuelve a subir un archivo identico a uno que ya subio alguna
vez. Cambia la linea `# Actualizado:` de la cabecera del archivo (fecha y hora) y repite.

---

## `subir-kb` dice "No pude comprobar el archivo subido"

Botcake recibio el archivo pero no dejo descargarlo para comprobarlo (a veces responde con
un error 502 justo despues de subir). El comando lo reintenta durante un minuto y, si sigue
sin poder, **no lo engancha al agente**: no se toca nada sin comprobarlo. El archivo si
quedo en la biblioteca de la pagina, asi que repetir tal cual daria "ya tiene un archivo
con este mismo contenido": cambia la linea `# Actualizado:` de la cabecera y repite. La
ficha del archivo queda guardada en la carpeta `respaldos/` por si hace falta.

---

## Un paso de montaje falla o el resultado no coincide

Nunca lo repitas a ciegas mas de una vez: puedes dejar cosas duplicadas. Lee primero lo que
hay, se lo ensenas al usuario, y decidan juntos.

```bash
mibot estado
```

Ese comando lista lo que ya existe (etiquetas, casillas, agentes) para saber que se
alcanzo a crear. `mibot montar` se puede repetir sin miedo: si `mi-bot.json` ya tiene el
numero del flujo, lo reescribe en vez de crear otro, y las etiquetas y casillas que ya
existen las reutiliza.

---

## `mibot montar` falla con un error 500 (una pagina que dice "nginx")

Es el servidor de Botcake: puede fallar aunque se mande el mismo flujo sin cambios, y se
quita solo en unos minutos. Espera, repite `mibot montar` (se puede repetir, ver arriba) y
despues `mibot verificar`. Si sigue fallando pasada media hora, plan B.

---

## El editor del flujo muestra "Tag no igual a todos" sin nombre de etiqueta

Botcake puede cambiarle el identificador a una etiqueta recien creada a los pocos minutos,
y el flujo queda apuntando a una etiqueta que ya no existe. Espera un minuto, repite
`mibot montar` (reutiliza las etiquetas que ya existen), que el usuario vuelva a publicar
(paso 10 del montaje) y corre `mibot verificar`.

---

## `mibot respuestas` no encuentra a quien prueba

Busca por el **nombre de perfil de WhatsApp** de esa persona; por el numero de telefono
puede no encontrarla. Si un mismo numero sale en dos clientes, el bueno es el de la
conversacion mas reciente. Si las etiquetas salen como numeros en vez de nombres,
`mibot estado` lista las etiquetas de la pagina para saber cual es cual.

---

## `mibot preguntar` responde "Can't get psid"

Ese comando no funciona en paginas de WhatsApp, Instagram ni Chat Plugin. No hace falta:
la prueba que vale es la del telefono (`07-pruebas.md`).

---

## Plan B: montarlo a mano

Si la parte automatica no se puede usar, el usuario **igual termina**. Lo que le entregas:

1. El archivo del prompt y el de la base de conocimiento (ya los tiene desde la tanda 2).
2. El diagrama del flujo (ya lo tiene desde la Fase 4).
3. Una guia escrita, paso a paso, para armar el flujo en el editor visual de Botcake:
   cuantos pasos, que va en cada uno, y que frase busca cada rama del revisor.

Generas esa guia con lo que hay en `mi-bot.json` y la guardas como
`montaje-manual-<negocio>.md`. Le adviertes que son entre 30 y 60 minutos de clics, y le
ofreces acompanarlo paso a paso.

---

## Botcake cambio y la skill no lo sabe

Puede pasar: es su plataforma y la cambian cuando quieren. Las senales son que un comando
que antes funcionaba empieza a devolver errores raros, o que la pantalla que describe esta
guia ya no se parece a la que ve el usuario.

**Que haces:**

1. **No insistas ni improvises** por la via automatica.
2. Diselo claro: *"Botcake cambio algo desde que se escribio esta guia. Lo hacemos a mano y
   yo te voy indicando."*
3. Pasas al plan B.
4. Cuando el usuario haya terminado por el camino manual, sigue el protocolo de
   `09-reportar-un-fallo.md`: si de verdad es un cambio de Botcake, lo reportas con su
   permiso para que se corrija en una version nueva.

---

## Un paso se frena y no aparece ninguna solicitud de permiso

Es el modo de permisos Auto de la app de Claude: bloquea en silencio algunas acciones con
credenciales (como guardar la llave de sesion). Pidele al usuario que cambie el selector de
permisos (al lado del boton de enviar) a **Manual**, que apruebe ese paso cuando se lo
pregunte, y que despues vuelva a **Auto**.

---

## El agente no contesta nunca, ni en las pruebas

- **Al abrir el agente sale "Conectar a la billetera Pancake"**, aunque la pagina tenga
  billetera con saldo: que pulse **Conectar** ahi, dentro del editor del agente (paso 5 del
  montaje). `mibot verificar` no lo detecta.
- **Botcake AI no esta conectado en la pagina:** Botcake > **Configuracion >
  Integraciones** > tarjeta **AI**. Si la pagina usa su propia clave de ChatGPT, la vista
  previa del agente responde "Hmm... parece que algo esta mal".
- **La Audiencia quedo en "Administradores"** (paso 9 del montaje): no reconoce un numero
  de WhatsApp como administrador, asi que por WhatsApp no le contesta a nadie.

---

## El bot dejo de contestar de golpe

Casi siempre es el saldo. Que mire la barra lateral **USAGE** de cualquier pantalla de su
pagina en Botcake (**BOTCAKE AI $**), o Botcake > **Configuracion > Cuenta prepago** >
**Saldo de la cuenta**. La IA se calla sin avisar con **menos de 1 USD**: no hace falta
llegar a cero. Y con la billetera en cero se puede cortar todo envio de la pagina, tambien
lo que escribe el equipo. En un bot real paso casi 9 horas, con la recarga automatica
configurada. En esa misma pantalla de Cuenta prepago, si la billetera sale con **Volver a
conectar**, se desconecto: que lo pulse el dueno de la cuenta.

El motivo exacto queda en Botcake > **Configuracion > Registros del sistema > Registro de
errores**:

| Codigo o texto | Que quiere decir |
|----------------|------------------|
| 4011 o 429, "at least $1 USD" | Saldo de la IA por debajo de 1 USD: recargar |
| 200 con 1999667, "Wallet not enough money" | La billetera no tiene saldo |
| 4003, "Model not active" | El agente pide conectar la billetera: **Conectar** dentro del editor del agente |
| 551 | El cliente bloqueo la pagina o sus mensajes. No es del bot |
| 200 o 230 con un aviso de permisos | Permisos de la pagina: **Refrescar permisos** en el panel de paginas de Botcake; si sigue, reconectar la pagina |

Si hay saldo: `mibot verificar --encendido`. Si la base sale sin indice, el comando la
repara; si la Respuesta predeterminada ya no apunta al flujo, alguien la cambio. Y
`mibot respuestas`: si muchas conversaciones tienen la etiqueta `IA sin resp`, el agente
esta fallando.

Si solo le pasa a un cliente: la IA puede estar apagada para el (paso a una persona, o la
pausa por respuesta del equipo). En ese caso el agente se calla sin poner `IA sin resp`.
Se reactiva en Botcake > **Cliente** > su ficha > **Botcake AI** > apagar **Pausar Botcake
AI**. Y si el mensaje llego hace poco, espera 10 minutos: a veces un mensaje se procesa
tarde.

---

## En Messenger el flujo no corre, o el asesor no puede escribir

Puede ser la IA de Meta (Business Agent), si la pagina de Facebook la tiene activa. Segun
la documentacion oficial (no comprobado en una cuenta de alumno), solo una app controla
cada conversacion: cada mensaje de Botcake o de un asesor pausa la IA de Meta 7 dias, y si
Botcake no tiene el permiso **"Tomar el control de la conversacion"**, no recupera la
conversacion y los flujos no corren. El aviso tipico: "Cannot override conversation
control choice". Arreglo, en Facebook: Configuracion de la pagina > **Mensajeria
avanzada** > app **Botcake** (y **Pancake**, si la usa) > **Editar** > activar **Tomar el
control de la conversacion**, y comprobar que las dos apps quedan activas.

---

## El bot ya esta encendido y responde mal

Primero se apaga, despues se arregla. En ese orden.

> Botcake → Automatizacion → Respuesta predeterminada → quitar el flujo.

Con el bot apagado, se mira que fallo:

| Sintoma | Donde esta el problema |
|---------|------------------------|
| Da datos errados o inventa precios | Base de conocimiento (`04-base-conocimiento.md`), o el archivo perdio su indice (`mibot verificar` lo revisa y lo repara) |
| Contesta a menudo que no alcanzo a entender | El agente esta fallando: saldo de Botcake AI, o `mibot verificar` |
| Repite preguntas que ya hizo | El historial de chat esta apagado (paso 9 del montaje) |
| Ignora reglas del prompt que antes cumplia | El agente quedo en modo Rapido (paso 9 del montaje): puede pasar al escribir el prompt o la KB por comando |
| No avisa al equipo, no pone etiquetas | La frase ancla del prompt no coincide **exactamente** con la que busca el revisor, o el prompt dice que "el sistema" lo hace. Si la frase empieza con signo de pregunta o de exclamacion, o lleva tildes, la IA puede escribirla con otra mayuscula o sin tildes (`03-prompt.md`) |
| Pasa a una persona cuando el cliente no lo pidio | La IA uso la frase ancla para **ofrecer** el traspaso o para anunciarlo antes de tiempo (`03-prompt.md`, frases ancla) |
| Dice que pasa la conversacion, pero no aparece `Asesor` | Lo dijo con otras palabras, sin la frase ancla (`03-prompt.md`). Se prueba con varias formas de pedir una persona (`07-pruebas.md`, 7 y 8) |
| Contesta encima de un asesor | La rama de escalado no apaga el agente, o la pausa tras respuesta humana esta apagada o es muy corta (paso 9 del montaje). Esa pausa solo salta cuando el asesor escribe texto a mano en el Multichat: si manda una plantilla o un flujo, la IA sigue contestando |
| Le escribe a quien ya paso a una persona | El seguimiento automatico del agente (paso 9 del montaje) |
| Contesta otra vez una pregunta vieja despues de una foto, un sticker, una reaccion o un audio | Esos mensajes llegan sin texto y el agente recibe el ultimo texto que el cliente escribio. Arreglo: dentro del agente, **Comportamiento de respuesta de la IA** > **Caso especial** > **Anadir caso**, con la condicion (por ejemplo "el cliente solo reacciono o mando un sticker") y **Ignorar la respuesta de la IA** encendido. Ojo: ese caso tambien puede callar fotos y audios; pruebalo con las situaciones extra de `07-pruebas.md` |
| No hace caso a lo que el cliente escribio junto a una foto | Ese texto no llega a Botcake: la IA ve la foto, no el texto que la acompana |
| No entiende las notas de voz | **Voz a texto** apagado u "Omitir mensajes que contienen voz" encendido (paso 9 del montaje). La IA si escucha audios |
| Dice que no tiene un dato que si esta en la base, y el indice esta bien | Con gpt-5-mini a veces deja de buscar en la base: en el prompt se nombran los temas que solo estan en la base y cuando buscarlos (`03-prompt.md`). Si sigue, puede servir cambiar el modelo del agente a otro, guardar y, segundos despues, devolverlo (se comprobo por comando, no por pantalla), o probar gpt-4.1-mini. Despues, la lista de pruebas completa |
| Parte cada respuesta en 2 o 3 mensajes | **Longitud maxima de un mensaje** baja (paso 9 del montaje) |
| Con dos mensajes seguidos contesta dos veces o suma mal | **Espera antes de responder** en "Enviar inmediatamente" (paso 9 del montaje) |
| Ofrece productos que no estan en la base, o agotados | **Importar producto** en "Importar todo" (paso 9 del montaje) |
| Le escribe al cliente marcas internas del prompt, voseo o rayas | Prompt (`03-prompt.md`): gpt-5-mini copia lo que el prompt no le prohibe |
| Despues de mandar el catalogo, el siguiente mensaje se queda sin respuesta | La imagen del catalogo es PNG y fallo al enviarse: cambiarla por JPG (`05-flujo.md`) |
| Un cliente que vuelve a escribir no recibe nada | La IA sigue apagada en su ficha desde un traspaso (`07-pruebas.md`, lo que le entregas), o la Respuesta predeterminada no esta en **Envio ilimitado** (`07-pruebas.md`, el encendido) |
| Sigue contestando con el flujo quitado, o contesta sin poner etiquetas | Hay un agente marcado como predeterminado: Botcake AI > **Lista de Agentes** > quitarle la marca |
| Una respuesta llega a destiempo o repetida | Un mensaje puede procesarse unos 10 minutos tarde: espera 10 minutos y vuelve a mirar antes de buscar otra causa |
| No guarda el nombre ni la ciudad del cliente | La extraccion de datos no quedo configurada (paso 7 del montaje) |
| Habla en otro tono del que se pidio | Prompt (`03-prompt.md`), seccion COMO HABLAS; mira si copio un ejemplo como guion |
