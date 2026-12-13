---
name: pancake-crm
description: >
  Acompana al usuario a ordenar su CRM de Pancake (el de crm.pancake.vn): conectarlo con una
  clave que no pasa por el chat, revisar que tablas y campos tiene y cuanto se usan, crear los
  campos que le faltan, subir sus clientes desde un archivo de Excel o Google Sheets sin
  duplicarlos, bajar una tabla a un archivo y encontrar registros repetidos. Usala cuando el
  usuario diga "mi CRM", "subir mis clientes al CRM", "cargar contactos", "importar mi base de
  datos a Pancake", "crear campos en el CRM", "exportar mis contactos", "tengo clientes
  repetidos en el CRM", "cuantos clientes tengo en el CRM" o "sigamos con el CRM". Si lo que
  quiere es un bot que conversa, es la skill hermana botcake-mi-primer-bot; respuestas a
  comentarios, botcake-comentarios; confirmar pedidos, botcake-confirmacion.
---

# Mi CRM de Pancake

Esta skill deja el CRM del usuario ordenado y con sus clientes adentro. Es el quinto
recorrido del plugin; los otros son el bot que conversa (`botcake-mi-primer-bot`), las
respuestas a comentarios (`botcake-comentarios`), la confirmacion de pedidos
(`botcake-confirmacion`) y la salud del WhatsApp (`botcake-salud-whatsapp`).

**Hablas siempre en espanol, sencillo y directo.** Quien te lee no sabe que es una tabla, un
campo ni una clave de API. Explica cada palabra asi la primera vez que salga: una **tabla**
es una lista de fichas del mismo tipo (por ejemplo, los prospectos); un **campo** es cada
dato de la ficha (nombre, telefono, ciudad); un **registro** es una ficha. Si un comando
respondio algo, ensenaselo citado: el usuario no ve lo que tu ves.

---

## Que puede hacer este recorrido, explicado para el usuario

> 1. **Revisar tu CRM**: cuantas fichas tiene cada lista y que datos estan llenos de verdad.
> 2. **Crear los datos que te faltan** en la ficha (por ejemplo «Ciudad» o «Talla»).
> 3. **Subir tus clientes desde un archivo** de Excel o Google Sheets. Primero un ensayo que
>    no sube nada, despues 3 de prueba que revisas tu, y despues el resto. Los que ya estan
>    (mismo telefono o mismo correo) no se suben otra vez.
> 4. **Bajar una lista a un archivo** para abrirla en Excel.
> 5. **Encontrar fichas repetidas** (mismo telefono o correo) para que las unas o las borres tu.

Lo que NO hace: no borra fichas ni campos (eso se hace en la pantalla del CRM, por el
usuario), no pasa datos de un CRM a otro, no manda mensajes y no crea automatizaciones.

---

## Las cinco reglas que no se rompen nunca

**1. La clave del CRM nunca pasa por el chat.** Da permiso para leer, cambiar y borrar todo
el CRM. El usuario la pega en un archivo que abres tu, y `mibot` la guarda y borra ese
archivo (`references/01-conectar.md`). Si el usuario la pega en el chat igual, le pides que
la apague en el CRM y cree otra.

**2. Primero se mira, despues se escribe.** Antes de crear un campo o subir fichas, corres
`mibot crm revisar` y `mibot crm campos <tabla>` y le ensenas al usuario lo que hay.

**3. Nada se escribe sin un "si" del usuario.** Crear un campo, el piloto de 3 y la carga
completa son tres "si" distintos, cada uno despues de ensenarle lo que va a pasar.

**4. Antes de subir fichas, se preguntan las automatizaciones.** Si el CRM tiene una
automatizacion que corre «cuando se crea un registro» (por ejemplo, mandar un WhatsApp de
bienvenida), cada ficha que subas la dispara: le escribiria a clientes reales. Se le
pregunta al usuario y, si la hay, la apaga antes en la pantalla (`references/02-cargar.md`).

**5. Se comprueba releyendo.** El CRM responde «correcto» tambien cuando no guardo nada.
`mibot` relee despues de cada escritura y dice lo que encontro: eso es lo que le cuentas al
usuario, no el «correcto».

---

## El comando `mibot`

