# Validación de Segunda Hoja

## Pantalla y filtros

- `node --test tests/menu/pantalla.test.js` verifica las preferencias antiguas, los tamaños habituales, el límite de cuadros con distintas frecuencias de refresco y la suspensión y recuperación de los efectos.
- `node build.js --test && node tests/menu/pantalla.js` verifica los controles, las dimensiones del lienzo, el reloj en pausa, el contador y la recarga. También compara los píxeles de cada filtro contra un patrón de referencia y comprueba la liberación de las texturas al apagarlos.

## Agenda del ventanal

- `node --test tests/agenda/*.test.js` comprueba las fechas de campaña, años bisiestos, cuatro llamados por mes, guardado por sucursal, la cola de citas, abonos, descuentos, turnos de noche y los tratamientos del carro.
- Tras `node build.js --test`, ejecuta `node tests/agenda/navegador.js` para entrar al local sin red y probar el ventanal con E y clic, los cinco tipos de anotación, el cambio de mes, una recarga y dos tamaños de pantalla móvil.
- `AGENDA=1 node tests/ventas/recorrido.js` recorre una venta rebajada desde la reserva hasta la boleta. `node tests/cuidados/escena.js` comprueba la ausencia del carro sin comprar y el tratamiento de los tres casos con el carro propio.
- Tras `node build.js --test`, `node tests/agenda/entrega.js` sigue la maceta desde la vereda, la puerta y las manos del cliente hasta la bandeja y de regreso. Verifica las cancelaciones y que se conserve el turno de ventas. `node tests/misiones/compost.js` completa la práctica desde el menú sin escribir en la campaña.

## Campaña integrada

El HTML portátil se genera con `npm run build`. Para la compilación de diagnóstico se usa `node build.js --test`. Chromium de Playwright o un ejecutable indicado en `BROWSER` permite repetir los recorridos. Para automatizar las pruebas se usó Chromium de escritorio con WebGL por software. El HTML portátil se abrió directamente desde el disco, sin servidor ni peticiones de red.

