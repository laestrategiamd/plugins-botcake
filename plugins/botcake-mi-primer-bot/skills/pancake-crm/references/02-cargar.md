# Campos y carga de clientes

## Parte 1. Crear los campos que faltan

Se hace solo si el archivo del usuario trae datos que su CRM todavia no tiene. Corres
`mibot crm campos <tabla>` y le ensenas la lista en sus palabras: que datos tiene la ficha y
cuales estan casi vacios.

Por cada dato que falta propones **etiqueta** (lo que se ve en pantalla) y **tipo**:

| Tipo para `mibot` | Para que |
|---|---|
| `texto` | Cualquier dato corto. Tambien cedulas, NIT, codigos postales, codigos de producto y direcciones |
| `parrafo` | Notas largas |
| `numero` | Cantidades con las que se hacen cuentas (no codigos) |
| `dinero` | Montos |
| `telefono` | Telefonos, siempre con + y codigo del pais |
| `correo` | Correos |
| `fecha` | Fechas |
| `url` | Enlaces |
| `opcion` | Una opcion de una lista cerrada (`--opciones "Frio,Tibio,Caliente"`) |
| `opciones` | Varias opciones de una lista cerrada |

Tres avisos que le das antes de crear:

- **Cedulas, NIT, codigos postales y codigos de producto van como `texto`.** Como `numero`,
  el CRM les borra los ceros de la izquierda (00123 queda 123) y no se recuperan.
- **En Prospecto ya existe «Estado»** (las etapas del embudo). Si quiere otro estado propio,
  con otra etiqueta, por ejemplo «Estado del cliente».
- Un campo creado se cambia o se borra en la pantalla del CRM (la tabla, boton
  **Personalizar**), no desde aqui.

Con el "si" del usuario, uno por uno:

```
mibot crm crear-campo lead "Ciudad" --tipo texto
mibot crm crear-campo lead "Interes" --tipo opcion --opciones "Ropa,Zapatos,Accesorios"
```

`mibot` relee la tabla y dice «Comprobado releyendo la tabla». Si dice que el campo NO
aparece, no sigas: cuentaselo al usuario tal cual.

## Parte 2. Preparar el archivo

El archivo sale de Excel o Google Sheets **guardado como CSV**:

- Excel: Archivo, Guardar como, tipo «CSV UTF-8 (delimitado por comas)».
- Google Sheets: Archivo, Descargar, «Valores separados por comas (.csv)».

Que lo guarde en la carpeta del proyecto y te diga el nombre. Lo que tiene que cumplir:

1. **Primera fila = titulos.** Cada titulo es la etiqueta del campo tal como sale en
   `mibot crm campos` (o el «nombre para el archivo»). Mayusculas y tildes dan igual. «Nombre»,
   «Telefono» y «Correo» se reconocen solos.
2. **Telefonos con + y codigo del pais** (+573001234567). Sin codigo, WhatsApp no los puede
   usar despues.
3. **Fechas** como 2026-12-31 o 31/12/2026.
4. **Numeros** sin puntos de miles (120000, no 120.000).
5. En los campos de opciones, el valor es una de las opciones que ya tiene el campo.

## Parte 3. Las automatizaciones (antes de subir nada)

Preguntale: «¿Tu CRM tiene automatizaciones que hagan algo cuando se crea una ficha, por
ejemplo mandar un WhatsApp o un correo de bienvenida?». Si no sabe, que lo mire en el CRM, en
el menu **Automatizacion**: las que dicen «Cuando se crea el registro» en la tabla donde vas a
subir.

Si hay alguna encendida, cada ficha que subas la va a disparar: le llegaria un mensaje a cada
cliente del archivo. Opciones para el usuario: apagarla mientras subes (y encenderla
despues), o subir sabiendo que va a correr. Decide el; no sigues sin su respuesta.

## Parte 4. Ensayo, piloto y carga

**Ensayo** (no sube nada):

```
mibot crm cargar lead clientes.csv
```

Le ensenas al usuario, citado, lo importante de la respuesta: que columna va a que campo,
cuales no se cargan («SIN CAMPO»), cuantas fichas estan listas, cuantas no se suben por estar
ya (mismo telefono o correo, contando las escritas distinto: «300 123 4567» y
«+573001234567» son el mismo), cuantos telefonos sin codigo y las filas con errores. Se
corrige el archivo y se repite el ensayo hasta que el usuario este conforme.

**Piloto** (con su "si"): sube 3 y los comprueba uno por uno.

```
mibot crm cargar lead clientes.csv --piloto
```

Que el usuario abra esas 3 fichas en la pantalla del CRM y te diga si se ven bien. Si `mibot`
dijo que alguna entro «SIN» un dato, se arregla antes de seguir.

**Carga completa** (con otro "si"):

```
mibot crm cargar lead clientes.csv --enviar
```

Va despacio a proposito, unas pocas fichas por segundo, para no saturar el CRM. Al final dice
cuantas se enviaron, cuantas fallaron y cuantas fichas tiene la tabla antes y despues. Si
«la cuenta no cuadra», se para y se revisa en pantalla.

La lista de lo subido queda en `respaldos/crm-carga-<tabla>-<fecha>.json`, con la fila del
archivo y el identificador de cada ficha creada.

## Parte 5. Exportar y repetidos

- `mibot crm exportar lead` deja un archivo `.csv` que abre Excel. Tiene datos de sus
  clientes: que no lo comparta ni lo suba a ningun sitio.
- `mibot crm duplicados lead` agrupa las fichas con el mismo telefono o correo en un archivo
  `duplicados-lead-<fecha>.csv`. No borra nada. El usuario las revisa y las une o borra en la
  pantalla del CRM. Borrar ahi es para siempre en la practica: que lo haga con calma.
