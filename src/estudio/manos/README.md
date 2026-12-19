# Segunda Hoja · Estudio de manos 02D

Estudio de María Paz y Diego integrado en el recorrido con la tecla F. Contiene T1 en 917f4c4 y el estudio 02B en a5bec22. La versión para revisar es un HTML autocontenido para navegador con WebGL 2. No requiere servidor. No guarda partidas ni abre conexiones de red.

## Reproducir

Desde la raíz, con Node 22.12 o posterior y las versiones del archivo de bloqueo.

```sh
npm ci
node build.js
node build.js --test
node src/estudio/manos/build.js
node --test tests/core.test.js tests/estudio/*.test.js tests/manos/*.test.js
node src/estudio/manos/build.js --test
npx playwright install chromium
node tests/manos/visor.js
node tests/manos/recorrido.js
node tests/browser.js
node tests/estudio/bancoJuego.js
```

Abrir dist/Invernadero_02D.html. El archivo con sufijo _test expone el banco de pruebas y se usa únicamente en desarrollo. El ensayo del navegador acepta BROWSER con la ruta local de Chromium y CUADERNO con la ruta del cuaderno opcional.

- 1, 2 y 3 seleccionan primera persona, tercera persona y cámara libre. Arrastrar para orbitar, rueda para acercar. En la libre se puede ocultar el mesón para observar desde abajo.
- Espacio pausa o continúa. Las flechas avanzan o retroceden 1/60 s. Las marcas grises siguen los tiempos de referencia. Las naranjas indican los puntos de validación del ensayo.
- Desactivar Repetir para sostener la postura final. Probar la velocidad normal, media y un cuarto. Anclajes muestra los puntos de control de cada mano, no un mapa de presión.
- Comparar con fotos admite el cuaderno Invernadero_Manos_02D.html o una imagen local. Se leen los datos como JSON, sin ejecutar el HTML. Elegir otra toma en el recuadro. Las vistas estáticas son detalles. El visor solo mantiene la comparación en memoria.
- En la prueba de siembra se puede alternar lechuga y echeveria, y ampliar el grano. La lupa cambia el encuadre sin escalar el grano.
- Para ensayar un fallo, escoger Rechazar al final y Desde el inicio en Maceta ajustada. Cambiar a Aceptar y pulsar Reanudar. También se puede cancelar una descarga parcial entre 330 y 710 ms o esperar una respuesta tardía.

## Agarre y giro

En el recorrido, la cámara de las manos comparte la inclinación y el campo de visión de la cámara del local durante el transporte. El brazo acompaña el movimiento y el borde del recipiente se mantiene horizontal. El giro y la inspección conservan sus controles independientes. Las bases opacas tienen grosor y los orificios de drenaje se representan con rebajes ciegos. El contenido no simula derrames.

El mesón y el banco botánico comparten los movimientos de cortar cinta, abrir el saco, sostener el cepellón y enmacetar. El adaptador del banco conserva el tiempo de espera y cancelación del catálogo. El corte crece a partir del extremo lejano y solo llega hasta la punta de la hoja. Al soltar el cepellón se mantiene el ancho de la palma y las manos se retiran con los dedos en reposo.

La maceta se sostiene con los pulgares extendidos sobre la pared cercana y las otras yemas rodeando hacia abajo. El cortacartón usa un agarre bajo el mango y el pulgar longitudinal. La cuchilla sale al elevarse y se retrae al apartarse. En la tijera se calculan los centros de las falanges respecto de cada anilla y el ángulo de cierre. La pinza usa una curva independiente para el índice, el pulgar en oposición y tres dedos libres. Se ha calibrado la distancia de las yemas con los seis tamaños de semillas de 02B.

La pala gira hacia dentro al recoger y volcar el sustrato. La extracción empieza en la postura antes marcada en 0,766 s y dura los 0,754 s restantes. Se omite el acercamiento anterior. La punta queda bajo el sustrato mientras se inicia la carga y sube con el cepellón.

## Qué se anima

41 entradas, incluidos los 17 identificadores anteriores, variantes y una inspección de envases. Los grupos abarcan macetas, caja de Cata, notebook, sacos, pala, sustrato, sobre, siembra, riego, aspersor, trasplante, inspección de hojas, tijera y cosecha. Las tomas alternativas no alargan los gestos. Las marcas son decisiones de diseño, no medidas de tiempo real ni captura de movimiento.

El estudio usa el molde de mano de T1, poses de agarre compartidas, geometría botánica de 02B y modelos de regadera, pala y pulverizador del juego. Las piezas articuladas de ensayo incluyen una caja con cuatro bisagras, un notebook, envases, tijera y una rama aislada. El cuerpo, el peso, los codos, las partes ocultas, el corte real de la ramita y las fases adicionales de apertura son interpretaciones. Los guantes y el personaje son de prueba.