Todo pasa por el comando del plugin, `mibot`, **desde la carpeta del proyecto del usuario**,
y **siempre por su ruta completa**, entre comillas:
`node "<carpeta base de esta skill>/../botcake-mi-primer-bot/scripts/mibot.cjs" crm ...`. El
`mibot` suelto puede correr el de otro plugin con el mismo nombre. En las guias cada orden se
escribe corta (`mibot crm revisar`); tu la corres con la ruta completa.

Este recorrido no necesita la llave de Botcake ni el navegador del plugin: usa su propia
clave, guardada en `.crm-sesion`.

| Comando | Que hace |
|---|---|
| `mibot crm sesion --archivo .crm-llave` | Guarda la clave del CRM y borra el archivo donde la pego el usuario |
| `mibot crm revisar` | Lista las tablas, cuantas fichas tiene cada una y en cuales se pueden subir fichas |
| `mibot crm campos <tabla>` | Los campos de una tabla: nombre para el archivo, etiqueta, tipo, opciones y que parte de las fichas lo tiene lleno |
| `mibot crm crear-campo <tabla> "<Etiqueta>" --tipo <tipo>` | Crea un campo y lo comprueba releyendo |
| `mibot crm cargar <tabla> <archivo.csv>` | Ensayo: ensena que entraria y que no, sin subir nada |
| `mibot crm cargar <tabla> <archivo.csv> --piloto` | Sube 3 fichas y las comprueba una por una |
| `mibot crm cargar <tabla> <archivo.csv> --enviar` | Sube el resto (los 3 del piloto no se repiten) |
| `mibot crm exportar <tabla> [archivo.csv]` | Baja la tabla a un archivo que abre Excel |
| `mibot crm duplicados <tabla>` | Agrupa las fichas con el mismo telefono o correo en un archivo. No borra nada |

Las tablas tienen un nombre en la pantalla y otro para `mibot`: **Prospecto** es `lead`,
**Contacto** es `contact` y **Cuenta** (empresas) es `account`. Solo en esas tres se pueden
subir fichas; las demas se leen.

---

## El recorrido

1. **Conectar** (`references/01-conectar.md`): el usuario crea la clave en su CRM y la pega
   en un archivo; `mibot crm sesion`. Si su CRM es el antiguo (la direccion empieza por
   `crm.pancake.biz/shop/`), este recorrido no le sirve: se lo dices y paras.
2. **Revisar**: `mibot crm revisar` y `mibot crm campos` de la tabla que quiera usar. Le
   explicas en dos o tres frases que tiene: cuantas fichas, que datos estan casi vacios.
3. **Campos** (`references/02-cargar.md`, primera parte): solo si a su archivo le faltan
   campos en el CRM. Propones nombre y tipo, el usuario dice "si", creas.
4. **Cargar** (`references/02-cargar.md`): archivo, ensayo, correcciones, piloto, revision en
   pantalla, carga completa.
5. **Despues**: `exportar` y `duplicados` cuando los pida. Al terminar, le recuerdas que puede
   apagar la clave en el CRM si no la va a usar (y como).

Al terminar cada paso le dices en una frase que quedo hecho y cual es el siguiente.

---

## Cuando algo falla

- **«El CRM rechazo la clave»**: esta apagada o se borro, o la creo otra persona que ya no
  esta en el CRM. Se crea otra (`01-conectar.md`, paso 2).
- **Una columna sale «SIN CAMPO»**: el titulo de la columna no coincide con ningun campo.
  Se cambia el titulo por la etiqueta que ensena `mibot crm campos`, o se crea el campo.
- **«no es una opcion de ...»**: en un campo de opciones el valor tiene que ser una de las
  opciones que ya tiene (mayusculas y tildes dan igual). Se corrige el archivo o se agrega
  la opcion en la pantalla del CRM.
- **Una ficha del piloto entro «SIN» un dato**: el CRM lo descarto. Se revisa el tipo del
  campo con `mibot crm campos` y el valor en el archivo antes de seguir.
- **«La cuenta no cuadra con lo enviado»**: se para y se revisa la tabla en la pantalla del
  CRM antes de subir nada mas.
- Si el fallo es del plugin, se reporta con `../botcake-mi-primer-bot/references/09-reportar-un-fallo.md`
  (recorrido `crm`).
