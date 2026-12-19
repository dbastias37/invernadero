# Invernadero · Fuera de oficina

**Documento de diseño y desarrollo del videojuego**  
Proyecto de María Paz y Diego · 19 de diciembre de 2026 · Edición de trabajo 0.2  
Simulador de jardinería y comercio en primera persona · 3D en tiempo real · Chile

> El lunes a las nueve, por primera vez en años, nadie te está esperando en una reunión. Hay una gotera en el invernadero, un mesón que todavía no compras y una señora que mira por el vidrio sucio. Cuando por fin logras ver bien su cara, te das cuenta de que lleva un rato tratando de saludarte.

**La promesa.** Poder señalar una planta que alguien lleva en la micro y reconocerla. Es la que salió torcida en la segunda hilera del almácigo, la que recuperó el color cuando moviste la lámpara, la que pusiste en ese macetero porque te acordaste de una clienta.

**La primera prueba que importa.** Sembrar dos lechugas en la misma bandeja, distinguirlas al volver, levantar una con la pala, venderla y encontrar la otra donde quedó. Si esa secuencia ya se disfruta sin desbloqueos, tenemos la base del juego.

### La partida en una mirada

| Inicio | Primera meta | Crecimiento futuro |
| --- | --- | --- |
| 1 florería cerrada, $12.000.000 disponibles, un notebook y una llave de agua | Recibir 6 sobres, cultivar, recuperar la sala y vender una planta que se pueda reconocer | Ampliar el fondo hasta 4 veces, diversificar la vitrina y atender otros barrios |
| 195,84 m² iniciales en dos ambientes | 6 min de cultivo ideal para la lechuga y 15–22 min de partida como objetivo para la primera venta | 288 m² al completar las obras de la primera sede |
| Elegir una línea económica o una de selección | Aprender a diagnosticar por el aspecto y recomendar según la vida de cada cliente | Elegir entre profundizar el oficio en un local o atender otros barrios, uno por vez |

**Primera entrega visual.** El [prompt 01](Invernadero_Prompt_01_Escenario.md) delimita la escena que construiremos primero. Se entra directamente a la florería, se camina entre ambos ambientes y la vereda, se mueven muebles, se apoyan maceteros vacíos e implementos y se estudian las sombras durante el día. El resto del documento describe el juego al que queremos llegar. Las pantallas, la siembra, los clientes y la economía se incorporan después.

**El recorrido central** empieza en el notebook. Del sobre pasamos al almácigo, del almácigo al cajón y del cajón al macetero. En la vitrina se cruzan dos historias, la de quien cuidó esa planta y la de quien se la lleva a casa. Si decidimos dejarla en el huerto, el siguiente gesto puede ser cosechar o separar un hijuelo según la especie.

## Cómo leer este documento

**Invernadero** identifica el proyecto. *Fuera de oficina* es mi propuesta de título. *Segunda Hoja* es el nombre de partida de la florería, editable al recuperar el letrero. Los nombres, los personajes nuevos, las especies concretas, los montos y los ritmos son propuestas de diseño. La visión, el orden de la experiencia, las seis familias comerciales y el mundo 3D vienen de María Paz y Diego.

Las referencias breves enlazan las fuentes reunidas en el capítulo 23. Las cifras rotuladas **juego** son parámetros para probar. No equivalen a calendarios, garantías de germinación, dosis, presupuestos de obra ni recomendaciones de compra. Las pruebas de aceptación describen el trabajo pendiente de producción.

