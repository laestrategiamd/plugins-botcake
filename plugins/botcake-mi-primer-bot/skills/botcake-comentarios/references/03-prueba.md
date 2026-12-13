# Fase 4: probar

## Antes de la prueba

El "si" y el encendido ya se hicieron en la Fase 3 (`02-montaje.md`, "Antes del paso 3" y
paso 6): la pantalla de comentarios guarda al instante, asi que no se puede montar apagada.
Si `cuentas.<red>.encendido` es `false` en `mis-comentarios.json`, no hay nada que probar:
vuelves a "Antes del paso 3". Si esta tanda empieza en una conversacion nueva, recarga
`botcake.io/<identificador>/comment` y repite la comprobacion del paso 6 antes de pedirle
la prueba.

---

## La prueba real (la hace el usuario)

Tu no puedes comentar por el: se hace desde su cuenta personal. Diselo asi:

> "Ahora la prueba. Desde tu cuenta personal (no la de la marca), comenta cualquier
> publicacion de tu pagina con algo como 'me interesa'. Deberian pasar dos cosas en menos
> de un minuto: una respuesta debajo de tu comentario con tu nombre, y un mensaje privado
> con el enlace a tu WhatsApp. Si no ves la respuesta, recarga la publicacion: a veces
> Facebook no la muestra hasta recargar. Cuentame que ves."

Despues, la moderacion:

> "Ahora comenta con un numero de telefono cualquiera, por ejemplo 'llamenme al 300 123
> 4567'. Ese comentario deberia desaparecer solo (ocultarse). Y si quieres, comenta con
> una de las palabras de la lista para ver que tambien se oculta; ojo, esa te bloquea a ti
> en tu propia pagina, asi que mejor con una cuenta de prueba, o despues la desbloqueas."

Lo que tiene que pasar:

| Prueba | Resultado esperado |
|---|---|
| Comentario normal | Respuesta publica con su nombre, y mensaje privado |
| Comentario con telefono | Se oculta |
| Comentario con palabra de la lista | Se oculta, y se bloquea a quien lo escribio |
| En Facebook | La respuesta publica trae el enlace y se puede pulsar; el comentario recibe un me gusta |
| En Instagram | La respuesta publica trae el numero escrito; el privado 5 trae el boton "Ir a WhatsApp" |

Si el mensaje privado no llega: revisa que el flujo siga enlazado en la pestaña Bandeja de
entrada. Si la respuesta publica no sale: que recargue la publicacion; despues revisa el
interruptor "Respuesta automatica a comentarios", y que el interruptor de arriba
"Responder segun publicaciones especificas" este apagado (encendido, solo responden las
publicaciones configuradas una por una y la configuracion general deja de aplicar al resto).

Si Facebook responde y el Instagram no, con la misma configuracion, casi siempre es la
conexion del Instagram con Botcake: a Botcake no le estan llegando los comentarios. Los
textos y los interruptores no son la causa. Que reconecte el Instagram siguiendo
`../botcake-mi-primer-bot/references/00b-arranque-desde-cero.md`, bloque 3, apartado
Instagram (el usuario hace los clics), y que repita la prueba.

---

## Lo que le entregas al cerrar

Un resumen corto en el chat:

- Que quedo montado en cada cuenta (respuestas publicas, mensaje privado, moderacion).
- **Como apagarlo si algo sale mal**, para que lo haga solo:

  > Botcake > tu pagina > Comentarios > apagar el interruptor "Respuesta automatica a
  > comentarios". Deja de responder al instante.

- **Que revisar cada semana:** que los interruptores sigan encendidos. Se ha visto que
  algunas cuentas se apagan solas con el tiempo. Y si Facebook empieza a ocultar sus
  respuestas publicas, quitar el enlace del texto y dejar solo "escribenos por WhatsApp".
- **Como cambiar un texto:** que abra Claude Code en la misma carpeta y te lo pida. Tu lo
  cambias en Botcake (haciendo clic sobre el texto de la tarjeta, no en Eliminar) y
  compruebas recargando.

Si falta la segunda cuenta (Instagram o Facebook), cierra la tanda y recuerda que la
siguiente empieza otra vez en la Fase 3 con los textos de esa red.
