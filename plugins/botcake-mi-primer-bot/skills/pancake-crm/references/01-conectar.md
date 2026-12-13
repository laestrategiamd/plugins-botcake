# Conectar el CRM

Se hace una vez por carpeta de proyecto. Al final queda el archivo `.crm-sesion` con la clave,
que solo puede leer el usuario de la computadora.

## Paso 1. Que CRM tiene

Pidele al usuario que abra su CRM en su navegador de siempre y te diga como empieza la
direccion de arriba:

- `crm.pancake.vn/...` (o `crm.pancake.vn/v2/workspace/...`): es el CRM nuevo. Sigue.
- `crm.pancake.biz/shop/...`: es el CRM antiguo. Este recorrido no le sirve: se lo dices
  en una frase y paras.

Si no ha entrado nunca al CRM, entra desde su cuenta de Pancake (el mismo usuario con el que
usa Pancake). Tu no escribes contrasenas ni codigos.

## Paso 2. Crear la clave (la hace el usuario en su navegador)

Explicale primero, en dos frases, que es: «Es una contrasena para programas: con ella yo
puedo leer y cambiar tu CRM desde aqui. La vas a crear tu y no me la vas a pegar en el chat.»

Los clics, en este orden:

1. En el CRM, arriba a la derecha, **Configuracion** (el engranaje).
2. En el menu de la izquierda, **Herramientas**.
3. Pestana **Webhook - API**, seccion **API KEY**, boton **Agregar nuevo**. La clave se crea
   al instante, sin preguntar nada: aparece una fila nueva, encendida.
4. En la casilla de **Nota** de esa fila escribe `Mi primer bot` y hace clic fuera de la
   casilla (asi se guarda; Enter no la guarda).
5. Copia la clave con el boton de copiar de la fila (son 32 letras y numeros).
6. Te escribe «listo» en el chat, **sin pegar la clave**.

Datos de la clave que le dices al usuario:
- Vale para ese CRM y nada mas.
- Solo quien la crea la ve completa. Si esa persona sale de la empresa en Pancake, la clave
  deja de funcionar.
- Con el interruptor de la fila se apaga y se vuelve a encender cuando quiera. El icono de la
  papelera la borra para siempre, sin preguntar.

## Paso 3. Guardarla sin que pase por el chat

Cuando el usuario diga «listo», la clave esta en su portapapeles. Corres TU uno de estos
comandos en la carpeta del proyecto (no le pides que lo corra):

- Mac: `pbpaste > .crm-llave`
- Windows: `powershell -NoProfile -Command "Set-Content -Path .crm-llave -Value (Get-Clipboard) -Encoding ascii"`

No imprimas el archivo ni lo leas. Enseguida:

```
mibot crm sesion --archivo .crm-llave
```

`mibot` comprueba que tenga forma de clave, pregunta al CRM a que espacio pertenece, guarda
todo en `.crm-sesion`, borra `.crm-llave` y lo anade al `.gitignore`. Respuestas posibles:

- «CRM conectado: espacio N, X tablas»: listo. Sigue con `mibot crm revisar`.
- «Esa clave no tiene la forma...»: en el portapapeles habia otra cosa (por ejemplo, copio
  algo despues). Que vuelva a copiar la clave (paso 2.5) y repites el paso 3.
- «La clave ve varios espacios de CRM»: le ensenas la lista, el usuario elige, y repites con
  el numero al final: `mibot crm sesion --archivo .crm-llave <numero>` (`mibot` dejo la clave
  otra vez en `.crm-llave` para eso).
- «No pude saber el espacio del CRM»: el numero esta en la direccion del CRM,
  `crm.pancake.vn/workspace/<numero>/...`. Pidele solo ese numero y repites con el.
- «El CRM rechazo la clave»: la clave esta apagada o se copio otra. Que revise el
  interruptor de la fila y repites desde el paso 2.5.

Si el usuario pega la clave en el chat aunque le dijiste que no: no la uses. Pidele que la
borre en la pantalla (papelera de esa fila) y cree otra.

## Al terminar el recorrido

Le recuerdas que, si no va a volver a usar el CRM desde aqui pronto, puede **apagar** la
clave con el interruptor de su fila (Configuracion, Herramientas, Webhook - API). Para volver,
la enciende y todo sigue funcionando sin repetir estos pasos.
