# Validación del recorrido T1

**19 de diciembre de 2026.** Node 24.24.0, Linux, Chromium 133 sin interfaz, Playwright 1.55.1. Capturas extraídas del lienzo WebGL del motor a 1440 × 810. El HTML jugable y el de diagnóstico se generan desde el mismo código. Solo el segundo expone la cámara de pruebas.

## Resultados

| Prueba | Evidencia |
| --- | --- |
| Compilación limpia | `npm ci`, `npm test`, `npm run build` y `npm run smoke` completados. Se comparó byte por byte la salida con el HTML portátil |
| Pruebas de lógica | 7 de 7. Escala, acceso por mampara, giro y contacto de puertas, sol y marcha, altura y ocupación, acceso protegido y separación entre un vidrio largo y la repisa girada |
| Navegador sin red | Abre desde archivo local. Entrada por ambas hojas, giro hacia el vano de servicio y cruce. La vuelta final alcanza X −2,53 m con la maceta en mano. El HTML distribuido abre sin la variable de diagnóstico |
| Manipulación | Selección por mirada, levantar, girar hasta ver el fondo y volver. Tres macetas en la balda intermedia y una en la superior. Pulsación de E de 430 ms, arrastre, giro de 90°, cancelar, repetir y confirmar. Se conservaron 47 IDs y el apoyo relativo. Se levantó el plato con su maceta |
| Sol detenido | Con la cámara quieta a las 13:30 se desplazó una maceta 6,4 cm. Cambió la imagen y volvió a coincidir al restaurar la posición. Esta comparación detecta residuos en el cuadro completo. No aísla píxeles de sombra |
| Iluminación | [09:00](capturas/manana.jpg), [13:30](capturas/mediodia.jpg), [18:00](capturas/tarde.jpg) y [22:00](capturas/noche.jpg) con la misma posición y orientación. El cálculo de un metro al mediodía da 0,577 m de sombra sobre suelo horizontal |
| Tiempo | El barrido procesó 60 s de tiempo real y volvió a las 08:00. El reloj de juego alcanzó las 08:30. El ensayo lógico de marcha libre en 600 pasos mide 24,6 m en ambos modos |

Las pruebas de navegador combinan eventos de teclado y mouse, marcha con pasos fijos y posiciones de cámara programadas al ensayar cada mueble. Las capturas que aparecen en el README son salidas directas del motor. Los controles y la inspección precisan una prueba de comodidad en PC con mouse físico.

## Rendimiento y límites

La medición de 1920 × 1080 usó ANGLE sobre Vulkan **SwiftShader por CPU**. Se observaron 63 cuadros durante el barrido, con 1,02 FPS y un percentil 95 de 1.338 ms entre cuadros. La ejecución tomó 62,04 s incluyendo el último render y la lectura sincronizada de píxeles. El ensayo se detuvo en el segundo 60. Esta medición indica que el renderizado por software es insuficiente para jugar con fluidez. Falta medir una GPU física con aceleración activa. El límite de presentación es 60 FPS.

- La vereda es recorrible frente al local. La calle y las casas vecinas son escenografía. La cubierta se aprecia completa desde el interior. La fachada limita la vista de la cumbrera desde el suelo de la vereda.
- Los contactos y agarres se ajustan por familias. La vista de inspección aparta las manos para dejar libre la base. El control de muebles usa una envolvente rectangular y una reserva de paso. Puede rechazar giros en lugares muy ajustados.
- El escenario se reinicia al recargar. El juego en esta fase requiere teclado, mouse y WebGL 2. No se validaron móviles, mando, Safari ni la instalación en un equipo Windows con GPU dedicada.

SHA-256 del portátil `d83ba1a4e58e22f8574da315459724208b10405e5cc35b6c12a0e27638272eaa`.