| Para decidir | Ir a |
| --- | --- |
| Qué se siente, qué ocurre y dónde | [01. Dirección](#01-dirección) · [02. Apertura narrativa](#02-apertura-narrativa) · [03. El local](#03-el-local) |
| Qué se hace con las manos y cómo se compra | [04. Interacción](#04-interacción) · [05. Tienda online](#05-tienda-online) |
| Cómo germina, se trasplanta y se vende cada especie | [06. Semillero](#06-semillero) · [07. Seis especies](#07-seis-especies) · [08. Cajones](#08-cajones) · [09. Maceteros](#09-maceteros) |
| Cómo funcionan el tiempo y la vida de las plantas | [10. Relojes](#10-relojes) · [11. Simulación](#11-simulación) · [12. Luz](#12-luz) · [13. Sanidad](#13-sanidad) |
| Cómo revive la florería y cómo gana plata | [14. Restauración](#14-restauración) · [15. Clientes](#15-clientes) · [16. Economía](#16-economía) · [17. Expansión](#17-expansión) |
| Cómo se ve, cómo se oye y cómo se construye | [18. Arte y sonido](#18-arte-y-sonido) · [19. Q-Express](#19-q-express) · [20. Arquitectura](#20-arquitectura) · [21. Producción](#21-producción) · [22. Validación](#22-validación) |
| Qué se investigó y qué falta decidir | [23. Referencias](#23-referencias) · [24. Decisiones](#24-decisiones) |

## 01 Dirección

Una persona deja su trabajo de oficina, compra una antigua florería con sus ahorros y decide aprender a vivir de lo que cultiva. Al comienzo puede hacer bien una sola cosa. Con los años podrá atender varios barrios a la vez. El momento de meter los dedos en la tierra debe seguir siendo igual de bueno en ambos extremos.

### Tres placeres que tienen que convivir

| Duración | Qué hace la persona | Qué recompensa la acción |
| --- | --- | --- |
| Segundos | Deja caer una semilla, gira la muñeca, corta la cinta o saca una papa | El objeto responde exactamente donde lo tocó. Se oye y se ve el cambio. |
| Una sesión | Alterna entre el fondo y la sala de venta | La primera hoja se abrió mientras terminaba la segunda cara del vidrio. |
| Varias semanas de juego | Aprende a leer plantas, conoce el barrio y abre sucursales | Una clienta vuelve con una foto del primer tomate. El libro conserva la historia. |

**Regla de diseño.** Cada simulación debe traducirse en una señal reconocible, un gesto sencillo y una consecuencia que se pueda comprobar. La luz se entiende viendo hacia dónde se estira un brote. El drenaje se entiende mirando el plato. La confianza se entiende cuando alguien vuelve y pide ayuda por tu nombre. Los números quedan disponibles para quien quiera afinar.

**Público.** Dar un lugar central a las jugadoras desde las primeras pruebas. Ofrecer herramientas de expresión, dominio técnico, decisiones económicas, humor cotidiano y relaciones entre mujeres con intereses distintos. Evitar asignar gustos, destreza, ropa o responsabilidades según género. Cualquier persona puede hacerse un personaje, elegir cómo vestir, abrir una tienda sobria o llenar de flores hasta el último rincón.

**Ritmo.** Siempre debe haber una tarea corta, una tarea para concentrarse y la opción de observar. Nunca exigir volver a una hora real, conservar una racha ni comprar tiempo. Poder dejar el negocio cerrado, caminar de madrugada, escuchar la lluvia y acomodar maceteros cuenta como jugar.

### La promesa de haber dejado la oficina

La persona que compró la florería quería decidir en qué ocupar la mañana. Si ahora tiene que vigilar tres relojes y cruzar la ciudad para llegar a un retiro, el trabajo anterior habrá vuelto por otra puerta. Una partida completa debe ser posible en Segunda Hoja. El éxito también puede consistir en que una clienta vuelva a contar cómo va su planta, o en aprender a separar una hija de la primera roseta.

**Una escena para probarlo.** Quedas con la brocha en la mano cuando, a través del vidrio, ves las primeras hojas de una lechuga. Terminas la franja de pintura y vuelves. El brote sigue esperándote. Si decides quedarte junto al mesón a mirar cómo se endereza, tampoco te has atrasado. La decisión que queremos provocar es «¿qué quiero hacer ahora?».

| Momento del episodio *El diseño de Invernadero a examen* | Riesgo que se toma en cuenta | Decisión de diseño |
| --- | --- | --- |
| 04:35–05:45 | Una espera larga y el botón de avance rápido pueden convertir el cuidado en mirar un contador. | Variedades de 6 a 22 min para venta joven, ritmo fijo y brotes observables. La restauración acompaña el cultivo. |
| 05:50–06:45 | Un encargo puede devolverle a la persona el miedo a llegar tarde. | La visita se acuerda para una apertura elegida. Se mantiene la obligación de entregar lo aceptado. |
| 08:25–09:25 | Acelerar por separado las plantas rompe la experiencia de atender y observar al mismo tiempo. | Todos los sistemas comparten el ritmo de partida. Solo la herramienta de ensayo visual mueve el sol. |
| 11:25–11:55 y 13:05–13:35 | Operar sedes simultáneas puede volver a exigir un trabajo de oficina. | Se conserva la expansión opcional. El progreso en una tienda también abre nuevas técnicas y oportunidades. |

Estos minutos orientan la escucha. Los valores de balance y las soluciones de esta edición son propuestas propias para probar. Se mantienen el capital, los seis sobres, las dos líneas de semilla, los encargos, la restauración, el cuidado durante ausencias y las cuatro ampliaciones.

### Lo que conviene aprender de otros juegos

| Referencia | Pregunta para nuestro diseño | Prueba propia |
| --- | --- | --- |
| *Garden Life* [G1](https://store.steampowered.com/app/1915380/Garden_Life_A_Cozy_Simulator/) | ¿Qué hace que dos ejemplares de una especie se sientan propios? | Reconocer el brote torcido al mudarlo de recipiente. |
| *Botany Manor* [G2](https://store.steampowered.com/app/1425350) | ¿Puede una pista del entorno enseñar una condición de cultivo? | Deducir la sombra de un estante antes de abrir estadísticas. |
| *PowerWash Simulator* [G3](https://store.steampowered.com/app/1290000/PowerWash_Simulator/) | ¿Cuándo termina de sentirse bien limpiar una superficie? | Comparar el cierre al 96, 98 y 99 % sin perseguir puntos. |
| *Strange Horticulture* [G4](https://store.steampowered.com/app/1574580/Strange_Horticultural/) | ¿Cómo vuelve útil un libro al escuchar a una persona? | Encontrar una recomendación por ventana, espacio y tiempo para regar. |
| Q-Express | ¿Cuánto puede comunicar el mundo a través de las manos y los vecinos? | Reconocer el peso de una regadera llena y la indecisión de una clienta desde atrás del mesón. |

El rasgo propio será la memoria de cada ejemplar. Una planta cambia con los cuidados, conserva su silueta al salir en brazos de alguien y puede reaparecer meses después en una foto enviada al negocio.

## 02 Apertura narrativa

### El último pendiente

La primera imagen es un notebook sobre un escritorio angosto, con un aro de café en la madera. El correo abierto muestra la respuesta automática que acabas de dejar en la antigua pega.

> Estaré fuera de la oficina a partir del lunes.  
> Para temas urgentes, por favor contactar a la persona que contratemos para reemplazarme.  
> Para todo lo demás, también.

Al cerrar la ventana, el mismo reflejo de la pantalla deja ver el techo de vidrio. Se recupera el control inmediatamente. El ruido que parecía una impresora es una canaleta que gotea sobre un balde. Se puede cambiar la línea del correo antes de cerrar. La hermana recordará cuál elegiste.

### Primera sesión, a tu ritmo

Minutos de referencia desde **Nueva partida** para la ruta de lechuga. Ninguna fila tiene plazo de fracaso. El prólogo conserva la llamada, el mesón comprado y la apertura manual del paquete. Para llegar antes a la siembra, el notebook sugiere los tres productos de inicio juntos, se puede escuchar a Cata mientras se elige y la entrega local del tutorial ocurre al confirmar la ubicación. Cada artículo sigue siendo intercambiable.

| Minutos | Situación y acción | Condición de avance | Si la persona se distrae |
| --- | --- | --- | --- |
| 0–1 | Leer el correo y levantar la vista hacia el vidrio. Abrir el catálogo en el mismo notebook. | El jugador toma el control. | Puede salir a conocer la tienda. |
| 1–2 | Elegir mesón, bandeja y medio. Al agregar el segundo artículo llama Cata. | Confirmar y ubicar el mesón. | Se conserva audio y transcripción. |
| 2–3 | Llega el mensaje. Abrir la caja, sacar papel y mirar la nota. | Un mesón libre y llamada resuelta. | La escena se puede retomar o saltar sin duplicar nada. |
| 3–5 | Elegir sobre, humedecer, sembrar y marcar la primera celda. | Una siembra válida y regada. | Los otros cinco sobres quedan disponibles. |
| 5–8 | Pedir repisa y kit, organizar las herramientas, observar la emergencia y trazar el cajón. | Con la lechuga se ven cambios al primer minuto de cultivo. | El cepellón espera si la obra tarda más. |
| 8–11 | Terminar, llenar y humedecer el sector. Llevar la primera plántula al cajón. | Comienza el establecimiento al depositar el cepellón. | La construcción guarda cada paso. |
| 11–15 | Alternar entre barrer, despejar, limpiar el vidrio y enmacetar. | Tras el arraigo se puede etiquetar. | Los gestos se retoman con su progreso. |
| 15–22 | Terminar las paredes y las caras de vidrio pendientes, habilitar caja y repisa, decidir si abrir y atender la primera venta. | Salón habilitado, planta expuesta y cobro único. | La puerta espera a que la persona elija abrir. Cata escribe después del pago. |

**Ejemplo de sesión.** Si siembras al minuto 4 y el cajón está listo al 9, la lechuga espera desde el 6:30. Trasplantas al 9, enmacetas al 11:30 y la puedes etiquetar al 12:30. Si terminas el salón al 18, esa planta puede recibir a la primera clienta. La primera venta depende de abrir y de que alguien decida comprar. Las cifras son metas de prueba, sin garantía de venta automática.

Quien elija lavanda al principio puede sembrar una lechuga en la celda de al lado o dedicar más rato al frente. Si la persona busca trabajo para llenar un hueco, revisar primero el tiempo muerto del proveedor o de la herramienta. Nunca añadir otro trámite solo para ocuparla.

### La hermana

**Cata**, nombre de trabajo, es práctica, mala para envolver regalos y buena para acordarse de detalles. Tiene su vida, manda audios mientras hace otras cosas y deja de explicar en cuanto ve que aprendiste. No habita un botón de tutorial.

> **Cata** — ¿Cuántas patas tiene el mesón que estás mirando?  
> **Tú** — Cuatro.  
> **Cata** — Perfecto. En la foto del aviso del local, el que estaba ahí tenía tres.  
> **Cata** — Te mandé una caja con el vecino que reparte por allá. No compres semillas todavía. Y ábrela por arriba, por favor.  
> **Tú** — ¿Qué pasa si la abro por abajo?  
> **Cata** — Vas a tener que aprender al tiro a barrer.

El pedido del negocio viene de una bodega del barrio. El mesón plegable llega primero porque corresponde a la ruta de entrega inmediata. La caja de Cata ya iba en camino. Así se explica que los artículos especiales del catálogo, con despacho más lento, estén disponibles esa misma mañana.

### Escena interactiva del paquete

1. El celular vibra dos pulsos. Aparece «Entregado en recepción». Debajo aparece la foto de la caja tomada en la puerta. La tienda todavía no tiene recepción.
2. Al aceptar y terminar el gesto que esté en curso, fundido a negro de 0,4 s. Se reserva la superficie y se orienta la cámara hacia la caja en el mesón que realmente instalaste.
3. La mano izquierda sujeta el cartón. La otra guía el cortador de seguridad que trae el embalaje por la franja de cinta. Al acercarse al final se oye cómo se libera la tensión.
4. Apartar dos solapas exteriores y dos interiores con arrastres breves. Las bisagras frenan, el cartón rebota un poco y una solapa vuelve a caer. La segunda vez queda doblada.
5. Aparece una regadera de 4 L con roseta desmontable, una pala corta, seis sobres, la guía *La primera hoja* y el libro *Lo que creció aquí*. La regadera viene llena de papel. Sacar el papel descubre la nota.
6. «Guardé el sobre más chico dentro del más grande. Me pareció un sistema excelente hasta que tuve que escribirte esto». La nota se conserva en la contratapa. El sobre de suculentas se destaca al girar el de flores.
7. Al cerrar la vista, cada cosa queda sobre el mesón o en la caja abierta. Si falta espacio, la caja funciona como contenedor temporal. Nunca se arrojan objetos al suelo por falta de ranuras.

**Después de la primera venta.** Cata pide una foto de la planta. Al responder «Ya se la llevaron» aparecen los tres puntos de escritura. Llega «Ah». Pausa. «Entonces manda una del espacio que dejó». Esa imagen del hueco en la repisa inaugura el álbum del negocio.

### Continuidad de la historia

| Hito | Lo que aparece | Decisión que se conserva |
| --- | --- | --- |
| Al despejar el primer estante | Un macetero descascarado con el precio escrito a mano | Restaurarlo, usarlo como recuerdo o devolverlo a su antigua dueña |
| Al encontrar el primer problema de salud | Una nota antigua sobre el rincón donde se estanca el agua | Cambiar la distribución o adaptar ese rincón |
| Al completar las seis fichas iniciales | Cata aparece con una foto del primer patio que compartieron | Elegir qué recuerda el personaje de ese lugar y qué quiere reproducir en la tienda |
| Al abrir otra sucursal | Una vecina ofrece cuidar la primera y pregunta qué hacer con el macetero antiguo | El objeto acompaña a la nueva tienda o permanece en su estante |
| Al terminar el arco de la primera tienda | Un correo de la antigua oficina pregunta si cotizas plantas para su recepción | Aceptar el encargo, proponer una visita o seguir con el barrio. El juego continúa. |

---

## 03 El local

![Planta a escala de la florería y el invernadero, con acceso por la izquierda y cuatro expansiones hacia la derecha](Invernadero_Plano.png)

*Lámina 01. Para verla dentro de un lector de Markdown local, guardar la imagen junto al documento. La tabla de coordenadas permite reconstruir el nivel aunque el lector no muestre imágenes.*

### Qué se conserva del plano de María Paz y Diego

Dos recintos rectangulares alineados, un piso, calle a la izquierda, acceso de dos hojas centrado entre vitrinas, madera en el salón, suelo lavable atrás, división con dos grandes paños transparentes y una puerta próxima al extremo inferior. Se ven cinco módulos de ventana en cada costado largo del invernadero y cuatro en el testero derecho. **El fondo está a la derecha del dibujo.** No añadir un pasillo, patio intermedio, salida posterior ni puerta central que acorte el recorrido.

En el croquis original figuran 244,3 y 350,5 m², unos 595 m² en total. Mantengo la relación entre áreas, aproximadamente 7 a 10, y reduzco las distancias a cerca del 57 % de las dibujadas. Así cabe una operación atendida por una persona, incluso con seis plantas. La superficie de juego queda cerca de un tercio de la original. Es una hipótesis para probar en primera persona.

| Espacio | Medidas interiores | Superficie | Función |
| --- | ---: | ---: | --- |
| Sala de venta | 8,40 × 9,60 m | 80,64 m² | Dos islas bajas, repisas, caja y área de atención |
| Invernadero inicial | 12,00 × 9,60 m | 115,20 m² | Cinco módulos longitudinales de 2,40 m |
| Conjunto inicial | 20,40 × 9,60 m | **195,84 m²** | De la vereda al vidrio del fondo |
| Cada extensión | 2,40 × 9,60 m | 23,04 m² | Seis pasos de cuadrícula y un pórtico adicional |
| Conjunto con las cuatro obras | 30,00 × 9,60 m | **288,00 m²** | Invernadero de 207,36 m² y la misma tienda |

### Coordenadas para la primera escena 3D

Metros interiores. Origen en la esquina superior izquierda de la tienda mirando la lámina. X crece hacia el fondo, Z hacia abajo en el plano e Y hacia arriba en el mundo. Cada posición indica la esquina de menor X y Z. Las paredes se modelan hacia fuera de las cotas útiles. Las hojas de puerta tienen barrido y tope.

| Pieza | X, Z en metros | Tamaño X × Z o vano | Condición |
| --- | --- | --- | --- |
| Doble acceso | 0,00 · 3,90 | 1,80 m de luz total | Centro en Z 4,80. Abre hacia el salón. |
| Dos vitrinas | X 0,00 | Z 0,42–3,46 y 6,14–9,18 | Dos caras limpiables por paño. Vereda transitable. |
| Mampara | X 8,40 | Vidrio en Z 0,60–3,95 y 4,45–7,60 | Desde la caja se ve el primer cultivo. |
| Paso al fondo | 8,40 · 7,95 | 1,30 m hasta Z 9,25 | Una hoja abre hacia el fondo. Reservar su arco. |
| Repisa recuperable | 0,94 · 0,36 | 6,50 × 0,50 | Se sanea por módulos. |
| Muebles bajos de vitrina | 0,54 · 1,24 y 0,54 · 6,30 | 0,54 × 2,05 cada uno | Deslizables para limpiar. |
| Islas de venta | 2,65 · 2,14 y 2,65 · 6,33 | 2,12 × 1,06 cada una | Una recuperable, segunda opcional. |
| Mostrador con caja | 6,28 · 3,46 | 0,78 × 2,78 | Cliente al oeste del mueble, personal junto a mampara. |
| Escritorio inicial | 9,00 · 1,20 | 0,80 × 1,80 | Notebook orientado a quien mira hacia la tienda. |
| Mesón sugerido | 9,00 · 5,50 | 0,60 × 1,20 | Alto 0,85 m. Cabe una bandeja y la caja. |
| Repisa nueva | 10,80 · 0,35 | 2,00 × 0,60 | Almacenaje del paquete y recambios. |
| Llave y pileta | 11,20 · 6,80 | 1,00 × 0,70 | Se accede sin cruzar el barrido. |
| Cajón del tutorial | 11,20 · 3,20 | 1,20 × 0,80 | Tres pares, una planta por celda. |
| Cuatro cajones opcionales | X 14,00 o 17,20 · Z 1,20 o 4,40 | 1,60 × 1,60 cada uno | Ejemplo de ocupación futura. 64 celdas más las 6 iniciales. |
| Mesa de observación | 18,40 · 7,20 | 1,20 × 0,80 | Aislamiento en contenedor independiente. |
| Fondo móvil | X 20,40 + 2,40 × ampliaciones | Cuatro vidrios de 2,40 m | Mover el testero completo una sola vez por compra. |

**Circulación.** Reservar el eje de entrada a caja, la banda inferior Z 8,00–9,60 al fondo y una ruta de servicio a la cara de atención. Mantener 1,20 m libres en los pasos principales al distribuir muebles. La animación de la puerta tiene prioridad sobre la ruta y ningún paquete aparece en su barrido. Los visitantes pueden mirar al invernadero a través de los vidrios. Solo el personal cruza.

**Prueba de escala.** Con una velocidad base de 2,2 m/s y el macetero a 1,7 m/s, medir agua–mesón, mesón–cajón y cajón–isla, incluyendo giros. Objetivos de 2–4 s, 2–5 s y 7–12 s respectivamente. Si la última ruta frustra, probar una repisa de entrega junto a la puerta. No borrar la esquina que organiza el plano. Usar las medidas reales del controlador y los anclajes del avatar al bloquear la escena.

**Comprobación geométrica de la lámina.** Se revisaron las 16 piezas de mobiliario y equipo, incluyendo las opcionales. En la planta inicial no se solapan ni invaden el barrido de las puertas. Con las hojas abiertas se comprobaron siete recorridos sobre una malla auxiliar de 5 cm, con radios de paso de 32, 40 y 48 cm. El desplazamiento de prueba se hizo en cuatro direcciones, de punto de uso a punto de uso. Estas son distancias de recorrido en planta, sin incluir la animación de tomar y dejar.

| Trayecto medido | Distancia para un radio de 40 cm |
| --- | ---: |
| Llave a mesón | 1,30 m |
| Mesón a primer cajón | 2,30 m |
| Primer cajón a isla inferior por la puerta de servicio | 10,70 m |
| Entrada al lado público de la caja | 4,50 m |
| Primer cajón a la cara de atención de caja | 10,50 m |
| Primer cajón a mesa de aislamiento | 9,50 m |
| Entrada a repisa recuperada | 5,20 m |

El paquete de trabajo incluye la lámina vectorial y las coordenadas en centímetros enteros en `Invernadero_Nivel.json`. Los objetos con estado `sugerido` u `opcional` representan posiciones posibles después de comprar. El prototipo solo debe generar como existentes los iniciales y recuperables. La verificación geométrica no sustituye las pruebas con colisiones, personajes ni cámara de juego.

**Volumen.** Salón a 3,10 m. Invernadero con aleros a 3,00 m y cumbrera longitudinal a 4,80 m sobre Z 4,80. Dos faldones de vidrio se leen desde dentro. La estructura proyecta sombras suaves. Las uniones tienen función constructiva y quedan alineadas entre pared y techo. El piso muestra pendientes y desagües mediante material y geometría de detalle, sin escalones que traben los pies.

**Un efecto que depende de este plano.** Al limpiar la última cara de la vitrina, mirar desde la calle. A través de la tienda y la mampara debe verse el primer brote iluminado en el fondo. El jugador acaba de descubrir por qué valía la pena lavar un vidrio. Probar esa línea visual también con las repisas llenas.

## 04 Interacción

### Las manos enseñan el oficio

Al mirar algo aparece su nombre y el verbo que corresponde a lo que llevas. El primer contacto acerca la mano, el segundo compromete el cambio de estado. Las tareas delicadas admiten modo asistido de una pulsación. Soltar antes del contacto cancela sin gastar. Una vez vertida, la tierra permanece donde cayó.

| Entrada inicial | Acción | Comportamiento |
| --- | --- | --- |
| WASD y mouse | Caminar y mirar | Paso lento al cargar con ambas manos. Sin balanceo obligatorio. |
| E | Tomar, apoyar, abrir o confirmar | Resaltar el punto de apoyo y conservar la orientación. |
| Clic izquierdo o gatillo | Ejecutar el gesto de la herramienta | Mantener para flujo continuo, pulsar para una medida. |
| Clic derecho | Acercar la vista | Inmovilizar los pies en inspección. El fondo sigue vivo. |
| Rueda | Ajustar distancia o rotar el objeto en inspección | Con modificador, girar alrededor de la planta para ver el envés. |
| B y rueda de bolsillo | Cambiar de mano y elegir herramienta | Un sobre cabe en bolsillo, un macetero grande ocupa ambas manos. |
| T, H y Esc | Cuaderno, ayudas y salida | Esc vuelve un nivel. La pausa completa congela la sesión activa. |

La prioridad de la mira es **instrumento en uso → recipiente de destino → planta → mueble**. El foco se mantiene al cruzar una hoja pequeña. La mano de apoyo se adapta al diámetro, el pulgar se opone al resto de los dedos y el antebrazo deja libre el centro de la vista. El objeto y los dedos comparten el mismo anclaje desde el instante en que se cierra el agarre.

| Gesto | Qué controla la persona | Respuesta física y sonora | Cuándo se registra |
| --- | --- | --- | --- |
| Abrir un saco | Tirar del hilo y plegar el borde | Crujido, nube mínima de polvo y boca que conserva la forma | Al soltarse la costura |
| Llenar | Inclinar el saco o volcar una pala | Un montículo cae bajo el pico, se aplana al pasar la palma | Por volumen depositado y aceptado |
| Sembrar | Pellizcar, apuntar y soltar | La semilla rueda hasta la hendidura. Si es diminuta, se ve al ampliar | Cuando toca el medio adecuado |
| Sacar un cepellón | Rodear con la pala, hacer palanca y sostener la base | Cede la tierra, se asoman raíces claras y caen dos o tres migas | Al liberarse del origen pasa a la mano |
| Enmacetar | Centrar, completar laterales y asentar | La planta deja de oscilar y queda un borde para el agua | Al apoyar el cepellón y después al completar el relleno |
| Regar | Inclinar y barrer con la roseta | Peso, nivel, chorro, cambio de tono del suelo y sonido de goteo | Cada fracción del chorro se asigna una sola vez |
| Sacar una papa | Aflojar por el costado, separar tierra y levantarla con los dedos | Primero resistencia, luego aparece el color de la piel y cae tierra seca | Cada tubérculo tiene identidad y ubicación |

**Repetición.** La primera vez se aprende completo. Después se puede mantener para recorrer una fila, rellenar hasta la marca o repetir una mezcla conocida. La asistencia consume los mismos materiales, respeta cultivos incompatibles y deja detenerse en cualquier celda. La recompensa de dominar una tarea es hacerla más cómoda.

## 05 Tienda online

### Rama y Clavo

Existe únicamente dentro del notebook. Su marca es una ramita doblada como una escuadra de carpintero, con un clavo a modo de nervadura. La interfaz toma la composición de estudio del selector de personaje de Q-Express y la traslada al catálogo. El escritorio conserva ventanas de **Comprar**, **Bodega**, **Mi florería**, **Pedidos** y **Cuaderno**. Se puede consultar existencias mientras se arma el carrito.

| Pestaña | Secciones | Ayuda para decidir |
| --- | --- | --- |
| Construcción | Planos guardados, kits, tablones, herrajes, mallas, martillo, pala, techo y ampliaciones | Materiales incluidos, faltantes reales, capacidad, huella y acceso |
| Cultivo | Semillas, tubérculos de siembra, bandejas, discos, sustratos, abonos, sanidad, agua y luminarias | Especie, fase, compatibilidad, consumo, costo por planta y tiempo |
| Maceteros | Vivero, lisos, plato, fibra, cerámica, cuencos y grandes formatos | Diámetro interior, litros útiles, drenaje, peso y estilo |
| Local y decoración | Limpieza, pinturas, diseños, láminas, cuadros, estatuillas, patrocinios, mesones, repisas y caja | Tamaño, cobertura, vista en la pared elegida y espacio libre |
| Entregas | En ruta, recibido, historial, devoluciones y repetir pedido | Cantidad pedida, precio pagado, destino y tiempo restante |

**Pantalla de producto.** Una banda superior ofrece búsqueda, pestañas, saldo y carrito. A la izquierda aparece una foto de uso. En el centro, la malla real del artículo vacío sobre fondo de estudio, con giro libre, zoom, vista inferior y medida de referencia. A la derecha se ven las variantes, existencias y datos. Abajo permanecen cantidad, subtotal, plazo y **Comprar**. En pantallas estrechas, foto y modelo comparten la primera fila. La ficha se desplaza sin tapar el botón.

Para cada macetero preparar una foto de catálogo con una planta compatible y el modelo vacío en el mismo acabado. La foto puede ser una captura de estudio de la propia escena 3D. La pieza central permite comprobar el orificio y el plato. Un botón adicional, «Probar mi planta», coloca una copia visual del ejemplar elegido sin modificar su ubicación. Cambiar de color o tamaño actualiza las tres vistas y el precio en conjunto.

### Ficha de ejemplo en el notebook

> **Tomate cherry compacto** · Comestibles / Frutos  
> *Solanum lycopersicum* · 12 semillas por sobre · Línea de temporada  
> **$2.490** por sobre · 2 sobres · **$4.980** en total  
> **En el juego** · 6 min para pasar al cajón. 15 min para vender un plantín asentado. 24 min para recoger los primeros tomates si el ejemplar permanece en producción en condiciones de referencia.  
> **Dónde va** · Mucha luz al crecer. Riego parejo, sustrato drenante y espacio para raíces. Un macetero pequeño sirve para vender el plantín. Si quieres producir en él, elige uno grande.  
> **Qué observar** · Cuando aparezca el primer racimo, revisa el soporte y el aporte de potasio. Antes de abonar, comprueba el agua.  
> **En bodega** · 1 sobre abierto, 3 semillas. Llega en 3 min de cultivo.  
> **−   2   +**  ·  **Agregar al carrito**  ·  **Comprar**

**Entrega.** Un pedido de bodega tarda 1–3 min de cultivo. Una obra, 6–12. La empresa agrupa artículos en paquetes identificados. Los entrega en el umbral de servicio por el recorrido habilitado del salón, incluso antes de inaugurar. Si está ocupado usa una cola de retiro en el notebook. El proveedor no tiene tienda visitable. En la apertura guiada el mesón llega al confirmar su posición y el primer kit de cajón se retira en el umbral al terminar de trazarlo y pagarlo. El despacho inicial del mesón está incluido. Al aprender el oficio rigen los plazos del catálogo.

**Protecciones.** Mostrar «ya tienes martillo» antes de confirmar, cotizar el total de varias unidades, no reservar dinero por mirar una ficha y distinguir **en camino**, **guardado**, **instalado** y **disponible**. Una desconexión entre pago y recepción reanuda el pedido. La misma caja nunca se acredita dos veces.

---

## 06 Semillero

El primer mesón es negro mate, con cubierta delgada, patas cuadradas, dos travesaños y placas de apoyo. Una bandeja de 3 × 4 celdas negras extraíbles ocupa menos de media cubierta. El saco es translúcido en una cara y deja ver fibra y partículas claras. La guía invita a usar seis celdas, dejando seis para repetir o comparar. Cada inserto puede regarse por separado.

### La primera hoja, guía de bolsillo

1. **Prepara el medio.** Si elegiste mezcla fina de almácigo, abre el saco, humedece y carga cada celda hasta su marca. Si compraste discos tipo Jiffy, ponlos en la bandeja, añade agua y mira cómo se hinchan. Los discos ya contienen medio de crecimiento.
2. **Decide qué sembrar.** Gira el sobre para leer luz, humedad, tamaño adulto y forma de siembra. La primera sugerencia es lechuga por su rapidez. Puedes empezar por otra especie.
3. **Haz espacio.** La yema deja una depresión ajustada a la especie. Para una semilla superficial el gesto cambia a tocar y afirmar. La guía no ordena enterrar todas las semillas igual.
4. **Suelta y marca.** Una semilla por celda de aprendizaje. Cubrir si corresponde, poner etiqueta, dar niebla fina si hace falta y dejar escurrir. Una semilla adherida a un dedo se recupera al tocar la celda.
5. **Mira de nuevo.** Primero cambia la superficie. Al asomar la curva del tallo ya se puede acercar la cámara. El cuaderno explica la diferencia entre los cotiledones y las primeras hojas verdaderas. [B1](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/starting-seeds-indoors) [B2](https://extension.psu.edu/seed-and-seedling-biology)
6. **Espera a que se sostenga.** La primera hoja visible todavía no basta. Levantar suavemente el inserto permite ver si las raíces sujetan el sustrato. La señal «El pan de tierra sale entero» habilita el traslado.

La bandeja propone un ejercicio por sobre. Lechuga enseña humedad, tomate enseña luz, papa enseña el destino subterráneo, tagete enseña floración, lavanda enseña drenaje y echeveria enseña paciencia. Cada ejercicio se completa una vez y puede repasarse. **No hay que cosechar las seis especies para inaugurar.**

### Lo que creció aquí, libro de especies

Una pestaña por categoría, tres separadores por pestaña. La primera doble página muestra los seis sobres de Cata. Una especie desconocida aparece en el índice cuando llega su primer paquete, sin ocultar al comprador los requisitos de cuidado antes de pagar.

| Acción | Página que se llena |
| --- | --- |
| Adquirir o descubrir | Nombre común y científico, procedencia de la información, uso y tipo de propagación |
| Sembrar y observar | Foto fechada de la semilla y del primer brote del jugador |
| Trasplantar | Dibujo técnico del gesto como secuencia de capturas 3D, mezcla usada, raíces y espacio requerido |
| Superar un problema | Fotos comparables, causa confirmada y tratamiento que funcionó |
| Florecer, cosechar o propagar | Órgano que se vende, siguiente ciclo y variantes conocidas |
| Vender | Macetero, valor, comprador si acepta ser recordado y una nota futura |

En cada ficha se separan **En la naturaleza** y **En este juego**. La primera tiene fuentes, variaciones por cultivar y cuidados generales. La segunda tiene minutos, estado de la partida y precio. Una lupa muestra raíces mediante un corte didáctico del cepellón en 3D. En la vista normal la tierra es opaca. El libro admite búsqueda por síntoma, luz, destino y espacio, además del nombre.

## 07 Seis especies

Las categorías son de uso comercial. Una suculenta también puede dar flores y una lavanda puede tener usos diferentes. El índice principal indica dónde la busca la clientela, y las etiquetas secundarias permiten encontrarla en otros contextos.

### Los seis sobres de Cata

| Grupo / subgrupo | Especie propuesta | En qué fijarse de verdad | Decisión que enseña el juego |
| --- | --- | --- | --- |
| Comestibles / Tubérculos | **Papa** · *Solanum tuberosum* | El tubérculo se forma en el extremo de estolones subterráneos. Hay semilla botánica y también tubérculos de siembra. [B3](https://cipotato.org/potato/how-potato-grows/) [B4](https://potatobreeding.cals.wisc.edu/wp-content/uploads/sites/1430/2025/04/Potato-Breeding-Report-2024.pdf#page=4) [B5](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-potatoes) | Cuándo vender una planta joven y cuándo dejarle espacio para aporcar y cosechar |
| Comestibles / Hortalizas | **Lechuga de hoja** · *Lactuca sativa* | El calor puede adelantar la subida a flor. Sus hojas muestran pronto la pérdida de turgencia. [B6](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-lettuce-endive-and-radicchio) | Cortar hojas exteriores o vender la roseta viva |
| Comestibles / Frutos | **Tomate cherry compacto** · *Solanum lycopersicum* | Necesita mucha luz y humedad bastante regular. El porte y la necesidad de soporte dependen de la variedad. [B7](https://es.extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-tomatoes) [B13](https://extension.umd.edu/sites/extension.umd.edu/files/2021-04/Gardening%20101.pdf#page=14) | Cobrar pronto por un plantín o reservar espacio hasta el primer racimo |
| Ornamentales / Arbustos y arbolitos | **Lavanda** · *Lavandula angustifolia* | Subarbusto de sol, suelo drenante y baja demanda de abono. La descendencia de semilla puede variar. [B8](https://www.rhs.org.uk/plants/lavender/growing-guide/) | Esperar a que ramifique, evitar raíces empapadas y elegir presentación |
| Ornamentales / Flores | **Tagete francés** · *Tagetes patula* | Anual de sol, hojas divididas y cabezuelas coloreadas. Retirar flores pasadas ayuda a mantener la exhibición. [B9](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/marigolds) | Exponer en botón para que la flor se abra en casa o esperar el color |
| Ornamentales / Suculentas | **Echeveria** · *Echeveria elegans* | Roseta de hojas carnosas, mucha claridad y drenaje. Una planta establecida puede formar hijuelos. [B10](https://www.rhs.org.uk/plants/6226/echeveria-elegans/details) [B11](https://terropia.com/docs/flowers/echeveria) | Distinguir la humedad de germinación del secado que se permite de adulta |

**Por qué el primer sobre de papa es especial.** Cata consiguió semilla botánica verdadera, identificada como TPS. Así se puede sembrar en alvéolos y trasplantar plántulas. El libro explica que lo habitual en una huerta es partir de tubérculos de siembra con yemas. Al desbloquearlos se plantan directamente en el cajón y se omite la fase de almácigo. Una papa de siembra con yemas necesita más espacio que el alvéolo del tutorial.

**Por qué hay dos destinos.** Para vender vivo, se levanta un cepellón joven antes de que las raíces estén entrelazadas. Para cosechar, se deja el ejemplar en un sector o recipiente de producción suficiente. Una planta a la que se le extrajeron todos los tubérculos queda registrada como cosechada.

### Del sobre a la vitrina sin acelerar el reloj

**Tiempos de partida.** El minuto real de sesión equivale a un minuto de cultivo de referencia. Se cuenta desde la siembra, con vigor 1, ambiente adecuado y traslados en cuanto estén disponibles. A, B y C pertenecen al almácigo, D al cajón y E al macetero. Los dos totales son acumulados. Las cinco etapas expresan su propia duración en minutos y segundos.

| Especie | A · raíz | B · emergencia | C · cepellón | Lista para cajón | D · establecimiento | E · arraigo | Apta para venta viva | Precio base |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Lechuga | 0:30 | 0:30 | 1:30 | 2:30 | 2:30 | 1:00 | **6 min** | $2.190 |
| Tagete | 0:45 | 1:00 | 1:45 | 3:30 | 4:00 | 1:30 | **9 min** | $3.490 |
| Papa TPS | 1:00 | 1:30 | 2:30 | 5:00 | 5:00 | 2:00 | **12 min** | $4.990 |
| Tomate | 1:30 | 1:30 | 3:00 | 6:00 | 6:30 | 2:30 | **15 min** | $5.990 |
| Echeveria | 2:00 | 2:30 | 3:00 | 7:30 | 7:30 | 3:00 | **18 min** | $6.990 |
| Lavanda | 2:30 | 3:00 | 3:30 | 9:00 | 9:30 | 3:30 | **22 min** | $7.990 |

La primera lechuga guiada deja una fisura al medio minuto y muestra la curva del tallo hacia el primer minuto. Al llegar al límite manual la planta conserva su estado. Llevarla al cajón o al macetero sigue siendo una acción de la persona. Una demora atendiendo clientes no concede minutos de cultivo en el recipiente que todavía falta.

**Duraciones breves con diferencias que importan.** La primera cosecha de cada especie y los ejemplares de práctica usan vigor de referencia en la prueba de tiempos. En cultivo libre se conservan vigor, luz, humedad, salud y genética. Con condiciones adecuadas y el vigor ordinario más bajo de 0,88, el plantín de 22 minutos tarda 25. Una condición deficiente puede alargar el proceso. La ficha explica qué observar y cómo recuperarlo. Nunca se reemplaza una acción de cuidado por una espera de pago.

| Ruta desde el final de D | Hitos acumulados desde siembra en condiciones de referencia |
| --- | --- |
| Lechuga | 9 min para las primeras hojas de corte |
| Tagete | 12 min para botón y 15 para flor abierta |
| Papa TPS | 14 min para tuberización, 19 para engorde y 24 para cosecha |
| Tomate | 16 min para flor, 20 para fruto verde y 24 para fruto maduro |
| Echeveria | 23 min para roseta formada y 30 para un primer hijuelo posible |
| Lavanda | 25 min para ramificación y 30 para espiga |

Son rutas alternativas. Para seguir en el cultivo se acumula la diferencia entre el fin de D y el próximo hito. Si se cambia el recipiente después, se conserva el desarrollo previo y se añade el arraigo que corresponda. La espera opcional hasta el último hito se reparte en cambios visibles. Nunca se exige madurez plena para inaugurar o vender un plantín apto.

**Ejemplo de siembra mixta.** Sembrar una lechuga y una lavanda juntas. A los seis minutos la lechuga ya podría salir en su macetero y la lavanda todavía forma el cepellón. Al minuto nueve se puede trasladar la lavanda. Si se desea, cabe una segunda tanda rápida mientras se establece. El ingreso temprano paga insumos pequeños y la variedad lenta ofrece una venta de mayor valor por unidad.

### Cómo se ve el paso del tiempo

- **Bajo tierra.** El tegumento absorbe agua, la radícula sale y la raíz primaria se ramifica. Se aprecia al revisar una muestra en el libro. En el mundo se ve el sustrato húmedo y luego una fisura.
- **Al emerger.** Un arco de tallo separa dos terrones, a veces con la cubierta de la semilla adherida. Se endereza, se abren los cotiledones y aparece la primera hoja de silueta propia. El momento de caída de la cubierta se guarda.
- **Al establecerse.** Brotan hojas desde nodos definidos por especie. La lechuga abraza el centro, el tomate alterna hojas compuestas, el tagete ramifica, la lavanda forma pares estrechos, la echeveria suma hojas en espiral y la papa desarrolla estolones bajo la superficie.
- **Al madurar.** Los pétalos se separan desde el botón, los frutos aumentan de volumen y cambian de color de forma paulatina. Las hojas viejas conservan daños aunque el brote nuevo esté sano. Al extraer una papa se descubre un conjunto de tubérculos de tamaños distintos.

Entre dos momentos la planta debe poder fotografiarse en cualquier segundo. Usar curvas de crecimiento por órgano, con desfases y una semilla visual persistente. Para una hoja, `u = limitar((edad − nacimiento) / duración, 0, 1)` y `apertura = u² × (3 − 2u)`. Longitud, torsión y color utilizan curvas separadas. Una hoja nueva nace plegada y detrás del brote anterior. No se cambia una maqueta pequeña por otra grande en un solo cuadro.

### Qué conviene vender

| Objetivo | Presentación y proceso | Qué gana el jugador | Qué sacrifica |
| --- | --- | --- | --- |
| Empezar con poca inversión | Lechuga en maceta de vivero, etiqueta «Para trasplantar» | Rotación rápida, primer comprador fácil | Margen pequeño por unidad |
| Dar color al frente | Tagete en botón en un macetero liso, por color o en trío | Atrae miradas desde afuera | Mantener el punto de floración |
| Llegar a balcones | Tomate joven con tutor en macetero de traslado o ejemplar en 20 L para fructificar | Mayor precio y ventas de accesorios | Más peso, luz y espacio si se espera |
| Usar el huerto | Papa en cajón profundo, aporca y venta por lote de cosecha | Gesto especial de extracción y encargos | Final de ciclo al levantar la mata |
| Vender un regalo | Lavanda compacta en recipiente drenante con funda de fibra desmontable | Personalización y retorno por presentación | La funda no puede retener agua |
| Aprovechar espacio de repisa | Echeveria joven en formato pequeño o rosetas compatibles en cuenco | Mucha variedad visual y propagación futura | Crecimiento lento y riesgo si se riega como lechuga |

**Venta de alimentos.** La primera apertura exige una planta viva en macetero. Tras la primera venta, un módulo lavable y una balanza desbloquean hojas, tomates y papas por lotes. Separar alimentos de plantas tratadas o en cuarentena. Para los alimentos se conserva el lote de origen y el estado de aptitud. La venta de una maceta nunca suma también la cosecha que habría producido.

### Dos líneas de semilla

| Variable de juego | Temporada, económica | Selección, premium |
| --- | ---: | ---: |
| Germinación de referencia en condiciones sanas | 88 % | 97 % |
| Vigor relativo, distribución uniforme | 0,88–1,08 | 1,00–1,12 |
| Probabilidad de rasgo desfavorable entre nacidas | 8 % | 2 % |
| Variación visible | Amplia, con ejemplares singulares | Más uniforme para encargos |
| Precio de partida | Según especie | Aproximadamente 1,6–2,0 veces el sobre base |

La ficción comercial compara lotes de una variedad y controles de selección definidos. El precio real de una semilla no demuestra su calidad genética. Registrar por separado viabilidad, vigor, variación heredable y estado sanitario. Un rasgo desfavorable puede ser porte irregular o mayor sensibilidad al exceso de agua. Ningún lote genera una plaga por sí solo. El primer intento guiado de cada especie está garantizado si cumple las condiciones y tiene vigor 1. Una falla normal devuelve una explicación al final de la ventana de germinación y deja resembrar.

**Ejemplo con 100 semillas.** Con el sorteo anterior se esperan 80,96 plantas nacidas sin el rasgo desfavorable en temporada y 95,06 en selección. Las de porte irregular siguen pudiendo venderse. Si el sobre cuesta el doble, la selección paga principalmente uniformidad y plazo. Para producción corriente sigue teniendo sentido elegir temporada.

---

## 08 Cajones

### Trazar con los pies en el invernadero

En **Construcción** se elige «Medir un sector». La pantalla se cierra y la persona vuelve al suelo con una huincha. El primer clic fija una esquina. Al caminar o arrastrar, aparecen las otras tres, una silueta de madera a tamaño real, el costo total y cuántas plantas admite. El segundo clic guarda el plano. Se puede girar, rectificar o cancelar antes de encargar el kit en el notebook.

- Cuadrícula interna de **40 × 40 cm**, mínimo **2 × 2**. En el prototipo se admite un lado corto de hasta cuatro celdas y uno largo de hasta ocho. Esto mantiene el centro a 80 cm de un borde accesible en una cama de cuatro de ancho. Permitir conjuntos mayores unidos por pasillos.
- Una celda contiene como máximo una planta. Si la copa adulta requiere espacio, la proyección muestra qué vecinas habrá que dejar libres o cuándo trasladarla. Al salir del modo herramienta la tierra se ve continua.
- Validar puerta, rutas, alcance de todas las celdas, llave, muebles, otros planos confirmados y colgantes. Si el plano falla, resaltar la esquina conflictiva y explicar «La puerta pegaría aquí» o «Desde aquí no alcanzas el centro».
- El espacio ya es parte de la propiedad. Se cobra acondicionar el suelo, habilitar drenaje y fabricar el kit. El precio está en pesos chilenos de la partida. No se paga dos veces por el mismo terreno.
- Al ampliar, medir la diferencia de material contra las piezas reutilizables, guardar tierra por tipo y descontar sobrantes compatibles. Una pared compartida se desmonta solo cuando las raíces colindantes estén protegidas. Si hace falta, se presta una bandeja de traslado.

### Lista de materiales calculada

El cajón reproduce la referencia de madera, con dos hileras, malla, revestimiento interior drenante y una marca discreta de llenado. Suelo útil de 25 cm y 5 cm libres en el modelo básico. Una cama sobre piso duro requiere drenaje propio. La mezcla del kit es apta para ese uso. Se evita llenar todo con abono. [B12](https://extension.umd.edu/resource/soil-fill-raised-beds)

Para `w` columnas y `d` filas, calcular `N = w × d`, `P = 2 × (w + d)` tramos de borde y `V = 1000 × 0,40 × 0,40 × 0,25 × N = 40N` litros. Las piezas de 40 cm son unidades de cotización. En pantalla se entregan tablones largos precortados que agrupan las unidades contiguas. La reserva incluye cortes y asentamiento.

| Componente | Regla de juego | Precio CLP |
| --- | --- | ---: |
| Tablón precortado | 2P unidades equivalentes de 40 cm | $550 por unidad |
| Uniones, postes y esquinas | P juegos | $700 por juego |
| Clavos | 4 por unidad de tablón y 8 extra. Cajas de 50, redondeo hacia arriba | $1.800 por caja |
| Base, malla y drenaje | N secciones | $900 por celda |
| Mezcla base de 40 L | Redondear hacia arriba 1,05 × V / 40 | $9.990 por saco |
| Preparación de piso | N secciones | $1.800 por celda |
| Corte y despacho | Una vez por pedido individual de kit | $8.500 |
| Martillo reutilizable | Uno si no se tiene ni viene en camino | $8.990 adicional |

| Cajón | Dimensiones | Litros útiles | Sacos con reserva | Tablones equivalentes / uniones / cajas de clavos | Kit sin martillo |
| --- | --- | ---: | ---: | --- | ---: |
| 2 × 2 | 0,80 × 0,80 m | 160 | 5 | 16 / 8 / 2 | $87.250 |
| 2 × 3 | 0,80 × 1,20 m | 240 | 7 | 20 / 10 / 2 | **$116.230** |
| 3 × 3 | 1,20 × 1,20 m | 360 | 10 | 24 / 12 / 3 | $159.700 |
| 4 × 4 | 1,60 × 1,60 m | 640 | 17 | 32 / 16 / 3 | $255.730 |
| 4 × 6 | 1,60 × 2,40 m | 960 | 26 | 40 / 20 / 4 | $376.240 |

**Cajón recomendado para el regalo.** Tres columnas por dos filas. A la izquierda, lechuga y tagete. En el medio, tomate y papa en fase de vivero. A la derecha, lavanda y echeveria. Dos tabiques drenantes separan las columnas. Cada planta se riega por su base. Los dos últimos ejemplares usan insertos extraíbles con distinto drenaje. Cada par comparte luz y conserva su propia humedad por celda. El tutorial presenta el cajón mínimo como alternativa y muestra que dos especies quedarán esperando.

La opción de inicio agrega tabiques e insertos por $6.490 y 40 L de mezcla mineral por $16.990. Para la demostración usar 40 L de base y 40 L minerales entre las dos celdas secas, ajustando cada inserto por separado. En total entran 200 L de base y 40 L minerales. Quedan 80 L de base del pedido de siete sacos. El carrito permite descontar un saco de base al recalcular la receta, manteniendo el 5 % de reserva en el conjunto. El presupuesto del capítulo 16 conserva el kit cerrado. El contenido y los sobrantes se muestran antes de pagar.

Para completar el ciclo de la papa se ofrece un collar de aporca de 15 cm y hasta 24 L adicionales por celda. Si se compra el módulo profundo, el calculador suma ese volumen antes de redondear, incluye el material del collar y mantiene el margen. La cosecha también se puede hacer en contenedor profundo. El primer cajón cumple una función de vivero para las seis especies.

### Construcción por partes

| Estado | Acción que sigue | Qué impide avanzar |
| --- | --- | --- |
| Trazado | Cotizar y confirmar | Cruce con paso o fondos insuficientes |
| Entregado | Presentar base y asegurar esquinas | Componentes todavía dentro del paquete |
| Marco levantado | Encajar segundo tablón y fijar | Falta una cara. Se ilumina el punto pendiente. |
| Armado | Poner malla, insertos y salida de agua | Drenaje sin terminar |
| Preparado | Verter mezcla, repartir y nivelar | Volumen insuficiente en la celda elegida |
| Lleno | Humedecer según la especie y dejar escurrir | Tierra seca o encharcada |
| Apto | Hacer un hueco y bajar el cepellón | Especie incompatible, plántula inmadura u ocupación |
| Plantado | Acomodar laterales y ajustar el agua al contacto | No volver a empapar por obligación si ya está húmedo |

Un golpe bien colocado resuelve una unión y descuenta sus fijaciones. Tras aprender, mantener el martillo recorre el borde. El sistema reserva los insumos necesarios al empezar y guarda la siguiente unión. Reanudar nunca obliga a desarmar. Al terminar se liberan los sobrantes para uso individual.

## 09 Maceteros

### Del suelo a la repisa

Primero se prepara el destino. Elegir recipiente, comprobar salida de agua, agregar una base de mezcla apropiada y presentar el hueco. La pala rodea el cepellón seleccionado sin arrancar las raíces de la celda vecina. La otra mano lo sostiene por abajo. Si se cancela, puede volver al hueco o a una bandeja de apoyo. El tiempo de manipulación guiada no lo daña.

Al bajar la planta aparece una marca discreta de profundidad. Rellenar laterales dejando espacio para el riego, asentar y ajustar humedad. Se conserva la altura del cuello salvo una regla particular de la especie. Para raíces sensibles o heridas se espera el cuidado indicado. El consumo de mezcla es el volumen útil menos el cepellón y el material ya cargado. El hueco de origen pierde exactamente la tierra retirada. En la siguiente siembra se repone la diferencia.

### Colección inspirada en los seis ejemplos de maceteros

| Línea ficticia | Construcción y variantes | Juego · precio desde | Aplicación comercial |
| --- | --- | ---: | --- |
| **Greda chica** | Plástico terracota apilable, borde enrollado y perforaciones inferiores. 0,35 / 1 / 3 L | $350 / $1.000 / $1.990 | Plantines para trasplantar y compras numerosas |
| **Basalto** | Cilindro negro mate microtexturado, base con plato. 1 / 3 / 6 L | $3.490 | Regalos sobrios, follaje contrastado, etiqueta lateral |
| **Trenza** | Funda de yute con asas, tres diámetros. Se vende vacía | $3.990 | Suma textura a un recipiente interior drenante. Retirar al regar. |
| **Pliegue** | Cerámica blanca facetada, boca amplia y base estable. 0,7 / 1,5 L | $4.990 | Roseta sola o composición de suculentas compatibles |
| **Surco** | Cerámica color avena, estrías horizontales y tamaños coordinados. 1 / 3 / 8 L | $6.990 | Familias de altura escalonada, plantas colgantes y regalos |
| **Cacao** | Liso café satinado de perfil curvo. Unidad o juego de nueve | $1.290 / $9.990 | Repetición ordenada en vitrinas y encargos para oficina |
| **Patio** | Contenedor profundo con asas y drenaje, 20 / 35 L | $5.990 / $8.990 | Tomate compacto para producción o papa con espacio de aporca |

El volumen es una decisión de diseño para el modelo del juego. Verificar dimensiones interiores al modelar. Una funda sin contenedor no admite tierra. Un plato lleno puede vaciarse. Una maceta sin orificio se vende como cubremaceta y exige recipiente interior. Un arreglo múltiple conserva el ID de cada planta, comprueba compatibilidad hídrica, luz y volumen conjunto y retira todas las unidades en una sola venta.

**Exponer.** Tomar con ambas manos si hace falta, previsualizar huella, girar hacia la mejor cara y colocar el precio. La repisa ofrece «Reservada», «En recuperación», «En venta» y «Solo exhibición». Una etiqueta muestra si es un plantín para replantar o un ejemplar apto para quedarse en su macetero. La presentación puede aumentar el valor para una persona y exceder el presupuesto de otra.

## 10 Relojes

### Un ritmo de juego y una herramienta de iluminación

El tiempo avanza a ritmo fijo. El jugador nunca necesita elegir una velocidad óptima. Cada especie tiene su propia duración y el desarrollo de cada ejemplar responde a sus condiciones. La cámara «Mirar crecer» permite acercarse al sustrato y observar el mismo instante que se vería desde la puerta.

| Reloj | Regla inicial | Qué mueve |
| --- | --- | --- |
| Físico | Paso fijo independiente de los fotogramas | Caminata, manos, colisiones, audio, chorro, clientes y diálogos |
| Cultivo | Un segundo real de sesión activa por segundo de cultivo | Desarrollo biológico sujeto a condiciones, enfermedades y pedidos de bodega |
| Cielo de partida | 30 segundos solares por segundo real de sesión activa | Posición del sol, ventanas de iluminación, lámparas y tiempo ambiental |
| Comercio | Se atiende en aperturas elegidas por la persona | Visitas, caja, encargos confirmados y retiro |
| Ausencia | Intervalo UTC procesado una vez con protección | Crecimiento y cuidados programados hasta el siguiente límite manual |
| Sol de ensayo | Solo en la escena de desarrollo, independiente y descartable | Dirección de la luz, color del cielo, reflejos y sombras de prueba |

**Un día del mundo dura 48 minutos reales.** Amanece a las 06:00 y anochece a las 21:00. Hay 30 minutos de claridad y 18 de noche. La primera partida comienza a las 08:00. Un minuto después el reloj del cielo marca las 08:30 y una lechuga ha consumido un minuto de su proceso. Las etiquetas se expresan en minutos reales de cultivo. El paso de las horas del cielo nunca se multiplica otra vez al calcular el crecimiento.

**Terminar la jornada.** El cartel permite cerrar, hacer balance y seguir trabajando de noche, irse y guardar o iniciar más tarde otra jornada. Cerrar la caja no salta hasta la mañana siguiente ni entrega horas de crecimiento instantáneo. Si la persona permanece hasta el amanecer, el cielo cambia con normalidad. Se puede inaugurar en la madrugada. Un pedido pendiente conserva su reserva hasta el retiro acordado.

**Herramienta de desarrollo.** En el escenario inicial, pausar, recorrer la luz en ambas direcciones o reproducir el día rápidamente sirve para mirar las sombras. El modo de ensayo usa una hora auxiliar que solo lee el renderizador. Al soltar el modo se recupera la hora natural, que no se ha alterado. Nunca escribir en edad, DLI, riego, caja, visitas, reservas ni guardado. Esta herramienta queda fuera de la partida publicada. Los detalles de uso están en el [prompt del escenario](Invernadero_Prompt_01_Escenario.md).

### Al cerrar la aplicación

1. Guardar en una transacción la hora UTC de último cálculo, el tiempo de cultivo, el estado de sol y equipos, las operaciones en curso y cada ubicación. Tomar puntos de recuperación periódicos y al cambiar de visibilidad.
2. Al volver, calcular `ausencia = máximo(0, ahoraUTC − últimoCálculoUTC)`. Para la primera versión, procesar hasta **8 horas reales al ritmo de partida** por ausencia, equivalentes a diez días completos del cielo. Después se mantiene el estado alcanzado. Las etapas que precisan una mano se quedan esperando. Una planta que ya está en producción continúa hasta su próximo límite.
3. Aplicar la luz según el cielo y los horarios programados. La humedad puede bajar hasta la banda de aviso. Si ya estaba por debajo, no subirla gratis ni empeorarla durante la ausencia. Una planta sin condiciones suficientes ralentiza o detiene su desarrollo. No matarla, generar contagios nuevos, perder la cosecha ni acumular cuentas negativas. Los daños previos se mantienen.
4. Cerrar la admisión de clientes al salir. Conservar las operaciones que ya estaban en caja para reanudarlas. Guardar pedidos, reservas y anticipos. Un retiro pendiente vuelve a la próxima apertura acordada sin cuenta regresiva fuera de la partida.
5. Escribir en la misma transacción la nueva marca UTC y un resumen. Un cierre durante este proceso no puede acreditar el intervalo dos veces. Si el reloj retrocede, conservar la marca de mayor fecha válida, avisar sin castigar y permitir seguir jugando por tiempo monotónico.
6. Entregar pocas noticias útiles. «Se abrieron dos tagetes. La lechuga espera macetero. Queda agua para una bandeja». Pulsar una noticia señala la ubicación, sin teletransportar al personaje.

**Caso de prueba.** Sembrar lechuga y echeveria a las 14:00 reales, salir de inmediato y volver a las 14:06 en condiciones de referencia. La lechuga lleva 3 min 30 s esperando en el límite de traslado. La echeveria ha completado A y B y lleva 1 min 30 s de los 3 min en C. Tras otra ausencia de tres días ambas esperan trasplante. No hay cambios de recipiente ni ventas automáticas.

**Sesión en segundo plano.** Al ocultar la pestaña congelar la interacción y pasar al régimen de ausencia. El navegador no necesita mantener un temporizador activo por cada maceta. La pausa manual visible congela todo. Guardar y salir desde pausa inicia la ausencia una sola vez.

---

## 11 Simulación

### Lo que ve la persona

**Al pasar la mira.** Durante los primeros 0,25 s solo se ilumina el borde del recipiente. Después aparece «Lechuga · 2 hojas reales · Tierra fresca · Lista para pasar al cajón en un minuto». Si hay un problema, la línea de tiempo cede a una acción. «Hay puntitos bajo la hoja. Mira el envés». En una bandeja se enfoca una celda concreta. En un cultivo completo se puede recorrer por fila.

**Al inspeccionar.** Una cámara de detalle conserva el ejemplar original, gira hasta el envés, permite comparar la última foto y muestra el perfil de agua antes y después de regar. En vista avanzada se leen los valores y la causa de cada cambio. El juego debe admitir «Aún no hay evidencia» cuando varios problemas comparten una señal.

### Estado individual y unidades de juego

| Dato | Escala o unidad | Uso |
| --- | --- | --- |
| Identidad, especie, lote, linaje y semilla visual | Identificadores persistentes | Reconstruir la misma planta, incluso al cambiar de sucursal |
| Fase, edad efectiva, edad total y ruta | Segundos de cultivo | Distinguir una espera de una etapa de crecimiento |
| Raíces, cobertura de copa, nodos y órganos | Fracciones 0–1 y lista de eventos | Decidir trasplante, sombra, flor, fruto e hijuelo |
| Agua almacenada y capacidad | mL y porcentaje de reserva útil | Diagnosticar falta, exceso y drenaje por recipiente |
| Nutrientes disponibles, acidez y aireación | Índices N, P, K de 0–100, pH simulado, aireación 0–1 | Mostrar la limitación que se debe atender primero |
| Luz incidente y acumulada | µmol/m²/s y mol/m² por día del mundo | Comparar dosis, sombra, intensidad y horas de oscuridad |
| Temperatura, ventilación y humedad ambiental | °C simulados, índice y % | Ajustar secado y riesgo sanitario |
| Vigor, estrés, salud y calidad | Multiplicador y tres escalas 0–100 | Diferenciar velocidad, daño, recuperación y presentación |
| Plaga, enfermedad, severidad y exposición | Tipo, 0–100, umbral estable | Contagio y respuesta al cuidado |
| Ubicación, recipiente, estado de venta y costo acumulado | Referencias y pesos enteros | Evitar duplicaciones y calcular margen |

El agua y los nutrientes pertenecen al sustrato actual. La planta lleva consigo el cepellón y su fracción de esos recursos. La luz instantánea se vuelve a calcular al moverla. La luz ya recibida y el daño acumulado viajan con ella.

### Valores iniciales para ajustar en pruebas

La humedad representa la fracción de reserva útil del medio de juego. Un 60 % aquí no significa 60 % de agua en volumen real. Los rangos de nutrientes y de luz de diseño son valores de balance. Para lechuga y tomate establecidos se adoptan como orientación los intervalos publicados de integral de luz diaria [L1](https://www.pubs.ext.vt.edu/content/dam/pubs_ext_vt_edu/spes/spes-720/SPES-720.pdf#page=3).

| Planta establecida | Humedad deseada | Luz diaria objetivo | Nutrición a vigilar | Primer aviso de cuidado |
| --- | ---: | ---: | --- | --- |
| Lechuga | 55–80 % | 12–17 | N, crecimiento de hojas | Hojas exteriores pierden firmeza |
| Tagete | 40–70 % | 14–20 | Equilibrio, evitar exceso de N | Mucha hoja y pocos botones |
| Tomate | 50–75 % | 20–30 | K durante la fructificación y regularidad del agua | Hojas caídas o caída de flor |
| Papa | 45–75 % | 16–24 | K al llenar tubérculos y N moderado | Suelo bajo, tubérculo expuesto |
| Lavanda | 20–45 % | 18–25 | Demanda baja y buen drenaje | Base húmeda durante demasiado tiempo |
| Echeveria | 15–35 % | 12–20 | Demanda baja, luz gradual | Roseta se abre o se alarga |

En germinación manda la receta del sobre y se mantiene húmeda la superficie sin saturarla. La semilla de echeveria no se maneja como una roseta adulta. Durante la emergencia se limita la luz intensa y se ajusta por etapas hacia el valor adulto. El sistema ofrece un ajuste de partida para cada fase. Una etiqueta muestra «Suave por ser plántula. Revisar al trasplantar».

### Cálculo del crecimiento

Por cada intervalo dividir en límites de fase, cambios de luz, riego y acciones. Para cada variable usar una banda óptima y dos extremos de detención. La función vale 1 dentro de la banda, cae linealmente hasta 0 en los extremos y queda acotada. Los extremos son parámetros por especie y etapa. La receta de germinación puede ignorar la luz fotosintética y exigir una condición de siembra particular.

`avance = segundosCultivo × vigor × mínimo(agua, luz, temperatura, nutrición, aireación) × saludRelativa × ajusteTrasplante`

- `saludRelativa = 0,4 + 0,6 × salud / 100` para ejemplares vivos. Muerte, espera manual y bloqueo fisiológico detienen el avance antes de aplicar la fórmula. El arraigo normal ya está incluido en D y E. Usar `ajusteTrasplante = 1` salvo lesión.
- Con agua 0,8, luz 0,6, los demás factores en 1 y vigor 1, diez minutos suman seis minutos de desarrollo. La ficha indica «Falta luz». Aumentar el abono no arregla el problema.
- La luz de crecimiento usa la integral móvil del último día del mundo, inicializada con el perfil de su ubicación al emerger. Conservar exposiciones parciales al cambiar de sitio y usar una previsión separada para la interfaz. La planta sigue desarrollándose durante la noche si tuvo luz suficiente.
- Tras rebasar una fase automática, consumir el tiempo sobrante en la siguiente. Si hay que intervenir, detenerse sin acumular crédito para saltarse después la fase del cajón.
- Estrés y salud tienen memoria. En condiciones desfavorables persistentes crece el estrés. Cuando se corrige la causa, baja primero el estrés y luego se recupera la salud. Para una primera prueba, avisar a 25, ralentizar por lesión a 55, entrar en riesgo grave a 80. La muerte solo es posible tras un periodo crítico prolongado en sesión atendida, dos avisos entendibles y oportunidad de recuperación. En modo tranquilo se detiene en recuperación.

### Agua, tierra y fertilidad

La llave del plano es ilimitada para la primera jornada. Se llena una regadera de 4 L, un balde de 10 L o un aspersor de 1 L. La roseta distribuye, el pico concentra y el rociador humedece la superficie. Separar el aspersor de limpieza, el de agua y el de tratamientos mediante silueta, etiqueta y color. Una cubeta permite preparar mezcla antes de llenar. La capacidad del balde y el peso de un saco limitan lo que se lleva.

1. Dividir el agua vertida entre los puntos de impacto. Si 400 mL llegan a dos celdas en proporción 3 a 1, reciben 300 y 100 mL antes del drenaje. La regadera pierde 400 mL.
2. Separar reserva útil, agua libre que drena y agua del plato. Retirar primero la parte que escurre. Un plato lleno y raíces saturadas durante tiempo suficiente reducen aireación. La tierra recién regada no se enferma de inmediato.
3. Estimar consumo por área foliar, etapa, calor, luz, tamaño de recipiente y evaporación superficial. Objetivo inicial tras un buen riego de una planta establecida al ritmo normal, 45–75 min hasta el aviso en lechuga, 60–100 en tomate o tagete y 120–240 en lavanda o echeveria. Probar bandejas más sensibles con capilaridad guiada. Un intervalo de aviso no equivale al tiempo para morir.
4. Dar una primera advertencia con al menos 10 min de oportunidad real de cuidado en sesión atendida antes de un daño grave. Una sesión sin interacción prolongada activa protección y deja un aviso de retorno. Los tiempos de sequía y plaga son independientes del precio y la rapidez de crecimiento.
5. Registrar consumo de N, P y K por biomasa añadida. Un abono repone componentes específicos. El exceso deja señales de estrés por sales. No exigir fertilizante si la mezcla ya aporta lo necesario. El libro indica cuándo conviene revisar raíces, agua o pH antes de gastar.
6. Al reponer un cajón, conservar el volumen restante, airear, completar y comprobar sanidad. Permitir recuperar sustrato sano o reemplazar solo sectores. El medio de un ejemplar enfermo permanece separado.

## 12 Luz

### Del equipo real a tres mandos

La lámpara se compra para un par de celdas. Los anclajes y el cable se colocan solos sobre el cultivo. Una cubierta rectangular distribuye la luz. El jugador elige **Apagada**, **Baja**, **Normal** o **Alta**, además del horario. El notebook muestra una recomendación para cada planta y el costo previsto. La misma posición del mando entrega resultados distintos según equipo, altura, aporte solar y sombra.

**Emparejamiento.** Agrupar a lo largo del eje par, conservando el mismo orden de instalación. En 2 × 2 hay dos luminarias si se desea cobertura completa. En 2 × 3 hay tres, una por columna del plano. En 4 × 4 hay ocho. Para dos lados impares, cubrir filas completas, emparejar el resto a lo largo del borde y ofrecer un módulo con una mitad desactivada en la última esquina. Así 3 × 3 admite cinco sin iluminar otra parcela. Comprar una sola es válido. Mostrar las dos celdas previstas antes de confirmar.

| Equipo que se modelará | Referencia física documentada | Aplicación de juego |
| --- | --- | --- |
| Regleta con dos ampolletas LED de 36 W | Una BR30 SANSI declara 65,6 µmol/s por 36 W, aproximadamente 1,82 µmol/J. Dos suman 131,2 µmol/s nominales. [L3](https://www.sansiled.com/collections/led-lightings/products/br30-36w-led-grow-light-bulb) | Apoyo local, costo de entrada bajo. Semiconductores y conversión de espectro, sin ampolla de descarga. |
| Panel LED regulable | Lumatek ATS200W Pro declara 508 µmol/s y 2,5 µmol/J. [L4](https://lumatek-lighting.com/products/ats200w-pro) | Referencia de eficacia para un módulo rectangular propio de 60 W y 150 µmol/s nominales de diseño. No se atribuye esa potencia al panel de referencia. |
| Sodio de alta presión, HPS | En el diseño clásico hay sodio, mercurio y xenón en el tubo de descarga. MSU documenta alrededor de 0,94 µmol/J en sistemas antiguos con balasto magnético de 400 W y valores distintos en otras configuraciones. [L5](https://www.canr.msu.edu/floriculture/uploads/files/updateefficacy.pdf#page=1) [L6](https://cait.rutgers.edu/wp-content/uploads/2018/05/fhwa-nj-2005-029.pdf#page=34) | Equipo antiguo de sala, una fuente central para varios reflectores de dos celdas. Mayor carga térmica. Se desbloquea con suficiente superficie. |

**Evitar la falsa precisión.** En un sistema HPS se reparte el flujo de la fuente entre salidas conectadas, con pérdidas. No replicar los 400 W sobre cada par. En equipos fijos las tres opciones controlan la dosis mediante duración o distribución, con un ciclo de encendido compatible. En paneles regulables cambian la potencia usando la curva del controlador. Los niveles de prueba LED son 35 %, 65 % y 100 %. Un nivel bajo por horario puede seguir teniendo un pico demasiado intenso para brotes. La ficha lo advierte.

### Cálculo y ejemplo reproducible

- **PPE**, eficacia fotónica, indica cuántos micromoles útiles emite el equipo por joule consumido. **PPF** es el flujo por segundo. Usar el dato medido del fabricante cuando exista. Si no, estimar `PPF = W × PPE`.
- **PPFD** es el flujo que llega por m² y por segundo. Para una primera simulación, `PPFD medio = PPF × fracción captada / área iluminada`. Usar pesos de distribución por celda, distancia y oclusión. La suma del flujo recibido nunca excede el emitido.
- **DLI** es la suma de luz del día. `DLI = Σ[(PPFD solar + PPFD artificial) × segundos del intervalo del cielo] / 1.000.000`, sumando el producto de cada intervalo. Una hora del cielo aporta 3.600 segundos a esta fórmula aunque pase en dos minutos de juego. [L1](https://www.pubs.ext.vt.edu/content/dam/pubs_ext_vt_edu/spes/spes-720/SPES-720.pdf#page=3)
- **Energía** en kWh = potencia eléctrica en kW por horas del cielo encendida. Ejemplo de tarifa ficticia de juego, $220/kWh. Acumular fracciones y redondear solo en el resumen comercial.

Un módulo de 60 W, 2,5 µmol/J y 64 % de captación reparte 96 µmol/s sobre dos celdas de 0,16 m² cada una. A nivel alto son **300 µmol/m²/s** de media. Ocho horas aportan **8,64 mol/m²** y consumen **0,48 kWh**. El costo simulado es $105,60. La captación del ejemplo es una hipótesis de óptica, pendiente de contrastar con curvas reales.

| Con 10 de DLI solar y 8 h de apoyo | Aporte del panel | Total diario | Decisión inicial |
| --- | ---: | ---: | --- |
| Baja | 3,024 | 13,024 | Suficiente para una lechuga establecida en el ejemplo |
| Normal | 5,616 | 15,616 | También compatible con la lechuga. Cuesta más. |
| Alta | 8,640 | 18,640 | Supera la banda de esa lechuga y aún queda corto para el tomate productivo |

**Qué aprende la persona.** Conviene separar esos cultivos o llevar el tomate hacia un tramo más soleado. Al subir el techo a un vidrio de mayor transmisión se vuelve a calcular la recomendación. El beneficio acaba al llegar a la banda adecuada. El exceso sostenido se ve primero como palidez u hojas levantadas, después puede haber quemaduras y pérdida de vigor. La luz alta no crea una infección. Se conserva un periodo oscuro según la ficha. Evitar una estrategia universal de dejar todo encendido las 24 horas. [L2](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/lighting-for-indoor-plants)

**Implementación 3D.** El color aparente, los reflejos y el brillo del monitor del usuario no alimentan la simulación. Calcular el sol sobre una malla de puntos a altura de copa, con transmisión de cada vidrio, sombra estructural y cobertura de plantas vecinas. Las luces de techo usan el mismo anclaje lógico para dibujar y calcular. Al cambiar calidad gráfica conservar exactamente los mismos valores de cultivo.

## 13 Sanidad

### Síntomas antes que iconos

| Problema | Qué se ve al acercarse | Cómo se confirma y qué se hace | ¿Pasa a otra planta? |
| --- | --- | --- | --- |
| Pulgón | Grupos en brotes, hojas deformadas, brillo pegajoso | Mirar envés, aislar, retirar o usar un tratamiento compatible | Sí, hacia huéspedes susceptibles [S1](https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-insects/insects-on-indoor-plants) |
| Ácaros | Punteado claro y hebras finas en casos avanzados | Lupa, separación y manejo específico. Un insecticida genérico puede no servir. | Sí [S1](https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-insects/insects-on-indoor-plants) |
| Oídio | Parches de polvo blanco en superficies sensibles | Revisar patrón, separar, mejorar circulación y tratar si corresponde | Solo con huéspedes compatibles y condiciones favorables [S2](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-minnesota/yard-and-garden-problems/powdery-mildew-flower-garden) |
| Raíces con poco oxígeno | Base persistentemente húmeda, hojas decaídas aunque hay agua | Revisar plato, drenaje y raíz. Cambiar medio si se necesita. | La saturación por sí sola no se contagia |
| N bajo o hierro inaccesible | Palidez general más visible en hojas viejas o amarilleo entre nervaduras en hojas jóvenes | Revisar pH, raíces y registro de nutrición antes de corregir [S3](https://extension.psu.edu/hydroponics-systems-and-principles-of-plant-nutrition-essential-nutrients-function-deficiency-and-excess) | No |
| Estrés por luz | Manchas en el lado expuesto, bordes secos o tallo alargado por falta | Comparar lados y revisar dosis e intensidad | No |
| Maleza | Brote ajeno al cultivo y competencia por espacio | Retiro manual con raíz. Manejo separado del área cultivada. | Puede producir semillas. No es una plaga de insectos. |

### Un foco dentro de un cajón de 4 × 4

Cada cinco minutos de cultivo activo se toma una foto lógica del estado previo. Un foco transmite **exposición**, que todavía no equivale a una infección. Solo las plantas compatibles participan. Usar peso 1 para vecinos que comparten lado, 0,35 para diagonales y 0 fuera de alcance local. Una barrera o aislamiento válido corta esa ruta. La ventilación afecta a enfermedades aéreas y la humedad a los problemas que corresponda.

`exposición añadida = 10 × suma(peso × severidadDelFoco / 100) × susceptibilidad × ambiente × contacto`

Ejemplo de juego con un foco en la segunda fila y segunda columna, severidad constante 60 y factores 1. Cada diez minutos aporta 12 puntos a cada vecina lateral y 4,2 a cada diagonal. Con umbral de ejemplo 30, una lateral cruza en el quinto intervalo, a los 25 minutos. Antes hay señales localizadas. La planta recién afectada empieza a transmitir solo después de su fase latente. Se procesan todas las altas al final del intervalo para impedir una cadena instantánea por orden de recorrido.

**Resolver el foco.** Levantar el ejemplar a la mesa de aislamiento, inspeccionar vecinas, limpiar la herramienta y escoger el tratamiento. Seleccionar una planta, un par o todo el cajón. El juego señala objetivos compatibles, cantidad necesaria y zonas que se excluirán. Una sesión de rociado cubre las hojas marcadas y permite completar con asistencia. Tras corregir la causa, la exposición cae gradualmente. Dos revisiones consecutivas sin foco activo cierran la incidencia. Las manchas antiguas se mantienen hasta renovar hojas.

**Reglas para la tienda.** Las plantas con sospecha leve se pueden descubrir en vitrina y los clientes las comentan. Un brote contagioso confirmado retira la etiqueta de venta, avisa al jugador y bloquea la entrega. Un defecto cosmético recuperado sí puede venderse con descuento y explicación. La cuarentena viaja con el ejemplar.

**Productos distintos.** Un fertilizante aporta nutrientes. Los insecticidas, acaricidas y fungicidas responden a problemas distintos. Un herbicida actúa sobre vegetación y puede dañar el cultivo. En el juego queda limitado a malezas en zonas vacías compatibles. Ningún producto se ofrece como solución universal. Se usan etiquetas ficticias, compatibilidad por cultivo, restricciones de cosecha y tiempos de reingreso simulados. Si se decide representar un producto real debe cotejarse su etiqueta vigente en Chile [S4](https://www.sag.gob.cl/ambitos-de-accion/listado-de-plaguicidas-autorizados-prohibidos-restringidos-y-cancelados-etiquetas-y-hds). El juego no da recetas ni dosis para uso doméstico.

---

## 14 Restauración

Al entrar a la sala delantera, el juego baja la música. Hay un sendero limpio donde antes caminaban los clientes y una franja más clara donde hubo un letrero. En un rincón queda una planta viva que se puede recuperar. Su presencia permite practicar el diagnóstico antes de arriesgar las primeras siembras.

### Orden libre con dependencias visibles

| Labor | Acción y sensación | Cuándo queda lista |
| --- | --- | --- |
| Despejar | Tomar maceteros, separar enteros, quebrados y rescatables. Revisar plantas antes de desechar. | Estantes de venta liberados y residuos clasificados. El rescate personal es opcional. |
| Barrer | Empujar hojas y tierra con pasadas que forman un montón. Bajar la pala recogedora y arrastrar dentro. | Al menos 98 % de superficie barrida y montones principales retirados |
| Limpiar muebles | Retirar etiquetas, pasar un paño y volver a montar tablas | Un exhibidor y la caja funcionales |
| Lavar vitrinas | Aplicar líquido y retirar la película con plumilla desde las dos caras | Cada cara de los dos paños de fachada alcanza el umbral |
| Pintar | Elegir color, acabado y diseño de cada pared opaca. Avanzar de lado mientras sube y baja el rodillo. | Cada pared requerida alcanza el umbral con su diseño elegido |
| Decorar | Colgar el primer cuadro recuperado, elegir otros, poner objetos o una lámina de patrocinio | El cuadro se enseña en el tutorial. La publicidad es opcional. |

### Rodillo

La cámara se coloca frente a la pared, conservando la profundidad de marcos, guardapolvos y muebles. A y D desplazan los pies en paralelo. El mouse dirige la punta del mango sobre la pared. La cabeza gira según la distancia recorrida y recoge pintura en la bandeja. La pintura fresca refleja la ventana unos segundos antes de secar.

Cada paño tiene superficie pintable, máscara de cobertura, color y diseño independientes. El área efectiva excluye vidrios, zócalos, enchufes y marcos. Para rayas, dos tonos o motivos botánicos, la plantilla limita dónde cae cada color. Al repetir una pasada, contar solo área nueva. Guardar la máscara comprimida al levantar el rodillo. En una repintada voluntaria conservar el diseño anterior hasta confirmar el nuevo.

`porcentaje = 100 × superficie válida cubierta / superficie válida total`. Calcular en unidades de área del muro, no en píxeles de pantalla. A 97,9 % sigue pendiente. Desde 98 % completar los pequeños huecos restantes, dejar el contador en 100 % y pagar la última fracción desde la reserva del kit. La vista previa indica cuántos tarros y manos requiere el trabajo. Una pared sin área pintable queda exenta. En el paquete de restauración del primer local se incluyen las manos de pintura necesarias para las paredes obligatorias y la tolerancia de cierre. Si el jugador cambia voluntariamente de acabado, se cotiza la superficie que repintará.

### Plumilla

La vista encuadra el ventanal completo. Continúa siendo un vidrio 3D por el que se ve la calle o la tienda. La mano conserva su posición relativa a la hoja de goma. El líquido baja en gotas por gravedad. Al arrastrar, el mango describe un arco corto al invertir la dirección, como una muñeca que pivota alrededor del pulgar. La hoja gira hacia la tangente del recorrido con amortiguación. Las pasadas en S arrastran una línea de agua hasta el borde.

Hay cuatro registros independientes para la fachada, dos paños por dos caras. Un paño puede estar limpio por dentro y empañado afuera. Un indicador de mano y texto dice «Vereda» o «Interior». El cambio de lado exige cruzar la puerta. La suciedad lejana se ve con otro enfoque. La plumilla seca deja marcas y suena diferente. El aspersor prepara el área y la goma retira agua y polvo. Misma regla de cierre a 98 % **por cara**. Para la mampara interior se puede repetir como mejora opcional.

Interpolar el área barrida entre muestras del mouse para que un movimiento rápido no deje franjas, también con 30 FPS. Permitir gesto guiado con mando, mouse, táctil y modo sin arrastre sostenido.

### Cuadros y patrocinio

**Miga de Monte**, marca ficticia de sustratos. Identidad de imprenta de barrio con una M dibujada como dos montículos de tierra, contraformas de semilla y letras de remates gruesos ajustadas a mano. Papel hueso, tinta café tostado y una segunda pasada verde ligeramente descentrada. Los sacos, la furgoneta y el póster comparten esa marca.

La encargada escribe después de la primera venta. «Nos dieron presupuesto para hacer un póster. Lo gastamos en que se entendiera». Ofrece una lámina con tres cortes de suelo a tamaño real y una muestra de 10 L al colocarla. Se puede elegir una lámina de drenaje, una de raíces o conservar la pared libre. Una muestra por contrato. Mover el póster no regenera el premio. Ofrecer convenios alternativos con ceramistas y enmarcadores. La ventaja consiste en explicar mejor un producto y atraer un público compatible.

## 15 Clientes

### Cuándo comienza el negocio

**Primera apertura.** Requiere piso despejado, limpieza de fachada por ambas caras, paredes principales terminadas, exhibidor operativo, ruta transitable entre entrada y caja, caja habilitada y al menos una planta sana, arraigada, enmacetada, exhibida y con precio. El letrero lista exactamente qué falta y permite ir a esa tarea. Nunca exige una marca, un segundo cajón, una especie particular ni una mejora costosa.

**Cerrado.** Los vecinos pasean por la vereda, se detienen de vez en cuando, miran una planta visible, piensan algo y siguen caminando. Nadie entra ni forma fila. Una puerta abierta para lavar por fuera no equivale a abrir el negocio. El cartel manda.

**Abierto.** Una persona que ve algo interesante evalúa entrar. Se activa un flujo de visitantes según hora, atractivo, variedad y espacio. Cerrar corta nuevos ingresos, permite pagar a quien ya está comprando y da una salida clara a quienes miraban. Un cliente puede salir sin comprar.

**Con encargos.** El compromiso consiste en entregar el ejemplar reservado en una apertura acordada. Al aceptar se reserva la planta o la capacidad. La persona avisa «Está lista. Pásate cuando abra» al elegir una jornada. En esa apertura el local debe atender el retiro, aunque no se abra al público general. El cartel habilita «Abierto para retiros» y la cita se resuelve antes del siguiente cierre comercial. Si el cliente ya está atendido, el pago completa una sola operación.

Se puede guardar en cualquier momento. Si se hace tarde, la visita se cambia de apertura mediante un mensaje sin perder dinero ni reputación por el mero paso del tiempo. Si la planta se enfermó, ofrecer sustitución, reprogramación o devolución de anticipo. Un pedido nunca abre la puerta por su cuenta mientras se pinta, ni obliga a volver desde otra sede.

> **Cata** — Me encanta que ahora decidas tú cuándo abrir.  
> **Tú** — Le prometí un tagete a la señora de la esquina.  
> **Cata** — Avísale cuando esté listo. Vive a tres pasos y uno de esos es para mirar la vitrina.

### Cómo toma una decisión un cliente

La identidad visual, la estatura, la manera de caminar, los gestos, la variación de rostro, pelo, ojos, ropa y los nombres provienen del sistema ordinario de Q-Express. El nuevo perfil añade condiciones de casa, presupuesto, intención de compra, experiencia, gusto, riesgo tolerado, tiempo y memoria de visitas. La apariencia se sortea separada de las preferencias.

1. Pasea, busca un punto libre frente al vidrio y orienta la mirada a una planta visible. Si la tienda está abierta, escoge entre entrar o seguir.
2. Selecciona hasta tres productos factibles. Evalúa precio, cuidados, etapa, propósito y presentación. Un producto reservado, enfermo confirmado, inalcanzable o fuera del presupuesto queda fuera.
3. Se inclina, gira suavemente el macetero y, según su experiencia, revisa hojas y sustrato. La burbuja expresa el motivo más decisivo que acaba de percibir. Se conserva el estado de la planta.
4. Si duda, espera unos segundos en un punto lateral. La persona que juega puede ayudar. También puede seguir regando y dejar que el cliente se decida.
5. Reserva el ejemplar elegido, lo recoge con una o dos manos, hace fila, paga en caja y espera el comprobante. La caja realiza el cobro automático si nadie está detrás del mesón. Al cobrar manualmente se puede agregar una etiqueta de cuidado.
6. La cuenta recibe un único abono, se registra el costo y el ejemplar sale del inventario. El cliente toma el macetero, se despide y se va por la puerta. Al pagar ya debe poder verse qué hueco dejó.

### Puntuación de decisión para el prototipo

En una escala 0–1 por atributo, usar `100 × (0,30 adecuación + 0,20 salud percibida + 0,15 precio + 0,15 intención + 0,10 presentación + 0,10 confianza)`. Adecuación considera el ambiente en casa y el esfuerzo de cuidado. Precio indica qué tan cómodo queda respecto del presupuesto. Intención distingue regalo, cocina, colección o decoración.

- Desde **75** decide comprar. Entre **55 y 74,99** compara o pide orientación. Bajo **55** busca otra opción. Los empates se resuelven por preferencia personal y luego por ID estable.
- La facilidad de venta se consigue con la mezcla de visitas. En una vitrina comparable, los cultivos baratos tienen más vecinos compatibles por presupuesto, espacio y propósito. El capítulo 16 propone una distribución de prueba. Una vez elegido el perfil, aplicar la evaluación normal y una sola reserva. Nunca lanzar una segunda moneda para decidir si se materializa la venta.
- La ayuda descubre necesidades y dirige la atención a otro ejemplar. No modifica mágicamente el presupuesto, la salud ni la luz que hay en casa.
- Una mancha visible baja salud percibida. Un coleccionista puede reconocer una cicatriz vieja y aceptar un descuento. Una plaga activa se detecta por inspección sanitaria, incluso si la persona no la reconoció.
- Reservas con caducidad, cola y rutas alternativas evitan que dos personas levanten la misma planta. Si se bloquea un recorrido, devolver el ejemplar a un soporte válido y liberar la reserva.

### Una venta con ayuda

> **Paula, mirando un tagete** — Qué bonito. ¿Aguantará en el baño?  
> **Tú** — ¿Le llega sol por la ventana?  
> **Paula** — No tiene ventana. Pero prendo la luz para ducharme.  
> **Tú** — ¿Y en la cocina?  
> **Paula** — Ahí sí. En la mañana no se puede ni mirar la tetera.

La conversación abre dos preguntas cortas adicionales sobre espacio y riego. El jugador puede señalar el tagete para la cocina si hay suficiente luz, ofrecer otra opción que ajuste mejor o recomendar esperar. Si no hay una opción sana y adecuada, la última respuesta da confianza y permite recibir una solicitud futura. La burbuja cambia a «En la cocina sí lo voy a ver todos los días».

| Persona | Pensamiento breve | Qué puede hacer el jugador |
| --- | --- | --- |
| Quien llegó «solo a mirar» | «Esa repisa de mi casa se ve del porte justo». | Mostrar diámetro y altura adulta |
| Vecino con poco tiempo | «La última se me murió de cariño». | Explicar cada cuánto revisar y cómo dejar drenar |
| Compradora de regalo | «Quiero que se abra el sábado». | Comparar un botón y una flor abierta, sin prometer una fecha exacta |
| Horticultor aficionado | «Esa hoja tiene algo por debajo». | Retirar de venta, revisar y agradecer el aviso |
| Cliente que vuelve | «Vine por otro de esos tomates. Este sí es para mí». | Consultar el historial del ejemplar anterior |

Una sola burbuja prioritaria por campo visual y hasta dos secundarias breves. Se ocultan tras muros, tienen alternativa de texto en el cuaderno y nunca revelan información que el cliente no pudo percibir. Si dos personas miran el mismo macetero, sus opiniones pueden ser distintas.

## 16 Economía

### Caja inicial

Propongo **$12.000.000 CLP** disponibles después de comprar la propiedad. El notebook sugiere separar $1.500.000 para operación y $10.500.000 para obras. Se puede cambiar la distribución sin comisión. Es una ayuda de planificación. Los ahorros completos están disponibles y las mejoras avanzadas también requieren experiencia de cultivo. No hay dinero premium ni compras con dinero externo.

### Escala de precios

Esta muestra chilena fija órdenes de magnitud. Precios visibles en las páginas consultadas, sujetos a stock, ofertas y formato. Las equivalencias de juego son deliberadamente aproximadas. El mesón, las macetas y las mezclas comparadas pueden diferir en tamaño o terminación de los modelos propuestos.

| Referencia observada | Precio observado | Aplicación en el juego |
| --- | ---: | --- |
| Mesón de trabajo 120 × 60 cm [C1](https://www.tmqmaquinarias.cl/producto/meson-de-trabajo-1-20x0-60/) | $169.000 | Mesón inicial de $169.000 |
| Bandeja biodegradable de 10 celdas [C2](https://almacigo.cl/producto/bandeja-almaciguera-biodegradable-10-cavidades/) y disco de turba 42 mm [C3](https://lanaveespacial.cl/producto/jiffy-pellet-jiffy-7-42x8-mm/) | $1.188 y $250 | Bandeja plástica reutilizable de 12 por $2.490 o 12 discos por $3.000 adicionales |
| Mezcla para almácigos 10 L [C4](https://www.sodimac.cl/sodimac-cl/articulo/115579564/Sustrato-Almacigos-10-l/115579579) | $9.990 | Mismo precio de referencia |
| Dos sustratos comerciales de 40 L [C5](https://www.deraizchile.cl/products/nuevo-sustrato-para-huerto-40l) [C6](https://huertosalma.cl/producto/sustrato-premium-desinfectado-40-lts/) | $15.990 y $7.990 | Mezcla estándar $9.990, especial mineral $16.990 |
| Pino dimensionado de 3,20 m [C7](https://www.sodimac.cl/sodimac-cl/articulo/110300435/1-x-6-x-3%2C20-m-Pino-dimensionado-verde/110300436) | $3.194 | Unidad equivalente de 40 cm a $550, con supuesto de merma y terminación |
| Semilla de lechuga y tomate [C8](https://www.easy.cl/search/semillas?page=2) | $1.990 y $3.290 | Sobres de juego con cantidades simplificadas |
| Macetero plástico y cerámica con plato [C9](https://viveroprovidencia.cl/productos/macetero-blanco) [C12](https://www.mercadolibre.cl/macetero-maceta-ceramica-blanco-plato-blanco/up/MLCU3831768900?picker=true) | $1.000 y $4.990 | Escalones de entrada y regalo |
| Fertilizante de floración 1 kg [C10](https://empresas.sodimac.cl/sodimac-cl/category/CATG10522/Eco-Jardin?f.product.brandName=anasac) | $6.290 | Línea de cuidado a partir de $6.290 |
| Lavanda de vivero [C11](https://creaplantas.cl/producto/lavanda-inglesa-globosa-03-mts/) | $9.800 | Referencia para fijar el precio de una planta presentada |

### Primera compra completa

| Pedido | Desglose de juego | Subtotal |
| --- | --- | ---: |
| Partir | Mesón $169.000, bandeja $2.490 y mezcla $9.990 | $181.480 |
| Ordenar y construir | Repisa $44.990, kit 2 × 3 $116.230, martillo $8.990 y separadores $6.490 | $176.700 |
| Recuperar la tienda y preparar la venta | Limpieza $23.990, pintura $35.990, rodillo y útiles $19.990, seis macetas de 1 L $6.000 y mezcla mineral $16.990 | $102.960 |
| **Total invertido** | Se recuperan mostrador, caja y un exhibidor. Las herramientas de Cata son un regalo. | **$461.140** |
| **Saldo** | Operación sugerida $1.038.860 y fondo de obras $10.500.000 | **$11.538.860** |

**El riesgo económico del diseño.** La apertura usa solo un 3,84 % del ahorro. Si se vende una planta a la vez, los $12 millones vuelven irrelevante la caja diaria. La primera prueba debe observar si el jugador mira su margen y decide reinvertir. Separar resultados del negocio de los ahorros, mostrar cuánto de cada obra pagaron las ventas y habilitar contratos por volumen antes de exigir obras millonarias. Si todavía sobra dinero sin decisiones, probar una segunda distribución entre operación y fondo manteniendo los ahorros solicitados.

### Catálogo de partida y precios sugeridos

Valores de balance por sobre y por planta joven sana en macetero básico, salvo indicación. La venta de un plantín exige una etiqueta que explique su destino. Las variedades finales y sus presentaciones comerciales requieren validación local.

| Especie | Semillas | Temporada | Selección | Plantín en maceta | Alternativa para mantener el cultivo |
| --- | ---: | ---: | ---: | ---: | --- |
| Lechuga | 20 | $1.990 | $3.490 | $2.190 | $1.490 por manojo, con rebrote si se conserva el centro |
| Tagete | 20 | $1.990 | $3.490 | $3.490 | $5.990 con flor en recipiente sencillo |
| Tomate | 12 | $2.490 | $4.490 | $5.990 | $2.490 por bandeja de frutos, varios racimos si la variedad lo permite |
| Papa TPS | 10 | $3.990 | $6.990 | $4.990 | $4.490 por lote de cosecha especial, venta directa por encargo |
| Lavanda | 12 | $2.990 | $5.490 | $7.990 | $9.990 ramificada, más funda si se elige |
| Echeveria | 10 | $3.490 | $6.490 | $6.990 | $10.990 por roseta formada, con opción de separar hijuelos |

**Reposición.** Pala corta $5.990, regadera $12.990, balde $3.490, aspersor de agua $4.490, tratamiento compatible desde $6.990, tablones y clavos por unidad de compra. Regleta de dos ampolletas $59.990, panel regulable $109.990 y banco HPS con distribución desde $249.990. El costo de estos artículos es una propuesta de juego. Todos los contenidos del kit se venden por separado después del primer montaje.

### Qué conviene producir cuando falta espacio

Contabilizar inventario y caja por separado. El gasto en un saco aparece al pagar. El margen de la planta reconoce solo su fracción consumida. Un mesón es una inversión reutilizable. El regalo de Cata cuesta cero en caja, pero el comparador estima cuánto costará reponer esa misma producción.

`Costo por planta vendible = (precio del sobre / semillas + costo de medio por intento) / tasa de germinación + material trasladado y repuesto + contenedor + consumibles`

Para las seis rutas se consideran 0,05 L de almácigo a $999/L por intento, 0,95 L adicionales entre relleno y reposición, una maceta de $1.000 y $150 de consumibles. Usar el sobre de temporada, con germinación del 88 %. La mezcla estándar cuesta $249,75/L. La fracción mineral se valora a $424,75/L y en esta prueba representa el 60 % para echeveria y el 40 % para lavanda. Todo ejemplar germinado llega a venta en esta comparación. Se excluyen infraestructura, descartes posteriores, energía y tiempo de exposición.

| Ruta base | Minutos de cultivo | Costo esperado | Venta sugerida | Margen por unidad | Perfiles interesados de cada 100 visitas de prueba |
| --- | ---: | ---: | ---: | ---: | ---: |
| Lechuga | 6 | $1.557 | $2.190 | $633 | 80 |
| Tagete | 9 | $1.557 | $3.490 | $1.933 | 70 |
| Papa TPS | 12 | $1.897 | $4.990 | $3.093 | 60 |
| Tomate | 15 | $1.680 | $5.990 | $4.310 | 50 |
| Echeveria | 18 | $1.940 | $6.990 | $5.050 | 40 |
| Lavanda | 22 | $1.794 | $7.990 | $6.196 | 35 |

**Cómo interpretar los perfiles.** Son metas de una prueba de demanda, no porcentajes observados ni ventas garantizadas. Preparar 100 visitantes de referencia y presentarles cada variedad sana por separado, con el mismo lugar y maceta básica, al precio sugerido. Un perfil puede tener interés en varias especies. Se cuenta si tiene presupuesto, uso y condiciones compatibles. En la partida una persona puede comparar, desistir o elegir una sola planta. Ajustar preferencia, disponibilidad de público y presupuesto si las variedades rápidas no encuentran salida. Mantener el efecto de la salud, el asesoramiento, el macetero y el precio fijado por el jugador.

**Dos maneras de jugar.** Una lechuga deja $633 después de insumos y permite comprar, por ejemplo, dos discos de $250. La lavanda puede dejar $6.196 en un solo cobro, pero tarda en crecer y hay menos compradores compatibles. Los plantines rápidos dan caja frecuente. Una venta de mayor margen permite trabajar con menos unidades. Los precios de una composición, una maceta de diseño o una cosecha siguen su propia regla.

**Prueba de equilibrio.** Comparar en sesiones de igual duración una tienda de rotación rápida, una especializada y una mixta. Registrar tiempo hasta el primer cobro, margen efectivamente cobrado, gestos completos por venta, espacio libre y ejemplares sin vender. Si un solo cultivo domina en todo, ajustar primero el público y después el precio. No alargar los ciclos para crear escasez.

**Encargo de ejemplo.** Una cafetería pide seis tagetes en botón en macetero de vivero a $5.200 cada uno. Ingreso de $31.200. Un anticipo del 25 % deja $7.800 en caja y $23.400 pendientes. Si el costo unitario al entregar fue de $1.800, el costo total es $10.800 y quedan $20.400 de contribución. Guardar tras el anticipo y abrir de nuevo no modifica ningún importe.

**Presentación y precio.** Partir del precio de referencia, restar el macetero básico incluido, añadir el costo de la variante y aplicar un ajuste visible por trabajo, salud y terminación. El jugador decide el precio definitivo. El cliente evalúa el conjunto según su presupuesto y preferencias. No aplicar automáticamente una bonificación por decoración cara. Los encargos pueden pedir varias unidades iguales y adelantar parte del pago. Conciliar ese anticipo al cobrar para no duplicarlo.

**Protección de continuidad.** No cobrar gastos por noches de ausencia. Si se agota el efectivo antes de vender, permitir devolver artículos sin abrir, recuperar un mueble, pedir un pequeño lote de reposición a Cata o aceptar un trabajo de trasplante con materiales del cliente. Mantener al menos una ruta jugable de recuperación que no requiera comprar otro insumo.

---

## 17 Expansión

### Cuatro obras hacia el fondo

En el notebook la persona ve los metros útiles que agrega, la nueva superficie y una previsualización a escala. Los módulos de ventana son una restricción interna del generador. El juego no pide contar paños ni ajustar pilares.

| Obra | Fondo útil de invernadero | Área de cultivo y servicio | Área total del edificio | Precio de obra propuesto | Desbloqueo de prueba |
| --- | ---: | ---: | ---: | ---: | --- |
| Inicial | 12,00 m | 115,20 m² | 195,84 m² | Incluido | Llaves de la florería |
| 1 | 14,40 m | 138,24 m² | 218,88 m² | $1.150.000 | Primera venta de cada gran grupo y un cajón armado |
| 2 | 16,80 m | 161,28 m² | 241,92 m² | $1.450.000 | Una cosecha y una floración registradas |
| 3 | 19,20 m | 184,32 m² | 264,96 m² | $1.850.000 | Encargo de varias plantas y aislamiento resuelto o practicado |
| 4 | 21,60 m | 207,36 m² | 288,00 m² | $2.350.000 | Una venta por subgrupo y plan de riego para la ampliación |

Las cuatro obras suman $6.800.000. El costo creciente representa nivelación, extensión de agua, refuerzos y equipamiento en un escenario ficticio. Ajustar tras medir la ocupación. Dejar la segunda sucursal como vía alternativa si se prefiere una tienda pequeña.

**Techo.** Cada módulo permite mantener vidrio recuperado, restaurarlo por $149.000 o instalar vidrio de mayor transmisión por $329.000. Valores iniciales de juego de 0,62, 0,76 y 0,86 para transmisión efectiva. Aplicar solo el factor correspondiente al trayecto solar, sin sumarlos entre sí. Las obras nuevas ofrecen los mismos acabados con presupuesto independiente. Posibilidad de instalar sombra retráctil para una zona de plántulas.

**Montaje.** Validar y cotizar, guardar una instantánea, desplazar el testero, añadir piso, laterales, faldones, cumbrera, desagüe, puntos de luz y límites físicos. Regenerar navegación y contribución del sol antes de habilitar el paso. Los muebles y plantas previos conservan coordenadas y sus identificadores. Tras la cuarta ampliación desaparece la acción de compra y queda «Superficie máxima disponible». Si la obra falla se restituye la instantánea y el saldo.

### Abrir en otro barrio

| Sucursal sugerida | Particularidad | Qué aprende la persona |
| --- | --- | --- |
| **Segunda Hoja**, barrio residencial | Local original con patio de luz al fondo | Siembra, recuperación, vitrinas y primeros vecinos |
| **La Placita**, junto a una feria | Pedidos de varias unidades, mostrador de alimentos y clientes recurrentes | Producción por lotes y cosecha escalonada |
| **Pasaje Claro**, sector de departamentos | Fachada angosta, balcones y regalos de poco espacio | Maceteros, arreglos, combinaciones y asesoría |

La segunda sede se puede arrendar con un depósito de prueba de $2.500.000 después de sostener tres jornadas abiertas con margen positivo y tener una solución de riego o cuidado delegado. Al ofrecerla, el notebook muestra qué queda pendiente si se viaja. Elegir una sucursal no borra ni reinicia las demás.

**Una sede a la vez.** Visitar otro barrio es una elección narrativa. Se puede desarrollar toda la colección base, completar el libro y resolver la historia de la antigua oficina quedándose en Segunda Hoja. Las demás sucursales conservan su crecimiento y su carácter. Solo el local presente solicita decisiones. No hay turnos simultáneos que obliguen a cambiar de mapa por una alarma. Los nuevos gestos de cultivo, las variedades y los vecinos también dan continuidad a una partida de una sola tienda.

- Las plantas de todos los locales comparten tiempo mundial. Solo la sede visitada carga mallas, manos, sonidos y peatones. Las demás simulan agua, desarrollo, luz y equipos con los mismos datos.
- Antes de salir se elige cerrar, dejar cuidado básico o delegar ventas con reglas de precio y stock. En la primera versión de varias sedes, las no visitadas quedan cerradas con protección de ausencia. Las ventas delegadas se incorporan cuando la contabilidad sea verificable.
- Antes de viajar, los pedidos reservados quedan asociados a su sucursal y a una futura apertura elegida allí. Las visitas y los retiros de una sede en reposo esperan. Cuando exista personal contratado se podrá delegar por decisión explícita.
- Un traslado conserva planta, maceta y costo. Durante el viaje el ejemplar pertenece al envío, nunca a dos tiendas. Se bloquea el envío de un caso en cuarentena.
- Al regresar, el informe resume «3 listas para macetero, 1 flor nueva, se usaron 4 L». Ninguna pantalla obliga a supervisar todas las sedes cada cinco minutos.

### Cómo ampliar la colección con sentido

Cada nueva incorporación aporta una forma de crecer o una decisión. Segunda tanda propuesta, con ficha pendiente de comprobación botánica antes de habilitarla en el libro.

| Subgrupo | Siguiente incorporación | Mecánica que justifica el trabajo |
| --- | --- | --- |
| Tubérculos | Otra papa cultivada desde tubérculo de siembra y luego oca | Comparar propagación y respuesta de tuberización al ciclo de luz |
| Hortalizas | Acelga y albahaca en la sección de hojas y aromáticas | Cortes sucesivos y ramificación por despunte |
| Frutos | Frutilla y ají compacto | Propagar por estolones, separar hijas o esperar maduración del fruto |
| Arbustos y arbolitos | Romero y un cítrico enano de vivero | Esquejes, poda de formación y compra como planta ya injertada |
| Flores | Capuchina y girasol enano | Porte colgante frente a eje vertical y orientación del exhibidor |
| Suculentas | Haworthia y sedum colgante | Variar tolerancia a exposición y ocupar la altura de una repisa |

No introducir una especie nueva solo por cambiar el color de las hojas. Las variantes de una especie sí pueden tener valor estético, nombre de cultivar, procedencia y características propias.

## 18 Arte y sonido

### Una estética común con Q-Express

Todo el espacio jugable, edificios, luz incidente, herramientas, manos, clientes, plantas, tierra y productos del visor se construyen en **3D real**. El mundo sigue existiendo al acercar la cámara. Una foto en el cuaderno, los textos del notebook o el estampado de un saco pueden ser superficies gráficas dentro de ese mundo. No sustituir una planta, un personaje ni una sala por una foto orientada a la cámara.

Conservar de Q-Express las proporciones amables, el lenguaje de ojos y gestos, las siluetas legibles, la sensación de volumen en las manos, los materiales mate y la claridad de lectura del escritorio. Usar la geometría para que el borde de un macetero capture luz, el sustrato tenga profundidad y se vean las sombras de las plantas al levantar una bandeja.

| Momento | Color y luz | Detalle que cuenta historia |
| --- | --- | --- |
| Antes de abrir | Verde botella #20483E, madera apagada #A57B5B, polvo gris cálido | Se ve la forma limpia de un cuadro que desapareció |
| Primera siembra | Negro mate #303634, tierra #624330, brote #A9C96B | Una hoja diminuta es el punto más luminoso del mesón |
| Primer ventanal limpio | Cal #F4EFE3, greda #BE6847, azul de vidrio #A4CDD0 | La luz entra hasta el piso y el vecino por fin devuelve el saludo |
| Venta nocturna | Ámbar #EAB571 y noche azul petróleo #213B48 | Desde la calle se ve el techo a dos aguas y la luz de dos plantas que siguen creciendo |

El menú principal abre sobre la propia sucursal guardada con cámara en la vereda. Una banda de opciones mantiene el lenguaje de Q-Express. La selección de personaje usa el estudio 3D, con delantal, chaqueta, calzado, pelo, ojos y manos a la vista. En pausa se abre el cuaderno sobre la mesa de trabajo. El HUD normal muestra saldo, hora y cartel comercial en la versión con gestión. El escenario inicial se recorre sin interfaz superpuesta. La información botánica se concentra en la planta enfocada.

### Lectura de las once referencias visuales

| Referencia enviada | Se conserva | Qué se debe poder comprobar en 3D |
| --- | --- | --- |
| 01 · Siembra con dos manos | Palma con semillas y pinza entre índice y pulgar | Ningún dedo cruza el borde de la celda al soltar |
| 02 · Sustrato, pala y bandeja | Transparencia parcial, partículas de perlita, metal usado y derrame pequeño | El saco baja de nivel y la pala recoge volumen real de inventario |
| 03 · Germinación | Curvatura, cubierta adherida, cotiledones a distintas alturas | Se reconocen etapas al mirar de perfil y desde arriba |
| 04 · Mesón negro | Proporción del tablero, estructura soldada y patas con placa | La cámara puede agacharse y mirar por debajo |
| 05 · Huerta de madera | Dos niveles de tablón, borde, fondo y preparación separada | El nivel de tierra cambia antes de poder trasplantar |
| 06 · Vivero terracota | Borde apilable, base con perforaciones | Al girar se ve la salida del agua |
| 07 · Negro con plato | Perfil recto, grano mate y plato separado | Se puede levantar la maceta sin levantar el plato |
| 08 · Yute | Trenza gruesa y orejas laterales | Sacar el recipiente interior deja la funda vacía |
| 09 · Blanco facetado | Planos grandes y composición baja | Se distinguen todos los ejemplares desde diferentes ángulos |
| 10 · Avena estriada | Bordes concéntricos y familia en tres tamaños | La luz rasante dibuja el relieve. Una planta colgante supera el borde. |
| 11 · Café liso | Volumen redondeado y repetición de nueve | La caja múltiple descuenta nueve unidades reales al disponerlas |

Las referencias orientan proporción, textura y uso. Los modelos, envases, fotografías internas y marcas se producen para esta florería. La captura del plano se traduce en la lámina 01 y las coordenadas del capítulo 03.

### Música y ambiente

| Tema original propuesto | Momento | Producción |
| --- | --- | --- |
| *Lunes, 9:03* | Correo y menú | Piano eléctrico, pulso de 82 BPM, percusión con teclas y un lápiz |
| *Dos hojas de verdad* | Semillero | Guitarra de nylon, bajo redondo, 92 BPM. Una segunda voz melódica entra con los cotiledones. |
| *La señora del vidrio* | Restauración | Escobillas y acordes cortos, 100 BPM. Los sonidos de trabajo ocupan el frente. |
| *Déjame mirar otra vez* | Tienda abierta | Pop instrumental suave, 96 BPM. Contramelodía al recibir visitas conocidas. |
| *Luz de patio* | Madrugada | Vibrafón, fieltro y lluvia sobre dos aguas, 74 BPM. Espacios de silencio. |

Conservar el reproductor por pistas OGG y el control de mezcla, producir música nueva y grabar capas de tierra húmeda, granos al caer, cuchillo sobre cinta, regadera al llenarse, plumilla, balde y timbre. El interior del invernadero tiene una cola de sonido más brillante que el salón de madera. La puerta filtra la calle. Al hablar un personaje, bajar música y herramientas sin cortar el ritmo. Variar las pisadas por material y evitar una notificación por cada celda.

**Accesibilidad.** Subtítulos para llamadas y sonidos relevantes, tamaño de HUD por sección, alto contraste, formas además de color, velocidad de cámara, reducción de movimiento, opción de evitar acercamientos automáticos, controles reasignables, alternativas a giros precisos y repetición asistida. Permitir quitar ayudas y recuperar cualquier lección en el libro.

---

## 19 Q-Express

### Qué se ha revisado

Base de referencia en [dbastias37/q-express](https://github.com/dbastias37/q-express), revisión [eae83e8e8](https://github.com/dbastias37/q-express/commit/eae83e8e8151b4e5b3261be614f35866dfe047c9). Se contrastaron las rutas de entrada, documentación, fragmentos de los módulos y pruebas pertinentes. El objetivo de esta entrega es especificar el proyecto. El código aún no se ha migrado, compilado ni probado dentro de Invernadero.

Q-Express usa un renderizador WebGL propio, recursos de Q-bits, física con Cannon, un espacio común `QX` y módulos de JavaScript que se cargan en un orden concreto. El generador de personajes produce recursos compilados. La vía propuesta para mantener su estética es extraer una escena funcional mínima con los mismos controles y personajes ordinarios, y separar progresivamente las dependencias de la empresa de encomiendas.

| Base examinada | Qué aprovechar | Qué construir o cambiar para Invernadero |
| --- | --- | --- |
| [Entrada y orden de carga](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/index.html) · [dependencias y pruebas](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/package.json) | Inventario de módulos, controles de inicio y pruebas Node | Nueva entrada, claves de almacenamiento, marca y catálogo. Registrar la procedencia de cada archivo. |
| [Origen técnico](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/ORIGEN.md) · [renderizador](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js/render.js) | Contexto WebGL 2/1, lotes por zona, descarte de geometría y acabado de superficies | Rehacer iluminación del nuevo edificio. La geometría y los mapas previos están ligados por una firma. Separar lo fijo de sol, plantas y módulos móviles. |
| [Movimiento](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js/movimiento.js) · [selección por mirada](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js/accion.js) | Cámara, paso fijo, colisión y ranking de objetos por alcance | Retirar supuestos de escaleras y despacho. Añadir celdas enfocables, umbral de servicio, cámara de trabajo y poda de objetivos ocultos. |
| [Generador de personajes](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/tools/npc22/README.md) · [editor](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js/personaje.js) | 30 bases ordinarias, diez variantes por base, proporciones, caras, pelo, marcha y gesto | Delantales, perfiles de compra, observación de hojas y transporte según diámetro. Escribir repertorio y personajes propios. |
| [Compras](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js/compra05.js) · [bolsillo](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js/bolsillo06.js) | Inspección, representación en manos, selector radial y confirmación mediante comandos | Quitar la dependencia de los productos y monedero de prueba de las tiendas anteriores. Añadir envases parciales, volumen y catálogo online. |
| [Líquido de Q-bits](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/qbits/battery-liquid.js) | Superficie visual inclinable de un líquido | Calcular los mL por separado. Añadir salida del pico, impacto, escurrimiento y riego por celda. |
| [Mesón y embalaje](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js/meson14.js) · [prueba de agarre](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/pruebas/agarre-tienda.cjs) | Instancias, articulación de objetos y verificación de contacto | Nuevo abridor de caja, tierra, pinza fina, sujeción de cepellón y agarres de macetas. Probar contacto por vista y tamaño. |
| [Escritorio](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js/escritorio.js) · [manual](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js/manual.js) | Ventanas, navegación, composición editorial y lectura de ayudas | Aplicaciones de jardinería, carrito, visor 3D paralelo a foto, fichas persistentes y álbum. |
| [Jornada](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js/jornada.js) · [perfil](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/pruebas/perfil.cjs) | Independencia entre reglas y dibujo, identidad de objeto y reanudación | Sustituir la jornada de encomiendas por ciclos continuos y varias sedes. Separar reloj, calendario comercial y ausencias. |
| [Música](https://github.com/dbastias37/q-express/blob/eae83e8e8151b4e5b3261be614f35866dfe047c9/dist/js/ambient10.js) | Reproducción OGG, sonoridad y puntos de fin de pista | Producción musical propia, ambientes de vidrio y madera, capas por estado del negocio. |

### Método de extracción

1. Fijar la revisión de origen y crear un proyecto independiente. Registrar en `ORIGEN.md` ruta, revisión, licencia y cambios de cada pieza que se traslade. Conservar los avisos aplicables de las dependencias. No trasladar partidas, datos de personas, configuraciones de alojamiento ni recursos ajenos al nuevo juego.
2. Usar el entorno Node 20 o posterior indicado por el repositorio. Reproducir primero las pruebas relevantes de perfil, animaciones, manos, agarre, escritorio y pausa. Guardar capturas de control con una misma cámara antes de tocar el aspecto.
3. Aislar una escena navegable con personaje, mesón y objeto. Mantener un adaptador para las referencias `QX` necesarias. Extraer dependencias de una en una y verificar inicialización en frío. Recompilar personajes desde `tools/npc22` cuando se modifiquen manos o ropa. No editar a mano las salidas generadas.
4. Mantener la simulación de jardinería independiente del navegador. Los módulos visuales reciben instantáneas de lectura. Las acciones entran por comandos. Definir pruebas con el mismo gesto en primera persona y en vista desde enfrente.
5. Aislar el guardado bajo el nombre interno `invernadero`. Verificar que cargar cualquiera de los dos juegos no altera los datos del otro. Mantener fuera de la primera entrega las salas online, la campaña por turnos, la logística de paquetes, el host, el launcher y los despliegues del proyecto de origen.

El primer objetivo es una partida individual. La arquitectura admite identificar al actor de cada acción si más adelante se quiere cuidar la misma florería entre dos. No comprometer cooperativo ni infraestructura de red antes de validar el oficio.

## 20 Arquitectura

### Contratos de datos

| Registro | Contenido mínimo | Regla que debe cumplir |
| --- | --- | --- |
| `Partida` | Versión de esquema, semilla, fecha UTC procesada, reloj mundial, sede activa y preferencias | Una fuente de tiempo por partida |
| `Especie` | ID estable, fuentes, nombre científico, propagación, receta por fase, curvas 3D, destinos y sensibilidades | Añadir una especie con los mismos órganos no obliga a reescribir la simulación |
| `Lote` | Especie, línea, viabilidad, vigores, procedencia, intentos e inventario | Guardar el sorteo una vez. Recargar no cambia el resultado. |
| `Ejemplar` | ID, lote, linaje, estado, edad, salud, desarrollo, historial, ubicación y semilla visual | Un ejemplar ocupa exactamente un origen, mano, soporte, envío o venta cerrada |
| `Recipiente` | Tipo, mezcla, capacidad, reserva, drenaje, ocupantes, humedad y nutrientes | Ningún volumen puede ser negativo ni superar la capacidad sin escurrir |
| `Sector` | Sede, origen entero en cuadrícula, ancho, largo, altura, obra, mezcla y anclajes | Las celdas no se superponen y la obra es retomable |
| `Luminaria` | Tipo, fuente, consumo, curva de potencia, horario y celdas receptoras | El flujo se distribuye una vez aunque haya varias salidas |
| `Superficie` | Dimensiones, cara, máscara de zona válida, suciedad, agua, pintura y versión | Guardar avance parcial y completar al umbral definido |
| `Cliente` | Identidad visual, intención, vivienda, presupuesto, memoria, decisión, reserva y ruta | La identidad permanece al reutilizar un actor gráfico |
| `Pedido y movimiento de caja` | ID de operación, renglones, recepción, pago, devoluciones, anticipo y sede | Un pago o una entrega ya registrados no se repiten |
| `Sucursal` | Edificio, módulos, ambientes, equipos, personal, estado del cartel y encargos | La existencia de una sede no depende de tener su escena cargada |

### Un ejemplo de estado guardable

El siguiente fragmento muestra una planta que espera la mano del jugador. Las coordenadas enteras son locales al cajón, comienzan en cero y no se confunden con los metros del mapa.

```json
{
  "version": 1,
  "id": "planta-0007",
  "especie": "lactuca_sativa_hoja",
  "lote": "cata-01",
  "semillaVisual": 74129,
  "fase": "lista_para_enmacetar",
  "desarrolloSeg": 300,
  "edadSeg": 450,
  "vigor": 1,
  "salud": 98,
  "estres": 4,
  "ubicacion": {
    "sede": "segunda-hoja",
    "soporte": "cajon-01",
    "columna": 0,
    "fila": 1
  },
  "venta": "sin_exhibir"
}
```

### Una acción desde el mouse hasta el guardado

**Ejemplo.** El jugador lleva la pala al cajón y quiere levantar la lechuga. La cámara resuelve el ID, la mano y el soporte. El juego comprueba distancia, cepellón, herramienta y mano libre. Se reserva temporalmente el origen. Al terminar el gesto de palanca, una única operación reduce el sustrato de la celda, crea la carga de cepellón, registra la mano y actualiza el ejemplar. La animación se ajusta al resultado. Si se canceló antes del contacto, liberar la reserva. Si la aplicación se cerró después, reanudar con el cepellón en la mano.

```text
procesar(acción)
  si existe recibo para acción.id
    devolver recibo anterior
  avanzar la sede hasta el instante de acción
  comprobar actor, versión, alcance, propiedad y precondiciones
  calcular cambios sobre una copia mínima del estado
  verificar ubicación única, saldo, capacidad y materiales
  guardar cambios y recibo en la misma transacción
  publicar eventos visuales y sonoros una sola vez
```

**Relojes y rendimiento.** Usar un reloj monotónico durante la sesión y UTC solo al entrar o salir. Simular la fisiología por segundos de cultivo y eventos relevantes. En ausencias largas procesar intervalos que terminan ante un cambio de riego, luz, fase o condición. Comparar el integrador rápido con una ejecución de referencia paso a paso. Sin un `setInterval` por planta, sin guardar una malla por hoja y sin renderizar otra sucursal para mantenerla viva.

**Guardado local.** Propuesta web con IndexedDB, transacciones, instantánea estable, respaldo anterior y registro corto de operaciones. Guardar en cada venta, traslado, compra y fin de gesto importante, además de puntos periódicos. Incluir exportación e importación verificadas. Los nombres y las opciones se guardan separados del progreso. Bloquear un segundo escritor si hay dos pestañas abiertas. Validar versiones antes de migrar, conservar copia previa y permitir restaurarla si falla. No depender exclusivamente del evento de cerrar la pestaña.

**Reglas de recuperación.** Si al cargar falta un apoyo, pasar el objeto al inventario de recuperación de esa sede. Una cita sin planta asignada pasa a incidencia de encargo y conserva el anticipo. Un pedido pagado sin recepción conserva su ID y se vuelve a poner en ruta. Una operación económica fallida produce un mensaje accionable y ninguna mutación parcial.

### Presupuesto inicial de 3D

- Reutilizar geometría por órgano y material, con parámetros propios de edad y orientación. Compartir mallas de maceteros, tablas, tornillos y herramientas. Usar tres niveles de detalle geométrico para plantas y personajes. La identidad visual se conserva al cambiar de distancia.
- Solo las plantas cercanas necesitan curvatura fina, raíces visibles en inspección, insectos con geometría y gotas individuales. Las lejanas conservan volumen, manchas grandes y silueta. Al acercar la lupa, fijar detalle alto para evitar saltos.
- Mantener dos capas de iluminación, base estática por módulo y aporte dinámico de cielo y equipos. Ajustar calidad de sombras, reflejos y densidad de detalle antes de reducir resolución de lectura. Probar el costo de mirar a través de dos vidrios consecutivos.
- Validar contorno de hojas, transparencia, orden de dibujo y sombras en la vitrina de noche y en una roseta a 15 cm de la cámara. Separar colisión simplificada y geometría fina. La pala se dirige al cepellón aunque una hoja cruce por delante.
- Meta inicial de escritorio a 1080p, 60 FPS, tiempo de cuadro del percentil 95 cercano a 16,7 ms en la escena de referencia. Medir una segunda configuración de 30 FPS estables. Dejar anotado el hardware real y la calidad en cada resultado. Son objetivos pendientes de perfilado.

### Organización del proyecto propuesto

| Carpeta | Responsabilidad |
| --- | --- |
| `origen/qexpress` | Adaptadores de cámara, escena, audio, persona, agarre e interfaz de origen |
| `datos/especies` y `datos/catalogo` | Recetas, precios, referencias, variantes, unidades y reglas de compatibilidad |
| `simulacion` | Tiempo, agronomía, agua, sanidad, inventario, economía, encargos y sedes |
| `mundo` | Generador del plano, mallas, iluminación, interacción manual y navegación |
| `interfaz` | Notebook, libro, etiquetas, inspección, ayudas y accesibilidad |
| `relato` | Conversaciones, vecinos, escenas, álbum y localización al español de Chile |
| `persistencia` | Guardado, recuperación, migraciones y avance sin conexión |
| `pruebas` y `herramientas` | Simulador sin gráficos, repetición de acciones, verificador de catálogo y escenas de carga |

---

## 21 Producción

### El primer tramo que debemos construir

**Ahora · T0 y T1.** [Prompt 01 · Escenario 3D](Invernadero_Prompt_01_Escenario.md). Desde la vereda se entra por la puerta doble, se cruza la sala a pie y se abre la puerta lateral de la mampara. El primer gesto consiste en llevar un macetero vacío desde el mesón negro hasta una repisa, mover esa repisa con su carga y observar el cambio de su sombra. La llave está fija y el notebook cerrado. La luz de una mañana, una tarde y una noche debe poder compararse desde la misma baldosa. Sin menús, HUD, narración, personajes de barrio, siembra, ventas ni restauración jugable.

**Después · T2 y T3.** Cuando la escala, los apoyos y la luz estén aprobados, incorporar el primer sobre, el agua, la lechuga y sus trasplantes. La emoción a comprobar es quedarse mirando cómo el tallo se libera de la cubierta sin pulsar un botón de avance.

**Primer recorrido comercial · T4.** Terminar una sola historia desde la lechuga sembrada hasta que un vecino salga con ella. Incluir compra, obra pequeña, un vidrio, una pared, trasplante y venta persistente. Para pruebas automáticas se pueden cargar estados de etapa conocidos. Las pruebas de ritmo se hacen con el reloj normal.

### Entregas por tramos

Cada fila requiere una versión ejecutable o una prueba repetible, una partida de muestra y registro breve de defectos. Un tramo termina al pasar su prueba de salida. Los números indican dependencia de producción, no fechas prometidas.

| Tramo | Trabajo y dependencia | Demostración para aprobar |
| --- | --- | --- |
| **T0 · Base aislada** | Fijar Q-Express, inventariar dependencias y origen. Escena mínima, cámara, manos, control y luz. | Caminar y tomar objetos sin leer ni escribir una partida de Q-Express ni cargar sus clientes. |
| **T1 · Escenario recorrible** | Desde T0. Ambas salas, vereda y fachada, puertas, mobiliario con apoyos, implementos y ensayo solar sin interfaz. | Transportar una maceta, recolocar una repisa con carga y verificar sombras desde el mismo punto a distintas horas. |
| **T2 · Una semilla** | Desde T1. Manos, bandeja, lechuga, humedad, inspección, tiempo y primer guardado. | Sembrar dos, guardar, cerrar y volver. Distinguirlas por su forma y reconocer la que ya puede pasar al cajón. |
| **T3 · Una planta completa** | Desde T2. Plano de suelo, kit 2 × 2, construcción por partes, palita, macetero y arraigo. | Detenerse a mitad de la obra y al transportar un cepellón. Volver sin perder material ni duplicar plantas. |
| **T4 · La primera venta** | Desde T3. Notebook mínimo, un vidrio de dos caras, una pared, una repisa, un vecino, cartel y caja. | Hacer el recorrido de semilla a dinero sin comandos de desarrollo. El cliente sale con el mismo ejemplar. |
| **T5 · El regalo de Cata** | Desde T4. Correo, llamada, paquete, ambos libros, kit 2 × 3, seis sobres y variantes de calidad. | Empezar con cualquiera de las seis especies. Completar las seis lecciones sin exigir seis cosechas para abrir. |
| **T6 · Cultivo y diagnóstico** | Desde T5. Agua por recipiente, nutrición, ramas productivas, luz, plagas y rescate. | Sacar papas, cortar hojas, vender frutos, aislar un foco 4 × 4 y recuperar un ejemplar con síntomas visibles. |
| **T7 · La florería propia** | Desde T4 y T5. Todos los paños, muebles, diseños, catálogo completo de macetas, fotos, modelos y patrocinio. | Dos jugadores de prueba restauran el mismo local y producen tiendas reconociblemente distintas. |
| **T8 · El barrio** | Desde T6 y T7. Perfiles ordinarios, asesoría, memoria, encargos, márgenes, balance y producción de audio. | Resolver un regalo, una venta perdida, un retiro y una devolución, con o sin ayuda manual en caja. |
| **T9 · Crecer hacia atrás** | Desde T8. Cuatro ampliaciones, vidrio por módulo, anclajes, instalaciones y pruebas de carga. | Pasar de cinco a nueve módulos sin vidrios cortados, huecos, cambios de ID ni plantas dentro de muros. |
| **T10 · Varias sedes** | Desde T9. Viajes, encargos coordinados, transferencias, sedes dormidas y cuidado delegado. | Volver a la primera tienda después de jugar en otra. Comparar crecimiento, agua, dinero y existencias con la referencia. |
| **T11 · Preparación de lanzamiento** | Migraciones, escalas gráficas, controles, textos, música final, rendimiento y balance prolongado. | Sesiones nuevas y partidas antiguas superan la matriz de regresión. La versión candidata no pierde progreso. |

**Qué se puede recortar si el equipo es pequeño.** Dejar una sola sucursal operativa, un patrocinador y seis especies en la primera demo. Posponer automatización, contratos grandes y nuevos barrios si hacen falta recursos. Mantener el crecimiento visible, el agarre convincente, la primera venta, la recuperación del guardado y un regreso justo después de cerrar. Sin eso se pierde el corazón del juego.

### Primer lote de tareas listas para programar

El prompt 01 comprende la escala, circulación, iluminación y manipulación de objetos vacíos. Los controles de cultivo que aparecen en la tabla corresponden a los tramos posteriores.

| ID | Tarea | Prueba concreta |
| --- | --- | --- |
| INV-01 | Definir el archivo de medidas del nivel | Genera 80,64 m² de salón y 115,20 m² de fondo con el vano correcto. |
| INV-02 | Aislar cámara, paso y colisiones de origen | La velocidad recorrida en diez segundos coincide a 30, 60 y 120 FPS con tolerancia de 2 %. |
| INV-03 | Montar vidrios, sol y sombras | Desde la vereda se ve el fondo. En las pruebas solares la sombra cambia de lado y desaparece al anochecer. |
| INV-04 | Construir mesón, repisa, recipientes e implementos vacíos | Cambiar un macetero de balda, mover la repisa, cancelar y confirmar sin perder su carga. |
| INV-05 | Crear dos instancias de lechuga con variación fija | El mismo archivo guardado reproduce hojas, orientación y edad. |
| INV-06 | Implementar llave, recipiente y vertido medido | Llenar 4 L y verter 0,4 L deja 3,6 L. La suma de destinos coincide. |
| INV-07 | Simular A, B y C con parada de trasplante | A los 150 s de referencia la lechuga espera una intervención. Un minuto extra no la salta. |
| INV-08 | Implementar guardado, recuperación y avance por ausencia | Cerrar a mitad del gesto, volver dos veces y obtener un solo avance. |
| INV-09 | Cotizar una cama mínima y cancelar sin costo | El kit muestra $87.250 y $96.240 con el primer martillo. |
| INV-10 | Probar en manos de una persona ajena a la implementación | Puede explicar qué necesita el brote sin que quien desarrolló la escena se lo diga. |

### Cómo trabajar en cada entrega

**Antes de programar.** Escribir la acción en una frase que se pueda filmar, precisar el estado inicial, elegir el recurso que se consume y dibujar en el plano dónde debe estar la cámara. Preparar un caso normal, un intento inválido, una cancelación y una carga de partida.

**Mientras se construye.** Primero validar la regla de simulación con un dato conocido. Después conectar el gesto y finalmente ajustar el sonido, peso, animación y mensaje. Una tarea no se considera terminada si solo funciona al entrar mediante una consola o si la ilustración promete una interacción inexistente.

**Al revisar.** Guardar una partida corta, un video del recorrido y una tabla con el resultado esperado y observado. Hacer una prueba con ayudas y otra sin ellas. Registrar si el problema fue comprensión, falta de respuesta de la mano, tiempo muerto o una regla injusta. Cambiar una variable de balance por vez.

## 22 Validación

### Estadísticas útiles en el propio juego

| Vista | Indicadores | Decisión que permite |
| --- | --- | --- |
| Mi invernadero | Celdas usadas, listas para traslado, próximas flores, agua disponible y alertas confirmadas | Qué hacer al volver |
| Por especie y lote | Sembradas, nacidas, vigor, tiempo mediano a trasplante, bajas y causas | Cuándo conviene el sobre de selección |
| Luz y agua | DLI recibido, horas por equipo, litros por sección, drenaje y kWh | Si mover el cultivo antes de comprar otra lámpara |
| Vitrina | Exposición, miradas, consultas, rechazos, días sin venta y combinación de maceta | Si cambiar el precio, la presentación o la ubicación |
| Negocio | Ingresos, costos de venta, margen, inversión, caja, anticipos y gastos | Separar dinero ganado de ahorros |
| Barrio y sedes | Compradores que vuelven, recomendaciones acertadas, retiros y plantas en traslado | Qué variedad o servicio falta en cada local |

Definir denominadores. Germinación se calcula sobre intentos cuya ventana de germinación ya cerró. Conversión usa compradores únicos sobre visitantes que entraron durante el mismo periodo, excluyendo transeúntes. Margen bruto es ventas menos costo del producto efectivamente vendido. Mostrar «Aún faltan datos» en vez de un cero engañoso.

### Pruebas de aceptación del producto

| Escenario | Resultado esperado |
| --- | --- |
| Comprar el mesón antes de contestar o contestar tarde | Se conserva la llamada y se entrega una sola caja cuando haya superficie. |
| Elegir discos en vez de saco | Los discos hidratados permiten sembrar. Nadie exige comprar tierra adicional para esa celda. |
| Intentar plantar en cajón vacío, seco o saturado | Explica la acción siguiente, mantiene el cepellón y no consume la planta. |
| Dos plantas de la misma especie bajo distinta luz | La diferencia se aprecia en hojas y en la ficha. Corregir la luz permite recuperar el desarrollo. |
| Cerrar por 15 min, 8 horas y 7 días | Desarrollo hasta la etapa permitida, resumen único y ausencia sin muertes ni pérdidas comerciales. |
| Cambiar el reloj del equipo o abrir dos pestañas | Sin edad negativa ni doble avance. Solo una instancia escribe la partida. |
| Mover el sol de ensayo de mañana a tarde, detenerlo y salir | Cambian las sombras. El jugador camina igual y ningún reloj de cultivo, venta o guardado recibe el salto solar. |
| Sembrar una lechuga y una lavanda juntas en ambiente de referencia | La primera puede salir a los 6 min y la segunda a los 22 con intervenciones inmediatas. No hay control de aceleración en la partida. |
| Cargar al 97,9 % de una pared | La pintura conserva color y cobertura. La siguiente pasada válida al 98 % termina el trabajo. |
| Limpiar solo el interior | El exterior mantiene suciedad y su propia máscara. |
| Introducir un brote en 4 × 4 | Afecta primero a susceptibles cercanas. Aislar y sanear corta el foco. Una carencia no se propaga. |
| Preparar un 3 × 3 con lámparas | Cuatro pares y un extremo simple, sin duplicar energía ni instalar fuera del cajón. |
| Abrir sin tener una planta en venta | Se especifica qué falta. Con una apta se puede inaugurar. |
| Dos clientes quieren la misma maceta | Uno la reserva. El otro compara o se va. Un solo cobro e inventario consistente. |
| Salir durante el pago | El recibo decide si se reanuda el cobro o la despedida. El saldo nunca se acredita dos veces. |
| No abrir un día sin pedidos | Solo hay peatones. Se mantiene el juego de invernadero. |
| Cerrar el juego con un pedido comprometido y regresar en otra jornada | La reserva y el anticipo se conservan. Se acuerda el retiro en una apertura atendida, sin multas por ausencia. |
| Realizar cuatro ampliaciones y recargar | Fondo en X 30,00, nueve módulos de cada lado, cuatro paños de testero, 288 m² totales y paso libre. |
| Mover una planta entre dos locales | Su historial, forma, estado sanitario, maceta y costo existen una sola vez. |
| Agotar caja y semillas | Queda disponible una acción de recuperación sin dinero inicial. |

### Preguntas para una primera ronda con jugadoras y jugadores

Empezar con una ronda cualitativa pequeña de seis a ocho personas, con mayoría de mujeres y experiencias variadas en jardinería y videojuegos. Observar la primera sesión sin conducirla. Volver a abrir la misma partida al día siguiente. Los resultados sirven para detectar fricción, todavía no para afirmar preferencias de toda una audiencia.

| Qué observar | Objetivo provisional | Qué ajustar si falla |
| --- | --- | --- |
| Tiempo hasta la primera siembra | 3–5 min en la ruta guiada | Revisar navegación del carrito y entrega inicial antes de cortar la escena de Cata |
| Tiempo hasta la primera venta | 15–22 min en la ruta recomendada de lechuga | Separar demora biológica, limpieza y búsqueda de comprador. Medir también tiempo hasta la primera etiqueta. |
| Tiempo buscando algo que hacer | Ningún intervalo forzado de más de 90 s | Adelantar repisa, obra o restauración. Conservar la contemplación voluntaria. |
| Comprensión de una señal | Al menos 5 de las primeras 6 personas identifican una causa sencilla y su acción | Mejorar forma, sonido y texto antes de añadir barras |
| Lectura de etapas | Distinguen cotiledón, planta lista para cajón y ejemplar apto para venta | Corregir siluetas, raíces y etiqueta |
| Repetición del gesto | La tercera maceta se siente más fluida que la primera | Reducir pulsaciones y reforzar asistencia por fila |
| Vuelta al día siguiente | La persona reconoce al menos una planta y entiende qué ocurrió sin reconstruir su sesión | Mejorar historial, rasgo propio y resumen |
| Robustez | Cero plantas duplicadas, cobros dobles o pérdidas de progreso en los casos definidos | Bloquear esa entrega y reparar la transición de estado |

**Prueba de carga.** Ensayar el plano de 70 celdas ilustrado, luego 200 ejemplares entre cajones, bandejas y repisas, 12 clientes y los nueve módulos. Por último simular tres sedes con 600 ejemplares totales, de los cuales solo la sede activa requiere representación. Medir percentil 95 de cuadro, memoria, tiempo de guardado y reanudación en frío. Estas cifras son escenarios de ensayo, no límites prometidos.

---

## 23 Referencias

Las guías universitarias, el Centro Internacional de la Papa y la Royal Horticultural Society orientan la fisiología. Sus estaciones y calendarios locales no se trasladan literalmente al clima chileno. Las fichas de fabricantes documentan características de equipos concretos. Las páginas comerciales sirven para comparar formatos y magnitudes, con valores que pueden cambiar. Las referencias de videojuegos orientan preguntas de diseño. El capítulo 19 contiene los vínculos directos al código consultado.

### Botánica y propagación

- **B1** · [University of Minnesota · Inicio de semillas en interior](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/starting-seeds-indoors)
- **B2** · [Penn State · Biología de semilla y plántula](https://extension.psu.edu/seed-and-seedling-biology)
- **B3** · [Centro Internacional de la Papa · Cómo crece la papa](https://cipotato.org/potato/how-potato-grows/)
- **B4** · [Universidad de Wisconsin · Papa de semilla verdadera y trasplantes](https://potatobreeding.cals.wisc.edu/wp-content/uploads/sites/1430/2025/04/Potato-Breeding-Report-2024.pdf#page=4)
- **B5** · [University of Minnesota · Cultivo de papa y aporca](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-potatoes)
- **B6** · [University of Minnesota · Lechugas](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-lettuce-endive-and-radicchio)
- **B7** · [University of Minnesota · Tomates](https://es.extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-tomatoes)
- **B8** · [Royal Horticultural Society · Lavandas](https://www.rhs.org.uk/plants/lavender/growing-guide/)
- **B9** · [University of Minnesota · Tagetes](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/marigolds)
- **B10** · [RHS · Echeveria elegans](https://www.rhs.org.uk/plants/6226/echeveria-elegans/details)
- **B11** · [Terropia · Siembra superficial de Echeveria, referencia secundaria](https://terropia.com/docs/flowers/echeveria)
- **B12** · [University of Maryland · Suelos para bancales](https://extension.umd.edu/resource/soil-fill-raised-beds)
- **B13** · [University of Maryland · Huerto en contenedores](https://extension.umd.edu/sites/extension.umd.edu/files/2021-04/Gardening%20101.pdf#page=14)

### Luz y tecnología de cultivo

- **L1** · [Virginia Tech · DLI, unidades y rangos por cultivo](https://www.pubs.ext.vt.edu/content/dam/pubs_ext_vt_edu/spes/spes-720/SPES-720.pdf#page=3)
- **L2** · [University of Minnesota · Luz en interior](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/lighting-for-indoor-plants)
- **L3** · [SANSI · Ampolleta BR30 de 36 W](https://www.sansiled.com/collections/led-lightings/products/br30-36w-led-grow-light-bulb)
- **L4** · [Lumatek · ATS200W Pro](https://lumatek-lighting.com/products/ats200w-pro)
- **L5** · [Michigan State · Eficacia de luminarias y referencias de sodio](https://www.canr.msu.edu/floriculture/uploads/files/updateefficacy.pdf#page=1)
- **L6** · [Rutgers · Componentes de lámparas de sodio convencionales](https://cait.rutgers.edu/wp-content/uploads/2018/05/fhwa-nj-2005-029.pdf#page=34)

### Sanidad y nutrición

- **S1** · [University of Minnesota · Insectos en plantas de interior](https://extension.umn.edu/garden-and-home/yard-and-garden/yard-and-garden-insects/insects-on-indoor-plants)
- **S2** · [University of Minnesota · Oídio y susceptibilidad](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-minnesota/yard-and-garden-problems/powdery-mildew-flower-garden)
- **S3** · [Penn State · Síntomas de nutrición, referencia de fisiología](https://extension.psu.edu/hydroponics-systems-and-principles-of-plant-nutrition-essential-nutrients-function-deficiency-and-excess)
- **S4** · [SAG Chile · Registro, etiquetas y hojas de seguridad](https://www.sag.gob.cl/ambitos-de-accion/listado-de-plaguicidas-autorizados-prohibidos-restringidos-y-cancelados-etiquetas-y-hds)

### Muestra comercial chilena

- **C1** · [TMQ · Mesón de 120 × 60 cm](https://www.tmqmaquinarias.cl/producto/meson-de-trabajo-1-20x0-60/)
- **C2** · [Almácigo · Bandeja biodegradable](https://almacigo.cl/producto/bandeja-almaciguera-biodegradable-10-cavidades/)
- **C3** · [La Nave Espacial · Disco de turba](https://lanaveespacial.cl/producto/jiffy-pellet-jiffy-7-42x8-mm/)
- **C4** · [Sodimac Chile · Mezcla de almácigos](https://www.sodimac.cl/sodimac-cl/articulo/115579564/Sustrato-Almacigos-10-l/115579579)
- **C5** · [De Raíz · Mezcla de huerto](https://www.deraizchile.cl/products/nuevo-sustrato-para-huerto-40l)
- **C6** · [Huertos Alma · Sustrato de 40 L](https://huertosalma.cl/producto/sustrato-premium-desinfectado-40-lts/)
- **C7** · [Sodimac Chile · Pino dimensionado](https://www.sodimac.cl/sodimac-cl/articulo/110300435/1-x-6-x-3%2C20-m-Pino-dimensionado-verde/110300436)
- **C8** · [Easy Chile · Semillas de hortalizas](https://www.easy.cl/search/semillas?page=2)
- **C9** · [Vivero Providencia · Macetero PP](https://viveroprovidencia.cl/productos/macetero-blanco)
- **C10** · [Sodimac Empresas · Abonos y fertilizantes](https://empresas.sodimac.cl/sodimac-cl/category/CATG10522/Eco-Jardin?f.product.brandName=anasac)
- **C11** · [CreaPlantas · Lavanda](https://creaplantas.cl/producto/lavanda-inglesa-globosa-03-mts/)
- **C12** · [Mercado Libre Chile · Macetero cerámico con plato](https://www.mercadolibre.cl/macetero-maceta-ceramica-blanco-plato-blanco/up/MLCU3831768900?picker=true)

### Referentes de diseño

- **G1** · [Garden Life · Cuidado y variación del jardín](https://store.steampowered.com/app/1915380/Garden_Life_A_Cozy_Simulator/)
- **G2** · [Botany Manor · Observación y pistas](https://store.steampowered.com/app/1425350)
- **G3** · [PowerWash Simulator · Limpieza y respuesta de superficie](https://store.steampowered.com/app/1290000/PowerWash_Simulator/)
- **G4** · [Strange Horticulture · Identificación y consulta de clientes](https://store.steampowered.com/app/1574580/Strange_Horticultural/)

## 24 Decisiones

### Qué considero parte de la identidad desde el primer día

- Cultivar con las manos, mirar de cerca y poder reconocer un ejemplar cuando sale de la tienda.
- Una florería chilena de dos ambientes, construida sobre el lenguaje 3D de Q-Express, con una economía en pesos, personajes de barrio y una hermana que acompaña sin apurar.
- Seis rutas iniciales de aprendizaje y dos placeres distintos al completar un ciclo, entregar una planta viva o descubrir una cosecha.
- Crecimiento individual durante el juego y al salir. La vida fuera de la pantalla merece respeto.
- Recuperar el frente del negocio mientras avanza el fondo. Decidir cuándo abrir y qué tipo de florería construir.

### Qué conviene dejar ajustable

| Propuesta actual | Motivo | Cómo resolverla con la primera prueba |
| --- | --- | --- |
| *Fuera de oficina*, *Segunda Hoja*, Cata, Rama y Clavo y Miga de Monte | Una voz propia que une trabajo, familia y humor | Leer el diálogo en voz alta y probar el título con la primera escena |
| 195,84 m² y cuatro ampliaciones | Mantener el plano y reducir desplazamientos | Cronometrar un viaje con la regadera y otro con un macetero grande |
| Día de 48 min a ritmo fijo, plantas de 6 a 22 min para venta joven y ocho horas de ausencia protegida | Dejar que el jugador elija en qué ocupar su atención | Comprobar si la primera siembra entusiasma, si el tiempo de cuidado se entiende y si los ejemplares baratos se venden con facilidad |
| Apertura con una planta sana, dos libros y seis especies aprendibles por separado | Evitar que la planta más lenta bloquee el comercio | Hacer una partida solo con lechuga y otra empezando por la echeveria |
| $12 millones, fondos movibles y kits calculados por volumen | Sostener precios chilenos y decisiones de inversión | Revisar la primera semana de caja y si las ventas cambian decisiones |
| Primera versión individual para navegador | Aprovechar la experiencia y herramientas de Q-Express | Validar el recorrido completo antes de definir otras plataformas o modos |

### Última imagen del primer tramo

La primera venta ya se pagó. Desde el invernadero se oye el resorte de la puerta. Al levantar la vista, por los dos vidrios que acabas de limpiar, alcanzas a ver a la clienta que se va con la planta. La lleva levemente inclinada para que la hoja más larga no se doble contra el abrigo.

Vuelves al mesón. En la celda de al lado acaba de aparecer otra hoja.

