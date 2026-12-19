# Invernadero · Segunda Hoja

Una antigua florería de barrio, dos puertas y una mesa bajo un techo de vidrio. **Segunda Hoja** es la primera sucursal del simulador de jardinería que están creando María Paz y Diego.

![Fachada de Segunda Hoja desde la vereda](capturas/floreria.jpg)

## Jugar en el PC

1. Abre [Invernadero.html](jugar/Invernadero.html) en GitHub y pulsa **Download raw file**. Si ya tienes el archivo, ábrelo con doble clic en Chrome o Edge de escritorio con WebGL 2 y aceleración gráfica activa. Funciona sin internet.
2. Haz clic dentro del local para capturar el mouse. Si el navegador restringe la captura, mantén el botón izquierdo y arrastra para mirar. El juego empieza en la vereda a las 08:00.
3. Mira al centro de la puerta y toca **E**. Cruza el salón, pasa por la derecha del mostrador y abre la puerta junto al extremo derecho del vidrio. El mesón negro queda a tu izquierda. Elige una maceta, mira su base y prueba dejarla en la tabla intermedia de la repisa que está junto al ventanal.
4. Mantén **E** en la repisa. Retrocede para separarla del muro. Pulsa **R**, mantén el clic izquierdo y mueve el mouse de lado a lado. Pulsa **R** otra vez para retomar el traslado. La carga debe viajar completa. Confirma con **E** o vuelve atrás con **Esc**.

## Del vivero a la primera venta

Pulsa **N** para abrir el cuaderno de cultivo. En **Tienda** puedes buscar las 303 fichas por nombre, variedad o código. Incluyen las 100 entradas de cada lista original, la pasiflora y dos cultivos de hoja que antes compartían código con otras hortalizas. Los nombres comunes y los códigos de los ejemplares existentes se mantienen. Para ir a los detalles de un cultivo, mira su recipiente o tómalo con **E** y pulsa **N**.

![Pasiflora en el vivero de Segunda Hoja](tests/vivero/Tienda.jpg)

1. Busca **O101**. Gira la pasiflora azul, cambia de variedad y examina el esqueje o la etiqueta. **Comprar y recibir** ingresa el esqueje a existencias y descuenta su precio. Para empezar con semillas puedes abrir una sola vez el regalo de seis sobres de Cata.
2. Elige **Maceta 1 · Mesón negro**, pulsa **Plantar** y luego **Regar**. Cierra con **Esc** para ir al invernadero. El cultivo va unido al recipiente al trasladarlo. También puedes usar **Ver en el local** en la ficha para observarlo en su lugar.
3. En **Mis cultivos** controla la humedad de cada planta. Puedes adelantar un minuto para todas a la vez. Si la humedad cae por debajo del intervalo, el crecimiento se detiene. Si aparece una alerta de sanidad, revisa el follaje. Cada sobre indica su contenido y se descuenta una sola semilla por siembra.
4. Para una lechuga, prueba una de las doce celdas de la bandeja. Al formarse el cepellón, pásala a una maceta libre. Se conserva el ejemplar, con su avance, variedad y humedad. Cada celda usa 0,1 L y el trasplante completa el litro con otros 0,9 L. El clavel del aire utiliza un soporte sin sustrato.
5. Cuando una planta esté lista, pulsa **Poner precio**. Llévala al salón y abre la tienda. El saldo del local cambia cuando el cliente paga. Para vender una cosecha espera la madurez, cosecha y cobra en **Caja**. Ambas rutas liberan el recipiente. La cosecha cierra el ciclo del ejemplar en esta versión, también en las perennes.

El vivero tiene saldo, sustrato, existencias, plantas y ventas con guardado local. Usa el mismo archivo y perfil de navegador para continuar. La entrega es inmediata y los tiempos y precios son valores de juego. El desarrollo avanza durante el recorrido y con el control de tiempo del cuaderno. Se pausa al cerrar el archivo, abrir el estudio o practicar un gesto.

## Etiquetas y clientes

Para probar la venta, entra al salón, acércate a la isla de madera de la izquierda y pulsa **P**. **Recibir plantas de Cata** entrega una lavanda, un girasol y un tagete en los tres maceteros disponibles. Es un regalo único. Si ya hay cultivos en alguno de esos maceteros se conserva lo que sembraste y solo se entregan las muestras que quepan. También puedes cultivar cualquiera de las 303 especies y sus variedades.

