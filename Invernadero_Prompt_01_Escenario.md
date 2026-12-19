# Prompt 01 · La luz de Segunda Hoja

**Entrega solicitada** · Escenario 3D recorrible en primera persona, T0 y T1 de Invernadero.  
**Destino** · `dbastias37/invernadero`, rama `main`. El proyecto de origen `dbastias37/q-express` se consulta en modo de lectura.

## Encargo

Actúa como desarrollador senior de juegos 3D para navegador, responsable de programación gráfica, diseño de niveles, arte y controles. Trabaja en el repositorio de Invernadero. Construye y prueba una primera versión ejecutable. El objetivo de este tramo es comprobar escala, atmósfera, manipulación de objetos, apoyos físicos y movimiento solar. Empieza la ejecución directamente en el mundo, sin portada ni pantallas intermedias.

Quiero abrir el juego a las ocho de la mañana, ver la florería desde la vereda y reconocer el invernadero al fondo a través de dos planos de vidrio. Entro, atravieso el salón y giro hacia la puerta de servicio. En el mesón negro hay una maceta vacía de vivero. La levanto, miro los agujeros de abajo y la dejo en el segundo nivel de una repisa. Muevo la repisa con la maceta encima. Avanzo únicamente el sol para comparar la sombra de la misma maceta sobre la madera al mediodía y al atardecer. Salgo a la vereda de noche y todavía se distingue la silueta del techo a dos aguas.

**Si esa secuencia se puede realizar con las manos, sin instrucciones sobre la pantalla y sin fallas de escala, la primera entrega cumple su propósito.**

## 1. Archivos y alcance