| Comprobación | Alcance observado |
| --- | --- |
| `npm test` | La suite cubre las reglas de campaña, la banda sonora, los módulos de simulación y las dos entradas para el Taller. El catálogo recorre 605 presentaciones y ancla los modelos de 303 especies |
| `node tests/campana/publicada.js` | Registro, personaje, correo, compra inicial por $181.480, llamada, marcha, plano con H y reanudación tras recargar. Se comprueba que persisten la licencia, el saldo y la compra |
| `npm run taller` | ZIP de producción con una sola entrada. Se comprobaron la descompresión, el CRC y la igualdad byte por byte con el juego publicado |
| `node tests/campana/navegador.js` | Eventos de teclado y mouse en el prólogo. Comprueba que Shift corre por ambos lados, E confirma el ángulo sin soltar y el paquete recupera el gesto tras recargar. El pedido y los seis sobres se registran una vez |
| `node tests/vivero/recorrido.js` | Comienza con el regalo preparado. Usa las superficies del taller y la mira. Comprueba el rechazo de apertura anticipada, la tierra, el agua, el montaje, los trasplantes, la exposición, el giro del cartel, el diálogo antes de llegar a la caja y el cobro persistente de la misma lechuga |
| `node tests/huerto/escena.js` | Montaje por arrastres separados, gestos sobre el sustrato, consumo de herramientas, crecimiento y traslado entre recipientes. Incluye composición y separación de dos rosetas en una Pliegue |
| `node tests/ventas/recorrido.js` | Parte de una tienda restaurada y una planta de prueba. Revisa la libreta, el cordel, la visita, la negociación y el importe. Se observó una oferta de $2.290 que cerró por $2.234 y sumó 17 XP. La decisión depende del perfil |
| `node tests/obras/convenio.js` | A partir de una primera venta preparada, ambas láminas se pueden mover sin duplicar la muestra de 10 L |
| `node tests/personas/estudio.js` | Edición de rostro, uniforme, guantes y pelo, cambio de proporción de pantalla, confirmación y animación de vecinos |
| `node tests/browser.js` | Puertas, giro y apoyo de objetos, carga de repisas, instalación del lavadero y recarga |
| `node tests/estudio/bancoJuego.js` | Entrada y regreso desde el recorrido libre, comparación de colecciones y consulta de la pasiflora. Sin acceso al antiguo cuaderno de compra |
| `node tests/campana/viajes.js` | Partida preparada con tres cierres. Guía de Cata y herbario, acceso a Locales desde el notebook, delegación, dos arriendos, traslado de una maceta, recarga en Pasaje Claro y regreso sin repetir pagos. El informe conserva una venta por $2.190 y una comisión de $175 |
| `node --test tests/revistas/motor.test.js` | Reseñas, rotación y elección de encargos, seis editoriales, encuadre del salón, negativos verticales, cambio de foto, pago único, respaldo y recarga |
| `node tests/revistas/navegador.js` | Tras `node build.js --test`, aceptar en Correo, fotografiar, cambiar el adjunto, verificar que prueba y JPG sean idénticos, leer la respuesta y recuperar la portada tras recargar |
| `node tests/campana/fotos.js` | Dos tomas de la misma lechuga, cambio de aumento, comparación en el libro, búsqueda de tomate, copia y recarga. Descarga del JPG original tras recargar, seis cultivos en foco en el bancal y toma general del salón con cambios de apertura y exposición. Retiro de un sobre de la repisa y devolución por el precio de compra en el buzón |
| `node --test tests/audio/*.test.js` | Una sola línea melódica, acordes sostenidos y bajo, sin canal de percusión. Duraciones, cambios de compás, exportación MIDI y continuidad durante demoras del renderizado |
| `node tests/audio/entre-dos-hojas.js` | Reproducción del disco sin red, selección manual, cambio de día a noche y de noche a día, pausa y silencio |
| `node tests/audio/navegador.js` | Cinco temas anteriores con síntesis sin red, sin bucles de percusión, efectos por superficie, límite de repeticiones y silencio |
| `node tests/barrios/viajes.js` | Entornos propios de cada local y lectura de la carta de la oficina en el muelle de entregas |
| `node tests/campana/muestra.js` | Generación de una partida del día 4, exportación y primera obra sobre el estado y saldo de la campaña |
| `node tests/expansion/recorrido.js` | Ensayo aislado con hitos preparados. Valida las cuatro obras hasta 288 m², testero, colisiones, sombra y vidrio por tramo |
| `node tests/fotones/escena.js` | Fotómetro, luminarias, reloj, altura, anclajes, cobro e instalación posterior |
| `node tests/cuidados/campana.js` | Tagete enfermo, diagnóstico, aislamiento, tratamiento, lavado, controles, alta y goteo |
| `node tests/cosechas/escena.js` | Collar y aporca, pala de lado y hacia abajo, extracción manual de tres papas hacia arriba, canasto, pesaje, negociación con la feria y corte de tomate |
| `node tests/auxilio/navegador.js` | Solicitud al buzón sin fondos, recarga durante el envío y retiro de una única entrega |
| `node tests/respaldo/campana.js` | Archivo del notebook con G, descarga de JSON, selección y confirmación de copia, ensayo del día 4 y regreso a la partida anterior |
| `node tests/acceso/navegador.js` | Capa de entrada aislada en Chromium con mando simulado, teclado, gesto fijo y eventos táctiles |
| `node tests/proveedor/recepcion.js` | Compra de compostera por $42.990, espera, cuatro gestos de apertura, carga de restos, manivela y recuperación de 3 L tras la maduración. Comprueba cancelar y confirmar la devolución física de una caja intacta |
| `node --test tests/campana/delegacion.test.js` | Identidad de la planta vendida, inventario protegido, descuentos, comisión, caja, inversión, tiempo de ausencia y comparación reproducible de tres vitrinas |

## Comprobación del balance

En el recorrido de viajes se descuentan dos depósitos de $2.500.000 del saldo inicial. La maceta que viaja queda en La Placita. La que queda a la venta en Segunda Hoja produce $2.190 y se descuenta una comisión de $175. La variación de caja al regresar es de −$4.997.985. Una visita posterior a La Placita conserva la maceta trasladada y el mismo saldo.

La prueba de delegación comienza con cinco macetas listas para vender, sin especies destacadas y con los mismos perfiles de visita. Compara 600 segundos de atención en un solo avance y en intervalos de 17 segundos con un último tramo menor. Ambos recorridos dan los mismos resultados.

| Vitrina | Primera venta | Vendidas | Quedan | Margen tras comisión |
| --- | ---: | ---: | ---: | ---: |
| Lechugas | 90 s | 4 | 1 | $1.832 |
| Lavandas | 180 s | 1 | 4 | $5.557 |
| Mixta | 90 s | 3 | 2 | $4.806 |

Estos valores describen una jornada preparada. Para comparar la rentabilidad de un ciclo completo también hay que medir el tiempo de cultivo y el consumo de cada equipo.

## Comprobar la entrega para Windows

