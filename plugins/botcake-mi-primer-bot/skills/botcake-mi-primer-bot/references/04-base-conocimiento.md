# La base de conocimiento: los datos del bot

Es un archivo de texto con la informacion del negocio. El bot lo consulta cada vez que
alguien le pregunta algo.

**Se separa del prompt por una razon practica:** los precios cambian cada mes; las
instrucciones casi nunca. Cambiar un precio tiene que ser abrir un archivo, cambiar una
linea y volverlo a subir, sin reescribir el bot.

---

## El formato

Archivo `.txt` plano. Nada de PDF con columnas ni Word con tablas de colores: el bot lee
peor los formatos complicados.

**La regla de oro del formato: pregunta y respuesta, no parrafos.**

El bot busca por parecido con lo que el cliente escribio. Si la informacion esta escrita
como la escribiria un cliente, la encuentra. Si esta escrita como un folleto, no.

Mal:

```
Nuestra empresa cuenta con una amplia trayectoria y ofrece servicios de calidad con
tiempos de entrega competitivos a nivel nacional.
```

Bien:

```
P: Hacen envios? A donde?
R: Si, enviamos a toda Colombia. A Medellin y Bogota llega en 1 a 2 dias habiles; al resto
del pais, de 3 a 5 dias habiles.

P: Cuanto cuesta el envio?
R: 12.000 pesos. Gratis en compras desde 150.000 pesos.
```

---

## La estructura del archivo

```
# [NOMBRE DEL NEGOCIO]: Informacion para atencion
# Actualizado: [fecha]

## 1. QUIENES SOMOS
## 2. PRODUCTOS Y PRECIOS
## 3. ENVIOS Y COBERTURA
## 4. FORMAS DE PAGO
## 5. HORARIOS Y UBICACION
## 6. GARANTIAS, CAMBIOS Y DEVOLUCIONES
## 7. PREGUNTAS FRECUENTES
## 8. OBJECIONES Y COMO RESPONDERLAS
## 9. LO QUE NO HACEMOS
## 10. NO CONFUNDIR (solo si hay productos o planes de nombre parecido)
```

**La seccion 8 es la que casi nadie pone y la que mas vende.** Son las respuestas a lo que
frena la compra: "esta caro", "lo pienso", "no confio", "no hay certificado", "prefiero
verlo en persona". Preguntale al usuario cuales son las tres objeciones que mas escucha y
como las responde el mejor vendedor del equipo. Eso va aqui, con esas palabras.

**La seccion 9 evita mentiras.** Lo que el negocio NO vende, NO hace y NO cubre, escrito
explicito. Sin esto, el bot rellena huecos inventando. Se escribe como hechos, en
impersonal ("No hacemos envios fuera del pais"), sin decir que hace el bot. Una linea como
"lo que no esta en el catalogo lo confirma una persona del equipo" hace que el bot conteste
"no tenemos eso en el sistema" y no pase la conversacion, aunque el prompt mande pasarla:
lo que hace el bot cuando algo no existe va solo en el prompt. Cuidado tambien con las
frases absolutas: "somos marca propia y exclusiva" hace que el bot niegue otras marcas que
el negocio si vende.