1. Mira un macetero con una planta sana y lista para vender. Pulsa **P** o abre **N → Mis cultivos → Poner precio**. Usa **Más vendidas** para ver las siete especies con más unidades pagadas. **Buscar** filtra el catálogo por nombre, variedad o código. La lista usa el valor base de cada especie. La etiqueta compara tu cifra con la variedad exacta.
2. Escribe un precio entre $1 y $999.999 o usa los botones de $100. **Solo etiquetar** ata el cordel. **Etiquetar y abrir tienda** también deja entrar a la clientela. Puedes cambiar o quitar la etiqueta antes de que alguien recoja el macetero. Al trasplantar debes poner una nueva.
3. Exhibe la planta en el salón con la etiqueta hacia el pasillo. La tienda atiende a una persona por vez. Cada visitante compara hasta tres opciones según su presupuesto y sus preferencias. Si duda o se queja, prueba a bajar el precio mientras observa la etiqueta. La visita se pausa mientras usas el panel. **Pensamientos** conserva los 24 comentarios más recientes.
4. El cliente lleva la planta hasta la caja y paga el precio aceptado. Al salir deja el recipiente disponible para sembrar de nuevo. Las cosechas tienen su propia venta y quedan fuera del ranking de plantas. Al cerrar la tienda se detienen las visitas nuevas y quien ya lleva una planta termina su compra.

La partida conserva precios, recibos, comentarios y cantidades vendidas. Al recuperar una partida antigua, los totales de plantas se calculan con las ventas identificables entre los últimos 40 recibos disponibles. El local empieza cerrado al volver a abrir el archivo.

## Banco botánico

Con **B** puedes inspeccionar 296 fichas y cambiar a **7 iniciales**. En el juego, **Ver en tienda** lleva la variedad seleccionada al cuaderno, donde se confirma la compra. Mover la edad en el estudio deja intacto el cultivo real. La edición independiente del banco es para revisión.

Prueba **O076** para comparar las hojas juveniles y adultas de la monstera. En **O044**, pulsa **Ver raíz** para examinar el disco basal del tulipán. En **F082** puedes inspeccionar el carozo del duraznero por separado. Consulta la [guía del banco](src/estudio/README.md) para reproducir las pruebas y compilar el estudio por separado.

## Controles

| Control | Acción |
| --- | --- |
| P | Poner o quitar la etiqueta, comparar precios, consultar pensamientos y abrir o cerrar el local |
| N | Abrir el vivero, el cultivo apuntado o la caja. Esc cierra el cuaderno |
| B | Abrir el banco botánico. Esc vuelve al local |
| F | Abrir el mesón de práctica o volver al recorrido. Si llevas una herramienta, se propone la acción asociada |
| E o espacio en el mesón | Pausar, continuar o repetir la acción |
| 1 y 2 en el mesón | Cambiar entre primera y tercera persona sin reiniciar el gesto |
| Flecha derecha en el mesón | Avanzar al siguiente ejercicio |
| WASD y mouse | Desplazarse y mirar. Apunta con el centro de la vista |
| E breve | Abrir o cerrar, tomar y dejar. La huella clara señala el apoyo disponible |
| E durante 0,4 s | Mover el mueble, incluso si tiene objetos. Suelta la tecla y camina. Otro toque confirma |
| Botón derecho y movimiento del mouse | Examinar el objeto por todos sus lados. Al soltar, vuelve a la mano |
| R con algo en las manos o un mueble seleccionado | Entrar y salir del giro. Se detienen la marcha, la cámara, el reloj de la escena y la colocación |
| Clic izquierdo y arrastre horizontal en giro | Girar de forma continua hasta encontrar un obstáculo. Arrastra al otro lado para volver |
| Clic izquierdo con el aspersor en la mano | Apretar el gatillo. El índice acompaña la palanca y vuelve al soltar. Es una prueba mecánica en seco |
| Rueda | Acercar o alejar la pieza |
| Esc | Cancelar y liberar el cursor. Otro clic retoma el control |
| T | Detener el sol en una copia de ensayo. Pulsa T de nuevo para recuperar la hora natural |
| 1 a 5 durante el ensayo | 06:30, 09:00, 13:30, 18:00 y 22:00 |
| ← / → durante el ensayo | Mover el sol en pasos de 15 minutos |
| Y durante el ensayo | Iniciar o detener un día visual de 60 segundos |

Un día natural dura 48 minutos reales. El ensayo solar afecta exclusivamente la presentación. Durante las prácticas el recorrido permanece en pausa.

## Manos y herramientas

Pulsa **F** o el botón **Mesón de práctica**. El selector permite saltar a cualquiera de las 41 pruebas. **Desde la caja** inicia un recorrido guiado de 21 pasos. Al terminar un gesto, pulsa **Siguiente**. Prueba a tomar la pala, el aspersor o la regadera con **E** y entra con **F**. El mismo objeto pasa al mesón y vuelve a la mano al salir. Termina de girar o trasladar un mueble antes de entrar.

Toma una maceta con **E** y baja la mirada hacia el mesón. Los brazos se apartan para que puedas buscar dónde apoyarla. El borde sigue horizontal y verás el interior. El plato y la maceta que lleva encima se desplazan juntos. El botón derecho permite inclinar la pieza para examinar su base. Al soltarlo se recupera el agarre de transporte.

En **Cortar la cinta**, la hoja avanza desde la parte de atrás de la caja hacia el personaje. En **Maceta amplia** y **Maceta ajustada**, las yemas acompañan el cepellón hasta el borde y se apartan antes de retirar las manos. Los sacos de sustrato y abono tienen fuelles y costuras. El martillo se sujeta por el mango de goma.