- Lee [el diseño del juego](Invernadero_Diseno_y_Desarrollo.md), sobre todo los capítulos 03, 04, 09, 10, 18, 19 y 21. Este prompt tiene prioridad para el alcance de esta entrega.
- Usa [Invernadero_Nivel.json](Invernadero_Nivel.json) como fuente de posiciones. Compara con el [plano](Invernadero_Plano.png) y su [versión vectorial](Invernadero_Plano.svg). El plano es una referencia técnica. El mundo se construye con geometría 3D real y escala métrica.
- Revisa el código de [Q-Express en la revisión de referencia](https://github.com/dbastias37/q-express/tree/eae83e8e8151b4e5b3261be614f35866dfe047c9). Inspecciona su orden de carga, WebGL, cámara, locomoción, colisiones, selección por mirada, manos, materiales y pruebas de agarre. Adapta los componentes reutilizables en el proyecto nuevo y registra las rutas de origen, revisiones, licencias y cambios en `ORIGEN.md`. Mantén las dependencias y el guardado de ambos proyectos separados. Si no puedes acceder a un componente, identifica cuál y documenta la solución que realmente uses.
- Mantén el lenguaje de Q-Express en proporciones, manos, peso visual, siluetas y materiales mate. Usa la geometría de Invernadero para la iluminación. Comprueba la firma de las mallas antes de usar iluminación precalculada. Los muebles que se mueven y las sombras del sol necesitan actualizarse en tiempo real.
- Alcance exclusivo del escenario. Sin menú principal, HUD, textos flotantes, tutorial, reloj sobreimpreso, inventario, personajes de calle, ventas, música de menú, compras, llamadas, jardinería, cultivos, obra jugable, sucursales, multijugador, publicación web ni Render. El notebook y la caja son objetos físicos inactivos. No importar el interior de la sucursal de encomiendas.
- Abre directamente la escena. Si el navegador exige una interacción para capturar el mouse, el primer clic activa la mirada sobre la propia escena. Ese clic no recoge nada. Comunica los controles en el README. La experiencia debe poder probarse sin red una vez instaladas sus dependencias.

## 2. Escala y arquitectura

El JSON usa centímetros enteros. Convierte una vez a metros al importar. La posición de cada mueble es la esquina de menor X y Z. Calcula el centro para render y colisión. Y es altura. En planta la calle queda a la izquierda, el fondo a la derecha y +Z hacia abajo. No inviertas la lámina ni muevas la puerta para acortar el recorrido.

| Elemento | Requisito |
| --- | --- |
| Salón | X 0–8,40 m, Z 0–9,60 m, altura 3,10 m. Piso de tablas con cambios de tono y muros opacos con marcas del uso anterior. |
| Frente | X 0. Puerta centrada de dos hojas de 0,90 m, Z 3,90–5,70. Vitrinas en Z 0,42–3,46 y 6,14–9,18. Las dos hojas despejan el centro al abrir. |
| Mampara | X 8,40. Dos paños en Z 0,60–3,95 y 4,45–7,60. Único paso de servicio en Z 7,95–9,25, ancho 1,30 m, abre hacia el invernadero. |
| Invernadero | X 8,40–20,40 m, Z 0–9,60 m. Piso mineral lavable. Cinco módulos de 2,40 m a cada lado y cuatro paños en el testero. |
| Techo | Aleros a 3,00 m y cumbrera longitudinal a 4,80 m sobre Z 4,80. Dos faldones acristalados con estructura que continúe la modulación lateral. |
| Paso libre | Mantener la franja de servicio Z 8,00–9,60 en el fondo y los dos barridos de puertas. Conservar acceso a la pileta y al escritorio. |
| Exterior | Vereda jugable, solera, calzada, fachadas vecinas, tendido discreto, árboles de calle y suficiente profundidad para ver un barrio desde cada vidrio. |

Genera los módulos a partir de sus medidas. Deja la posibilidad de agregar cuatro módulos en el futuro sin cortar ventanales. En este tramo se muestran solo los cinco iniciales. Cada marco debe corresponder a una unión real. Evita perfiles duplicados, postes en el centro del acceso y geometría coplanaria que parpadee. La cubierta tiene remate, espesor, canaleta y bajada de agua. Las bisagras deben coincidir con los ejes de giro y la colisión acompaña la hoja.

**Punto de partida.** En la vereda, cerca de X −2,80 y Z 4,80, a una altura de ojos aproximada de 1,62 m, mirando hacia +X. Ajusta unos centímetros para leer ambos espacios. La vereda permite observar la fachada de frente y en ángulo. Delimita el tramo caminable con elementos naturales del barrio. Evita bloquear el paso frente al vidrio con paredes invisibles cercanas.

## 3. Dirección de arte

La florería lleva meses cerrada. En la pared se distinguen el rectángulo más claro de un cuadro antiguo y dos agujeros de fijación. El borde del mostrador está pulido donde se apoyaban los codos. Hay aros de agua seca, una etiqueta manuscrita y una sombra de polvo alrededor de un macetero. No convertir el lugar en una ruina. Debe dar ganas de quedarse a trabajar.

El letrero físico de **Segunda Hoja** usa caracteres propios, volumen, una segunda hoja pequeña naciendo del remate de la H y pintura verde botella algo gastada. No colocar una interfaz en la fachada. La madera cálida del frente contrasta con el suelo mineral claro, metal verde grisáceo y vidrio del fondo. Mantener un acento terracota reconocible en ambos ambientes.

Paleta orientativa en sRGB. Verde botella `#20483E`, madera `#A57B5B`, cal `#F4EFE3`, negro del mesón `#303634`, terracota `#BE6847`, azul de vidrio `#A4CDD0` y sombra nocturna `#213B48`. Las superficies necesitan variaciones de rugosidad, cantos trabajados y contacto en la base. Evita los reflejos de plástico en el suelo y las aristas con filo infinito.

El vidrio es legible por marcos, reflejo rasante, suciedad localizada y transmisión de luz. Se debe poder mirar desde el exterior a través de la fachada y la mampara tanto de día como de noche. Comprueba orden de transparencia, profundidad y sombras. La suciedad es material visual en esta entrega. El jugador todavía no la limpia.

## 4. Equipamiento que debe estar presente

En esta escena de prueba ya se encuentran colocados los elementos necesarios para ensayar la distribución. Los estados `sugerido` y `opcional` del plano siguen significando compras futuras en la campaña. Prepara una configuración de ensayo separada para que el mobiliario no se regale al comenzar la historia.

| Grupo | Piezas mínimas | Comportamiento |
| --- | --- | --- |
| Edificio | Muros, piso, marcos, techo, desagüe y pileta con llave | Fijos. Las puertas se articulan. La llave no dispensa agua todavía. |
| Frente | Repisa larga recuperable, dos muebles de vitrina, una isla y mostrador con caja | Apoyos utilizables, con distintos altos. La repisa larga se divide en módulos contiguos dentro de los 6,50 m del plano para poder moverlos. |
| Fondo | Escritorio con notebook cerrado, mesón negro de 1,20 × 0,60 × 0,85 m, repisa de insumos de 2 × 0,60 m con tres alturas útiles, cajón vacío de 1,20 × 0,80 m | Móviles. Estructura del mesón con patas cuadradas, travesaños y placas. El cajón tiene dos filas de tablones y fondo visible. |
| Mano | Regadera vacía de 4 L, pala corta, aspersor vacío, balde, martillo, bandeja de 12 celdas y saco cerrado | Tomar, acercar, girar, transportar y apoyar. No se consumen ni aplican productos. |
| Maceteros | Al menos uno de cada línea del capítulo 09 y varios ejemplares iguales de vivero | Vacíos. Se aprecia el interior, aro, espesor, base, orificios y plato cuando corresponde. |

Distingue el plástico terracota apilable, el cilindro negro mate con plato separable, la funda trenzada con asas, el cuenco blanco facetado, la cerámica marfil estriada, el macetero café liso y el contenedor profundo. La funda deja ver su interior y admite un recipiente compatible. Un plato puede sostener una maceta. Los objetos encajados se mueven con el soporte hasta que alguien los levanta. No simular una pila de macetas mediante una sola malla inseparable.

## 5. Manipulación directa

| Entrada propuesta | Resultado |
| --- | --- |
| WASD y mouse | Caminar y mirar, conservando la escala y suavidad de Q-Express |
| E breve | Abrir o cerrar una puerta enfocada, tomar un objeto pequeño o apoyarlo sobre una superficie válida |
| E sostenida durante 0,40 s sobre un mueble | Iniciar su recolocación. Soltar la tecla no confirma. El siguiente toque de E confirma. |
| Botón derecho sostenido con objeto en mano | Acercarlo y usar el mouse para inspeccionar lados, borde, base e interior. Al soltar se recupera la vista. |
| Q y R al recolocar | Girar en pasos de 15°. Con Mayús, ajuste de 90°. La rueda cambia la distancia dentro del alcance. |
| Esc | Cancelar la operación y recuperar el último apoyo seguro, sin abrir menús. Si el navegador libera el mouse, recuperar con un clic sin disparar acciones. |

**Apoyos.** Identifica cada objeto y cada balda por separado. Un rayo de selección respeta paredes y oclusión. La superficie elegida debe ser la que mira la persona, aunque haya otra repisa arriba. Valida la huella en coordenadas locales, la altura libre, las patas, los bordes y los objetos vecinos. Un plato no ocupa la balda completa. Pueden convivir varias macetas de diámetros distintos sin ranuras dibujadas.

**Movimiento.** Las cosas en reposo permanecen quietas. Al tomar una, el pulgar y los dedos contactan el borde o el mango según el objeto. Con dos manos se sostiene la base de lo grande. Al apoyar, ajustar la base al plano correcto y quitar la velocidad residual. No implementar lanzamientos. Para mover un mueble grande, mostrar que se empuja o arrastra a ras de piso. No levantar una estantería con dos dedos.

**Carga.** Cada mueble mantiene su árbol de apoyos mediante posiciones relativas. Al moverlo se conserva la ubicación de todo lo colocado en él, incluso un macetero sobre un plato. Verifica la envolvente total durante desplazamiento y giro. No permitir atravesar el vidrio, cortar una puerta, bloquear el único acceso, colocar dentro de otra malla o dejar al jugador atrapado. Usar una sombra de contacto y un contorno discreto solo mientras se recoloca. Si no cabe, conservar el último lugar válido. Cancelar restaura mueble y contenido en bloque, con sus identificadores intactos.

## 6. Sol, sombras y reloj de ensayo

La escena inicia a las **08:00** y el día completo del mundo dura **48 minutos reales**. Amanecer a las 06:00 y anochecer a las 21:00. El paso de control y físicas utiliza segundos reales. El reloj de iluminación recibe un valor separado. No modificar la escala temporal global del motor.

El control de ensayo vive solo en la escena de desarrollo y no añade botones ni menús. Puede utilizar estas teclas, indicadas en el README.

| Tecla | Comportamiento |
| --- | --- |
| T | Crear una copia temporal de la hora natural y detener el sol sobre esa copia. Una segunda pulsación descarta la copia y vuelve a la luz natural actual. |
| Flechas izquierda y derecha en ensayo | Restar o sumar 15 minutos solares por pulsación. Mantener para recorrer con suavidad, también al cruzar medianoche. |
| 1, 2, 3, 4 y 5 en ensayo | Comparar las 06:30, 09:00, 13:30, 18:00 y 22:00 desde la misma posición. |
| Y en ensayo | Alternar entre detener el sol y reproducir un ciclo visual completo en 60 s reales. Permitir caminar y mover objetos durante el barrido. |

El reloj natural sigue su marcha en segundo plano. El valor de ensayo se conecta exclusivamente al cielo, dirección, intensidad y color de luces, sombras y reflejos. No se guarda. Salir de ensayo no acumula tiempo extra. Al incorporar la simulación, la luz de cultivo y su integral diaria leerán siempre la hora natural. Ningún atajo del ensayo formará parte de la partida normal.

**Trayectoria propuesta para esta escena.** Con la fachada hacia el poniente, usar +X como este y −Z como norte. Es una curva artística para comparar sombras en un barrio chileno, sin pretensión de efeméride astronómica. Durante el día, para una hora decimal `h`, definir `u = (h − 6) / 15`, `altura = 60° × sen(πu)` y `azimut = π × (0,5 − u)`. Convertir la altura a radianes al usar funciones trigonométricas. Dirección unitaria desde el mundo hasta el sol en ejes X, Y, Z.

```text
s = (cos(altura) × sen(azimut), sen(altura), −cos(altura) × cos(azimut))
```

La luz incide en dirección opuesta a `s`. Fundir la intensidad antes del horizonte, nunca iluminar desde debajo del suelo. Por la mañana las sombras apuntan hacia la calle, al mediodía solar hacia +Z y por la tarde hacia el fondo. Cerca de las 13:30, una referencia vertical de 1 m en suelo horizontal abierto arroja una sombra de unos 0,58 m. Usar ese dato para detectar cambios de escala o un signo invertido.

Los perfiles del techo, paredes, marcos, baldas, mobiliario y objetos deben proyectar sombras. El vidrio transmite luz y los elementos opacos la interrumpen. Al pasar una maceta del sol a la sombra se pierde la luz directa y permanece la iluminación ambiental. Evitar sombras fantasma al mover el mostrador, vibración al caminar, franjas en el suelo y fugas de luz a través del techo opaco del salón. En la noche deben verse la vereda, el mostrador y el techo mediante iluminación ambiental y luminarias del edificio. Estas luminarias no son equipos de cultivo.

## 7. Cómo comprobar y entregar

1. Arrancar desde una instalación limpia en navegador. Caminar desde la vereda al fondo y regresar con un macetero. No deben aparecer menús ni piezas de Q-Express ajenas a la florería.
2. Abrir ambas hojas, cruzar el centro y verificar que la puerta de servicio no empuja al jugador a través de la mampara. Comprobar las dimensiones desde los dos lados del vidrio.
3. Colocar tres macetas en una misma balda, una en otra altura y otra sobre un plato. Arrastrar la repisa, girar, cancelar y repetir confirmando. Contar los mismos IDs y revisar los apoyos locales antes y después.
4. Probar una maceta demasiado alta para una balda, un pie de mueble fuera del piso y una posición que bloquee la única puerta. Los intentos fallidos no pierden objetos.
5. Capturar la misma cámara por la mañana, a las 13:30, por la tarde y de noche. Comparar dirección y largor de sombras, transparencia, exposición interior y lectura desde la calle. Mover una maceta con el sol detenido y comprobar que su sombra la sigue.
6. Mantener 60 s reales el barrido solar. El cielo de ensayo recorre 24 horas mientras el reloj natural solo avanza 30 minutos del mundo. El desplazamiento al caminar durante diez segundos debe ser equivalente con ambos modos. Al salir, comprobar la hora natural sin saltos acumulados.
7. Medir fotogramas y tiempos de cuadro a 1080p con el hardware disponible. Registrar qué se pudo probar, qué falta comprobar físicamente y cualquier limitación gráfica. Mantener la simulación independiente de los FPS.

Entrega los archivos ejecutables, instrucciones de arranque local y controles en `README.md`, procedencia técnica, pruebas y capturas reales del motor. Mantén la documentación existente accesible y el código separado de Q-Express. Deja la entrega en el repositorio privado de Invernadero sin tocar Q-Express ni desplegar a servicios externos. Cierra el tramo después de validar la luz, la escala y la manipulación. La primera semilla corresponde al siguiente prompt.