El módulo motor conserva los campos de los clips heredados y reexporta secuencia para consumidores de un solo comando. El visor usa Secuencia con varias marcas en milisegundos. El catálogo histórico de 02B se conserva para reproducir su manifiesto. En 02D el tiempo transcurrido se acumula por reloj. La cámara no crea ni sustituye ningún objeto. Los apoyos se transforman desde un único modelo.

## Verificación y límites

- Ensayos a 30, 60 y 120 Hz y saltos de hasta 6 s. Se cubren confirmación diferida, cancelación, reintento, respuesta duplicada mediante recibos, retorno y reanudación. Los FPS de renderizado dependen del equipo.
- El recorrido verifica seis inclinaciones de cámara por objeto, la posición del codo y el transporte de la maceta sobre el plato. Se comprueba el espesor del fondo con rayos desde dentro y desde abajo, sin usar la sombra de contacto.
- En Chromium se comprueban 548 poses y 164 vistas con las manos de escala 0,88 y 1,12. Se comprueban identidad de transformaciones entre cámaras, longitudes de brazos, gatillo, interrupción de agua y ancho de pantalla móvil.
- Distancia mínima firmada entre los vértices del guante y la sección de revolución del apoyo, al cerrar y al sostener, en tres tamaños. Positivo indica separación y negativo indica penetración. Costados de greda de 3 L entre +0,47 y +0,52 mm, borde de 1 L entre +0,30 y +0,55 mm y apoyo inferior del plato entre +0,23 y +0,27 mm. Se excluyen facetas, adornos y deformación real. Son muestras de esas poses y superficies. No se ha certificado la ausencia de cruces en las transiciones, las anillas de tijera, los envases flexibles o el follaje.
- Se simula un cepellón de 50 mL en recipientes de 350 y 1000 mL. Holgura radial nominal en la boca de 19,23 y 37,14 mm. La identidad, el estado y la humedad se mantienen al cambiar de cámara. El ensayo no calcula viabilidad de cultivo. Los chorros y la caída de material son partículas ilustrativas.

## Entrega al Prompt 03

La historia de main incluye 02B y 02D. Verificar con git merge-base --is-ancestor d689a0d main antes de incorporar los otros tramos. No copiar otra vez sus modelos ni sustituir el recorrido T1. No incluir fotos o el cuaderno en Git o en el paquete.

El visor no llama a 02A o 02C. Los rótulos del visor no son comandos. La adaptación futura debe reservar opId por operación y enviar a la logística el sobre con tipo, version, payload, sede, actor, revision y opId. Leer de nuevo el estado aceptado al recibir una respuesta tardía. El libro local solo ensaya deduplicación durante la ejecución. A conserva la autoridad sobre inventario y guardado. C valida el desarrollo vegetal.

| Ensayo | Operación prevista y condición |
| --- | --- |
| Maceta, plato, notebook y bultos | mover con id, origen y destino válidos. Mover el soporte correcto según el conjunto. Abrir o cerrar el notebook cambia el foco local. Presentar una planta no ejecuta una venta. |
| Caja de Cata | abrir_paquete con id y paso. Seguir cinta, exterior_1, exterior_2, interior_1, interior_2 y papel. Leer el índice paso guardado por A. Después de cinta continuar en exterior_1. En el visor Corte y Solapas son pruebas independientes. |
| Sobre y saco | abrir_paquete con id para el envase compatible. El hilo es preparación. |
| Sustrato | llenar con id, cantidad y destino al depositar. Antes de habilitar una pala persistente hace falta acordar la reserva, devolución y descarga parcial con A. |
| Semilla | sembrar con id, lote y destino en la celda aceptada. La pinza y la palma no descuentan stock. |
| Agua | regar una vez por volumen aceptado. Conciliar fuente, cantidad y destino de A con deposito, ml y destino de C. Abrir y cerrar el caudal son señales visuales. No facturar gotas ni ambos extremos. |
| Cepellón | trasplantar con el mismo id. Conciliar el destino de mano de A con las acciones extraer, asentar y cancelar de C. Mantener bola, volumen, humedad y daños reales. Rechazar destino conserva la carga. |
| Sanidad y cosecha | validar tratar y cosechar con el producto y la planta reales. La prueba de aspersor no deduce dosis. |
| Tijeras y hoja | Separar hoja y Cruce de las hojas son eventos locales. Falta definir poda y retirada por id de planta y órgano, herramienta, autorización, daño y cicatriz. No reutilizar cosecha, venta ni tratamiento. |

Antes de activar estos gestos en campaña, probar el adaptador con los estados y rechazos reales de A y C. El visor no integra el Prompt 03.