1. Ejecuta `npm run taller` y extrae `exportar/Invernadero.zip` en una carpeta vacía.
2. Ejecuta `node tests/campana/publicada.js ruta/al/index.html` apuntando al archivo extraído. Sin argumentos se prueba `dist/index.html`, la entrada que usa el Taller al importar el ZIP de GitHub.
3. En Windows x64 importa el ZIP en el Taller 1.1, genera la aplicación y pulsa **Probar juego**. Inicia una campaña, sal y vuelve a abrir el ejecutable desde `content`. Comprueba **Continuar**, el control del mouse y el guardado.

Se verificaron los dos primeros pasos en Linux con Chromium sin conexión. La ejecución nativa del Taller y del EXE requiere Windows y queda pendiente de validación.

## Alcance frente al diseño

La primera sucursal permite recorrer la historia hasta cobrar y seguir atendiendo en otras jornadas. El recorrido guiado de venta recoloca la cámara entre estaciones y adelanta tres intervalos de crecimiento. Las comprobaciones del catálogo son automáticas. Quedan por medir los minutos de la primera jornada completa a velocidad natural con jugadores externos y el rendimiento en distintos equipos.

| Sección del diseño | Integrado en primera persona | Pendiente |
| --- | --- | --- |
| T0 a T5 | Prólogo, discos o saco, bandeja, cajón base y nuevos bancales, primera venta, Cata, libro con muestras 3D, búsqueda, seis ejercicios y fotos de plantas, bancales y escenas completas | Hasta dos fotos recientes por ejemplar y veinte en total según tamaño. El original se conserva en el navegador y la miniatura viaja en el respaldo. Las fichas reconstruyen brotes y raíces |
| T6 | Goteo, nutrición, sales, aireación, diagnóstico, contagios, control y rescate, luz, cosecha individual y propagación | Detalle de raíces y síntomas comparable en todas las especies. Las 303 comparten protocolos por tipo de órgano |
| T7 y T8 | Restauración, pintura, basurero interior, compost, decoración de pie, catálogo del notebook, entregas y devolución de cajas intactas en el muelle, precios y negociación, encargos con abono, retiro exclusivo y reposición de emergencia. Composición de dos suculentas y devolución de sobres cerrados | Tras abrir la caja solo se devuelven sobres cerrados con comprobante. Una visita presencial activa por local |
| T9 y T10 | Cuatro ampliaciones, lámparas y vidrios por tramo, tres planos y demandas distintas, arriendo y traslados desde Locales, riego por encargo, ventas por comisión, informe de regreso y balance | Los puestos callejeros son ambientales. Los retiros esperan la vuelta del jugador |
| T11 | Copia y restauración local, modalidad sin mantener clic, entrada alternativa de mando y táctil, catorce temas y cinco anteriores sin percusión, con efectos sintetizados | Validación en dispositivos físicos, grabaciones de campo, balance prolongado y pruebas de carga con cientos de plantas. Se recomienda teclado y mouse en escritorio |

La voz depende de disponer de síntesis local en español. El regalo requiere abrir la caja y sacar su contenido. La colocación de los útiles en la repisa es automática. Para evitar conflictos con una partida antigua, conviene abrir la prueba en un perfil nuevo. El registro de encargos de la interfaz antigua todavía carece de una migración completa.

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

La medición de referencia de la primera entrega, previa al ajuste de sombras, a 1920 × 1080 usó ANGLE sobre Vulkan **SwiftShader por CPU**. Se observaron 63 cuadros durante el barrido, con 1,02 FPS y un percentil 95 de 1.338 ms entre cuadros. La ejecución tomó 62,04 s incluyendo el último render y la lectura sincronizada de píxeles. El ensayo se detuvo en el segundo 60. Esta medición indica que el renderizado por software es insuficiente para jugar con fluidez. Falta medir una GPU física con aceleración activa. El límite de presentación de esa versión era de 60 FPS. Ahora se puede cambiar en Configuración → Pantalla.

- La vereda es recorrible frente al local. La calle y las casas vecinas son escenografía. La cubierta se aprecia completa desde el interior. La fachada limita la vista de la cumbrera desde el suelo de la vereda.
- Los contactos y agarres se ajustan por familias. La vista de inspección aparta las manos para dejar libre la base. El control de muebles usa una envolvente rectangular y una reserva de paso. Puede rechazar giros en lugares muy ajustados.
- El guardado tras instalar el lavadero se probó en Chromium con almacenamiento local habilitado. El juego en esta fase requiere teclado, mouse y WebGL 2. No se validaron móviles, mando, Safari ni la instalación en un equipo Windows con GPU dedicada.

SHA-256 del portátil `dd608faab8e31223ba1bd6db7bb420d2ff50e7a2afe5bd23a5f8ec10e6400534`.