**La seccion 10 evita cruces.** Si hay dos productos o planes de nombre parecido, se
ponen juntos con su diferencia en una linea ("Pan integral: con harina integral. Pan
multigrano: con semillas. No son el mismo."). Cada producto con su nombre oficial, y los
apodos aparte, como otros nombres del mismo producto. Si hay enlaces, uno por producto.

---

## Reglas de escritura

- **Fechas completas.** "Del 3 al 15 de septiembre de 2026", nunca "este mes" ni "la
  proxima semana": el archivo se queda escrito y el mes pasa.
- **Precios con moneda.** "85.000 COP", no "85 mil".
- **Un dato en un solo sitio.** Si el horario esta en la seccion 5 y otra vez en las
  preguntas frecuentes, algun dia van a decir cosas distintas.
- **Lo que no se sabe, no se escribe.** Va a la lista de PENDIENTES de `mi-bot.json`.
  Tampoco a medias: "La sesion dura una hora y no necesita reposo: POR CONFIRMAR" hace que
  el bot afirme lo de antes de la marca, aunque el prompt le diga que no. Si un dato esta
  sin confirmar, se escribe solo el tema, sin el dato, o no se escribe.
- **Promociones con fecha de fin, y con el precio como lo dice el cliente.** Si hay un
  anuncio pautado, su precio va escrito como lo escribiria quien lo vio ("vi en la
  publicidad el combo a 50.000"): si no esta, el bot desmiente el anuncio. Los cupos y las
  existencias no se escriben, porque cambian solos.
- **Cuentas ya hechas.** El bot suma mal. Para las cantidades que mas se piden, deja el
  precio calculado, envio incluido: "2 unidades: 170.000 COP. 3 unidades: 255.000 COP.
  Las dos con envio gratis."
- **Cada producto con los nombres que usa la gente**, no solo el oficial. Si la base dice
  "Plan Emprendedor" y el cliente pregunta por "el plan mas barato", el bot tiene que poder
  encontrarlo. Un bot real nego que existiera un producto porque la base no lo nombraba
  como lo decian los clientes.
- **Si cambia una regla, cambian todas sus cifras.** Si el envio gratis paso de 150.000 a
  200.000, busca 150.000 en todo el archivo. Un bot con la regla nueva y la cifra vieja
  cotiza mal.
- **Nada de instrucciones de comportamiento** ("responde siempre...", "no digas..."): eso va
  en el prompt. Una instruccion en la base puede contradecir al prompt, y el bot obedece a
  la que encuentre.
- **Sin raya (—) ni punto medio (·):** el bot los copia en sus mensajes.

---

## Si el negocio tiene catalogo en el POS de Pancake

Antes de darlo por fuente, preguntale al usuario donde cambia un precio cuando sube, donde
lleva el inventario real y en que sistema anota una venta que entra por WhatsApp. Si la
respuesta es otro programa o su pagina web, el POS esta viejo y el bot cotizaria mal: en
ese caso se trabaja como si no hubiera catalogo.

Si el POS si es la fuente, no copies los productos al archivo. El agente de Botcake se
puede conectar al catalogo y leer precios y existencias al dia. Copiarlos a mano significa que en dos meses el bot
cotiza con precios viejos.

En ese caso, en la base de conocimiento va todo **menos** productos y precios, y en el
prompt se le dice que los productos los consulta en el catalogo.

---

## Limites que hay que conocer

- **Un agente aguanta 10 archivos de conocimiento.** Con uno bien hecho basta para empezar.
- **Subir un archivo con el mismo nombre NO reemplaza al anterior:** quedan los dos. Lo que
  decide cual usa el bot es cual esta marcado. Esto importa en la Fase 7 y esta explicado
  ahi.
- **Botcake no vuelve a subir un archivo identico a uno que ya subio alguna vez.** Por eso
  la cabecera lleva la linea `# Actualizado:` con fecha y hora: cada version cambia esa
  linea y Botcake la acepta como archivo nuevo.

---

## Antes de darla por buena

1. Ninguna seccion vacia (si no aplica, se escribe "No aplica" y por que).
2. Ningun precio ni horario repetido en dos sitios con valores distintos.
3. Ningun dato que el prompt prometa y aqui no este.
4. Todas las preguntas frecuentes escritas como las escribiria un cliente, no como las
   escribiria el dueno.
5. Fechas absolutas, no relativas.
6. Cada producto aparece tambien con el nombre con que lo pide la gente.
7. Los datos duros (horario, telefono, precios, nombre del asistente) dicen lo mismo en
   todos los sitios donde aparecen: el prompt, la base, el horario de la pagina, el mensaje
   de bienvenida, la web y las respuestas rapidas que usa el equipo. Si el equipo contesta
   una cosa y el bot otra, el cliente lo nota.
8. Si la base trae enlaces de video de YouTube, abre cada uno sin iniciar sesion: tiene que
   verse. Un video privado le llega al cliente como un enlace que no abre.

Guardala como `conocimiento-<negocio>.txt` y dile la ruta al usuario. No la pegues en el
chat.
