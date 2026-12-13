# El flujo: el camino que recorre una conversacion

## Explicaselo asi al usuario

> El agente es el que conversa. El flujo es el que **hace cosas**: te avisa, etiqueta al
> cliente, manda el catalogo, apaga el bot cuando entras tu.
>
> Funcionan juntos: el cliente escribe, el agente contesta, y el flujo revisa cada respuesta
> del agente buscando las frases especiales. Si encuentra una, ejecuta la accion. Si no,
> devuelve la conversacion al agente y sigue conversando.

---

## La forma que funciona

Es un circulo con una salida por cada accion, y una puerta a la entrada:

```
   PUNTO DE ENTRADA
          |
          v
   [ PUERTA: ya lo atiende una persona? ] --si--> [ no contestar ]
          | no
          v
   [ EL AGENTE CONTESTA ] --no pudo--> [ pide que repita; al 2o fallo, pasa a una persona ]
          |
          v
   [ REVISOR: que dijo el agente? ]
          |
    +-----+-----+-----+
    |     |     |     |
    v     v     v     v
  accion accion accion  (ninguna frase) --> [ ESPERA el siguiente mensaje ] --> vuelve a la PUERTA
    A     B     C
```

**Las cinco partes:**

1. **La puerta.** Antes de contestar mira si la conversacion ya esta en manos de una
   persona (etiqueta `Asesor`). Si lo esta, el bot se calla. Sin esto el bot escribe
   encima del asesor.
2. **El agente.** El que conversa.
3. **El revisor.** Mira la respuesta del agente y busca las frases ancla, una por una. Cada
   frase tiene su rama con sus acciones. Si no hay ninguna, sigue al paso de espera.
4. **La espera.** Se queda esperando el siguiente mensaje del cliente y **vuelve a la
   puerta**, no directo al agente: asi, si a mitad de la conversacion alguien del equipo
   marco `Asesor`, el bot tambien se calla.
   Una foto o una nota de voz llegan a la espera y la IA las lee y las escucha. Lo que no
   llega es el texto que el cliente escribe junto a una foto. Y una reaccion, un sticker,
   una foto o un audio llegan sin texto: el agente puede volver a contestar el ultimo
   texto que el cliente escribio, aunque sea de antes (arreglo en `08-cuando-falla.md`).
5. **El limite de dos intentos.** Si el agente no logra contestar (se cae, se queda sin
   saldo), el flujo le pide al cliente que lo repita; si falla dos veces seguidas, pasa la
   conversacion a una persona. Sin esto el cliente se queda sin respuesta y nadie se entera.
   Ojo: si la IA esta apagada para ese cliente (paso a una persona, o la pausa por
   respuesta del equipo), el agente se queda callado **sin pasar por esta salida**: no
   pide que repita ni avisa a nadie.

**Por que en circulo:** si el flujo terminara despues de contestar, el bot solo respondería
un mensaje y se quedaría mudo. El circulo es lo que hace que la conversacion siga.

---

## Las ramas tipicas

| Frase ancla | Que hace la rama |
|-------------|------------------|
| "te conecto con una persona del equipo" | Pone la etiqueta de aviso al equipo y **apaga el agente**. No manda otro mensaje: el agente ya se lo dijo al cliente con esa frase |
| "ya quedaron anotados tus datos" | Pone la etiqueta del cliente calificado (los datos como nombre y ciudad ya los guardo la extraccion automatica del agente, paso 7 del montaje) |
| "te comparto el catalogo" | Manda la imagen o el enlace del catalogo, y el agente sigue. La imagen, en **JPG**: una PNG que falla al enviarse corta el resto del flujo y el siguiente mensaje del cliente se queda sin respuesta |
| "no te volveremos a escribir" | Pone la etiqueta `Baja` cuando el cliente pide que no le escriban mas. Sin esta rama el bot le sigue ofreciendo cosas y nadie sabe a quien no escribirle |

Las frases van **dentro del mensaje normal** del agente: el cliente lee "Claro, te conecto
con una persona del equipo", no un codigo. Nunca en mayusculas ni en una linea suelta
(`03-prompt.md`, seccion de frases ancla).

⚠️ **La rama de pasar a asesor SIEMPRE apaga el agente.** Si no, el bot sigue contestando
por encima de la persona que entro a atender. Es el error que mas molesta a los equipos.

---

## Dos revisores en fila, cuando hace falta