Las prácticas conservan los insumos. Las operaciones de cultivo y las ventas del salón comparten inventario y caja.

Para revisar cuadro por cuadro está disponible el [visor independiente](jugar/Invernadero_02D.html). Consulta [posturas, controles y pruebas](src/estudio/manos/README.md).

## Una instalación por sucursal

En el invernadero, apunta a la pileta completa y mantén **E** durante 0,4 segundos. Prueba varias orientaciones. Deja libre un espacio frente a la grifería. **Esc** devuelve la pileta a su posición inicial y permite volver a intentarlo. El primer toque válido de **E** después del traslado conecta la toma permanentemente. La regadera portátil se puede seguir moviendo.

Desde esa instalación se conserva la distribución local al confirmar cada traslado. Antes de instalarla, se conserva una distribución provisional al plantar y al trasladar mobiliario con cultivos activos. La pileta sigue disponible para instalación. El guardado depende del almacenamiento local del navegador para este archivo. Usa el mismo perfil y ruta para retomarlo. Si el navegador impide guardar, el anclaje dura la sesión.

La huella clara indica apoyo disponible, el ámbar señala el giro y el coral advierte un tope o un acceso reservado. Al girar una pieza pequeña sobre una balda apta verás el objeto en su punto de apoyo. Si miras al aire, puedes orientarlo en la mano. Al acercarte a un mueble, las manos se apoyan sobre el canto que alcanzan. Desde más lejos, te guía la huella. La carga se desliza a lo largo de los muros. Los vanos de las puertas deben quedar despejados al confirmar.

| Balde con empuñadura | Aspersor con gatillo |
| --- | --- |
| ![Agarre del asa del balde](capturas/balde.jpg) | ![Gatillo e índice](capturas/aspersor.jpg) |
| **Plato de una pieza** | **Toma de agua** |
| ![Apoyo del plato](capturas/plato.jpg) | ![Pileta y puerta de servicio](capturas/lavadero.jpg) |

## Cuatro horas desde el mismo punto

| 09:00 | 13:30 |
| --- | --- |
| ![Mañana](capturas/manana.jpg) | ![Mediodía](capturas/mediodia.jpg) |
| **18:00** | **22:00** |
| ![Tarde](capturas/tarde.jpg) | ![Noche](capturas/noche.jpg) |

[Salón](capturas/salon.jpg) · [Agarre de la maceta](capturas/manos.jpg) · [Fachada nocturna](capturas/vereda.jpg)

## Desarrollo paralelo

Usar una copia de trabajo por encargo. Los tres parten de la misma versión. Las interfaces comunes y los ejemplos ya están acordados en [el contrato](prompts/00_Contrato.md) y [los casos de prueba](prompts/casos.json).

| Prompt | Resultado que debe entregar esa rama |
| --- | --- |
| [02A · Logística](prompts/02A_Logistica.md) | Compras, regalo de Cata, recepción, inventario, kits, reservas, caja y persistencia |
| [02B · Estudio 3D](prompts/02B_Estudio_3D.md) | Modelos individuales por especie y por artículo, variantes, poses, procesos, síntomas y control de calidad |
| [02C · Cultivo e interfaz](prompts/02C_Cultivo_e_Interfaz.md) | Desarrollo, agua, nutrición, plagas, ausencias, tienda online y menús de campaña |

## Compilar y verificar

Usa Node 22.12 o posterior y npm. La preparación inicial descarga las dependencias. La compilación posterior es local y no requiere servir la carpeta por HTTP.

```sh
npm ci
npm test
npm run build
```

El artefacto se genera en `dist/Invernadero.html`. La copia distribuida con esta revisión está en `jugar/Invernadero.html`. Para repetir las pruebas de navegador, instala Chromium de Playwright una vez o indica la ruta de un Chromium ya instalado en la variable de entorno `BROWSER`.

```sh
npx playwright install chromium
npm run smoke
node src/estudio/manos/build.js
node src/estudio/manos/build.js --test
node --test tests/core.test.js tests/estudio/*.test.js tests/manos/*.test.js tests/vivero/*.test.js
node tests/precios-browser.js
node tests/vivero/recorrido.js
node tests/manos/visor.js
node tests/manos/recorrido.js
node tests/browser.js --photos
node tests/browser.js --bench
```

El modo de capturas regenera los ocho JPEG de este documento. La compilación de prueba es independiente de la jugable. Consulta [pruebas y límites](PRUEBAS.md) y [procedencia del código](ORIGEN.md).

## Diseño y plano

[Diseño de juego y desarrollo](Invernadero_Diseno_y_Desarrollo.md) · [Prompt 01](Invernadero_Prompt_01_Escenario.md) · [Medidas en centímetros](Invernadero_Nivel.json) · [Plano vectorial](Invernadero_Plano.svg)

![Tienda e invernadero de Segunda Hoja](Invernadero_Plano.png)
