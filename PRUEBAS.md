# Validación de Segunda Hoja

La campaña se verifica con `npm test` y `npm run test:campana`. El segundo comando requiere Chromium de Playwright o la variable de entorno `BROWSER` con la ruta de un ejecutable. La prueba abre el HTML de diagnóstico sin conexión, comprueba el registro del letrero, la compra y siembra del notebook, la venta de lavanda, el encargo y el retiro del girasol tras recargar. También prueba el filtro del copihue, la pasiflora del banco, el cambio de teclas y el tutorial. La simulación adelanta la caminata de los clientes y pone al personaje junto al mostrador.

El informe siguiente corresponde al recorrido T1 original. Sus tamaños y mediciones de rendimiento son históricos.

## Validación del recorrido T1

**19 de diciembre de 2026.** Node 24.24.0, Linux, Chromium 133 sin interfaz, Playwright 1.55.1. Capturas extraídas del lienzo WebGL del motor a 1440 × 810. El HTML jugable y el de diagnóstico se generan desde el mismo código. Solo el segundo expone la cámara de pruebas.

## Resultados

| Prueba | Evidencia |
| --- | --- |
| Compilación limpia | `npm ci`, `npm test`, `npm run build` y `npm run smoke` completados. Se comparó byte por byte la salida con el HTML portátil |
| Pruebas de lógica | 12 de 12. Escala, acceso por mampara, giro y contacto de puertas, sol y marcha, altura y ocupación, acceso protegido y separación entre un vidrio largo y la repisa girada |
| Navegador sin red | Abre desde archivo local. Entrada por ambas hojas, giro hacia el vano de servicio y cruce. La vuelta final alcanza X −2,53 m con la maceta en mano. El HTML distribuido abre sin la variable de diagnóstico |
| Manipulación | Selección por mirada, levantar, girar hasta ver el fondo y volver. Tres macetas en la balda intermedia y una en la superior. Pulsación de E de 430 ms, arrastre, giro de 90°, cancelar, repetir y confirmar. Se conservaron 47 IDs y el apoyo relativo. Se levantó el plato con su maceta |
| Plato y puertas | Un rayo vertical intercepta la malla opaca en el centro del plato vacío. La normal de los tres vidrios coincide con la de su hoja al cerrar, abrir y durante el giro. Se ensayó el cierre con el jugador en el vano y la salida sin empuje |
| Agarre | Se comprobó el número de manos y la posición finita de las muñecas en cada pieza portátil. En 101 posiciones del gatillo las tres falanges mantienen sus longitudes de 3,84, 2,66 y 1,93 cm. En el navegador se presiona, suelta y gira el aspersor en su superficie de apoyo |
| Giro y esquinas | R conserva la posición y la cámara ante WASD y el movimiento sin clic. El arrastre horizontal en espacio libre permite un cuarto de vuelta. Junto a un vidrio se detiene en el primer conflicto, incluso si cabe el ángulo final. Se comprueban la marcha inversa, el deslizamiento, el cruce de un mueble por el vano y salir del volumen de un cajón |
| Pileta | Cancelar y rechazar un punto inválido mantienen la posibilidad de ajustar. Tras mover y girar la pileta, E la fija. Al recargar se verificaron posición, ángulo, anclaje y la maceta sobre la repisa trasladada |
| Sol detenido | Con la cámara quieta a las 13:30 se desplazó una maceta 6,4 cm. Cambió la imagen y volvió a coincidir al restaurar la posición. Esta comparación detecta residuos en el cuadro completo. No aísla píxeles de sombra |
| Iluminación | [09:00](capturas/manana.jpg), [13:30](capturas/mediodia.jpg), [18:00](capturas/tarde.jpg) y [22:00](capturas/noche.jpg) con la misma posición y orientación. El cálculo de un metro al mediodía da 0,577 m de sombra sobre suelo horizontal |
| Tiempo | El barrido procesó 60 s de tiempo real y volvió a las 08:00. El reloj de juego alcanzó las 08:30. El ensayo lógico de marcha libre en 600 pasos mide 24,6 m en ambos modos |

Las pruebas de navegador combinan eventos de teclado y mouse, marcha con pasos fijos y posiciones de cámara programadas al ensayar cada mueble. Las capturas que aparecen en el README son salidas directas del motor. Los controles y la inspección precisan una prueba de comodidad en PC con mouse físico.

## Rendimiento y límites

La medición de referencia de la primera entrega, previa al ajuste de sombras, a 1920 × 1080 usó ANGLE sobre Vulkan **SwiftShader por CPU**. Se observaron 63 cuadros durante el barrido, con 1,02 FPS y un percentil 95 de 1.338 ms entre cuadros. La ejecución tomó 62,04 s incluyendo el último render y la lectura sincronizada de píxeles. El ensayo se detuvo en el segundo 60. Esta medición indica que el renderizado por software es insuficiente para jugar con fluidez. Falta medir una GPU física con aceleración activa. El límite de presentación es 60 FPS.

- La vereda es recorrible frente al local. La calle y las casas vecinas son escenografía. La cubierta se aprecia completa desde el interior. La fachada limita la vista de la cumbrera desde el suelo de la vereda.
- Los contactos y agarres se ajustan por familias. La vista de inspección aparta las manos para dejar libre la base. El control de muebles usa una envolvente rectangular y una reserva de paso. Puede rechazar giros en lugares muy ajustados.
- El guardado tras instalar el lavadero se probó en Chromium con almacenamiento local habilitado. El juego en esta fase requiere teclado, mouse y WebGL 2. No se validaron móviles, mando, Safari ni la instalación en un equipo Windows con GPU dedicada.

SHA-256 del portátil `dd608faab8e31223ba1bd6db7bb420d2ff50e7a2afe5bd23a5f8ec10e6400534`.