Si una misma respuesta del agente puede disparar **dos** cosas a la vez (por ejemplo mandar
el catalogo *y* avisar al equipo), un solo revisor no sirve: elige una rama y descarta la
otra. En ese caso van dos revisores seguidos, uno detras del otro. El primero manda el
catalogo, el segundo avisa.

No lo compliques si no hace falta: la mayoria de bots de primera vez van con un revisor, y
`mibot montar` construye uno. Si el bot necesita dos, es un montaje a mano (plan B de
`08-cuando-falla.md`) o una segunda version mas adelante.

---

## Dibujarlo antes de construirlo (Fase 4)

Genera un archivo `diagrama-<negocio>.html` con el diagrama dibujado, y dile al usuario que
lo abra con doble clic. Usa Mermaid dentro del HTML — no necesita internet si incrustas la
libreria, pero si no puedes, entrega el diagrama tambien como texto en el chat.

Plantilla del diagrama (rellena las ramas con las del bot que estas armando):

```mermaid
flowchart TD
    A[Cliente escribe] --> P{Ya lo atiende una persona?}
    P -->|si| S[El bot no contesta]
    P -->|no| C{{El agente contesta}}
    C --> D[Revisor: busca la frase]
    C -->|no pudo contestar| R{Ya fallo antes?}
    R -->|no| Q[Pide que lo repita]
    Q --> W
    R -->|si| H[Pasa a una persona y apaga el agente]
    D -->|"te conecto con una persona del equipo"| E[Etiqueta 'Asesor' + apaga el agente]
    D -->|"ya quedaron anotados tus datos"| F[Etiqueta 'Lead']
    D -->|ninguna| W[Espera el siguiente mensaje]
    F --> W
    W --> P
```

**Se lo ensenas y esperas su aprobacion antes de seguir.** Preguntale con estas palabras:

> "Este es el camino que va a seguir una conversacion. Mira si falta algo que quieras que el
> bot haga, o si sobra algo. Cambiarlo ahora toma un minuto; cambiarlo despues de montarlo
> toma una hora."

Guarda la ruta del diagrama en `mi-bot.json`.

---

## Lo que se monta en la Fase 7

El flujo lo construye `mibot montar`. Tu no dibujas bloques a mano.
Lo que el comando necesita, sacado de `mi-bot.json`:

- Las frases ancla, **exactas** (el comando comprueba que estan tal cual en el prompt del
  agente, y si no, se niega a construir).
- Que acciones lleva cada rama.
- Los nombres de las etiquetas (⚠️ **maximo 15 caracteres**, es un limite duro de Botcake:
  "Cliente calificado" no cabe, "Lead" si).
- El identificador del agente, que sale de la Fase 7.

`mibot montar` crea ademas, solo, las etiquetas `Bot`, `Asesor` e `IA sin resp` (esta
ultima es la del limite de dos intentos).

---

## Lo que escribes en `mi-bot.json` al cerrar la Fase 4

En la seccion `flujo`, una entrada por rama:

```json
"flujo": {
  "nombre": "Bot de <negocio>",
  "mensaje_reintento": "Disculpa, no alcancé a entender tu mensaje. ¿Me lo escribes de nuevo con otras palabras?",
  "ramas": [
    {"frase": "te conecto con una persona del equipo", "etiqueta": "Asesor", "color": "#e74c3c",
     "apaga_agente": true, "mensaje": ""},
    {"frase": "ya quedaron anotados tus datos", "etiqueta": "Lead", "color": "#27ae60",
     "apaga_agente": false, "mensaje": ""}
  ]
}
```

- `frase`: **identica** a la que escribiste en el prompt. Copiala, no la vuelvas a escribir.
  El flujo la busca tal cual y tambien con la primera letra en mayuscula o en minuscula.
- `etiqueta`: maximo 15 caracteres.
- `apaga_agente`: `true` solo cuando la conversacion pasa a una persona.
- `mensaje`: lo que se le manda al cliente en esa rama. Vacio si no se manda nada. En la
  rama que pasa a una persona va **vacio**: el agente ya lo dijo con su frase, y un segundo
  mensaje seguido molesta.
- `mensaje_reintento`: lo que dice el bot cuando no logra contestar. Escribelo en el tono
  del negocio (de tu o de usted). Si lo dejas vacio, usa uno generico. Cuando falla dos
  veces, el mensaje de traspaso sale de `escalado.mensaje_de_traspaso` (o uno generico).
  Si de noche nadie atiende, ese mensaje no promete "en un momento": dice cuando le van a
  contestar.
