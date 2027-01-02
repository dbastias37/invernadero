# Invernadero

Una antigua florería de barrio, dos puertas y una mesa bajo un techo de vidrio. En **Invernadero**, el simulador de jardinería de María Paz y Diego, cada tienda da nombre a su campaña.

La demo de navegador y Windows recorre el primer capítulo con 20 especies. Después de la primera venta y la foto para Cata, puedes seguir cultivando, podando y atendiendo en tu florería sin límite de días. La Placita, Pasaje Claro y el resto del catálogo forman parte del juego completo.

**[Descargar Invernadero para Windows x64 · ZIP de 25,2 MB](https://raw.githubusercontent.com/dbastias37/invernadero/main/descargas/Invernadero-Windows-x64.zip)**

1. Extrae el ZIP y abre **Invernadero.exe**.
2. Pulsa **Actualizar y jugar** para abrir la última versión de `main`. Si estás sin conexión, pulsa **Jugar** para usar la copia incluida o la última que descargaste.
3. En **Campañas**, elige un espacio libre y selecciona **Nueva campaña**. Pulsa **F8** para volver al launcher.

Necesitas Windows 10 u 11 de 64 bits y Edge o Chrome con WebGL 2. Puedes descargar y jugar sin cuenta de GitHub. El ejecutable se distribuye sin firma digital.

![La florería Jardín de Cata el día de la apertura](capturas/web/floreria.webp)

**Mouse en PC** · Al entrar a jugar con el mouse, permite que el navegador capture el puntero. Los paneles usan una flecha interna. Ciérralos para volver a mirar sin otro clic. Para pausar manteniendo la captura, usa **P**. **Esc** o cambiar de ventana pueden liberarla. Si ocurre, pulsa **Volver al juego** o haz clic dentro del juego. Si el navegador no permite la captura, mantén el clic y arrastra para mirar.

**Ayudas en PC** · La flecha indica por qué puerta pasar y dónde está el siguiente objetivo. Al apuntar a una tarea, el mouse destaca el botón y muestra el gesto. Mantén el clic para llenar o regar, arrastra de lado para alisar y hacia arriba para levantar el cepellón o sacar una boleta. Mantén **H** para consultar la guía y el plano. En **Configuración → Imagen e interfaz** puedes reducir el movimiento u ocultar las ayudas.

**Etiquetas de cultivo** · Apunta al tallo, las hojas o la flor para ver la etapa, la vida y el estrés de la planta. Mira la tierra de la misma maceta para consultar el riego y los nutrientes. Al retirar la mira, la etiqueta se guarda.

**Vitrinas** · Desde la vereda, mira un vidrio lateral con las manos libres y pulsa **E**. Usa las flechas para probar diseños en ambas vitrinas. Empiezas con diez y desbloqueas ocho por nivel hasta llegar a cincuenta. En **Dibujar**, cada trazo se refleja en las cuatro esquinas. Pulsa **E** para guardar o **Esc** para cancelar.

## Portada y demo online

La [portada](index.html) presenta a Amiga, el cultivo y la vida de la tienda. Puedes ampliar las [capturas del juego](capturas/web/) y recorrerlas con las flechas o deslizando la imagen. La demo se carga al elegir jugar y el launcher se descarga directamente. Próximamente en Steam.

Para probar la versión de `main`, usa Node.js 20 o posterior y ejecuta estos comandos desde la raíz del repositorio.

```sh
npm run build:web
python3 -m http.server 8080 --bind 127.0.0.1 --directory exportar/web
```

Abre [localhost:8080](http://localhost:8080/). El empaquetado usa el juego ya compilado y el ZIP de Windows del repositorio, sin instalar dependencias. Si cambiaste el código del juego, ejecuta antes `npm ci` y `npm run build`.

Para un alojamiento estático, usa `npm run build:web` y publica **solo `exportar/web/`**. La única página es `index.html`. Al pulsar **Jugar demo online**, la web descarga `demo.bin` y abre el juego en la misma pestaña. Sirve ese archivo como binario normal, sin agregar manualmente una cabecera `Content-Encoding: gzip`. La portada incluye la guía de actualización y el ZIP se descarga desde el mismo sitio.

Las rutas de desarrollo, las pruebas y los otros HTML quedan fuera del sitio. Esto no cambia el acceso al repositorio público. Conserva `dist/index.html` para el launcher y Taller de Juegos.

## Jugar en el navegador

Descarga [Invernadero.html](jugar/Invernadero.html) con **Download raw file** y ábrelo con doble clic en Chrome o Edge de escritorio con WebGL 2. Incluye la escena, las plantas, el sonido y el código. Se puede jugar sin conexión. **Campañas → Nueva campaña** inicia la historia en el espacio libre que elijas. El recorrido libre sirve para practicar sin tocar la partida.

En la campaña encarnas a quien acaba de dejar la oficina. Elige el nombre y la tipografía de la florería. Luego crea a tu jardinera o jardinero. El perchero con el delantal y el sombrero, junto al escritorio, te deja volver a probar ropa de trabajo, guantes, pelo, accesorios y rasgos. Las mangas y los guantes se ven en primera persona.

En **Configuración → Imagen e interfaz → Transparencia de brazos** puedes ajustar cuánto se ve a través de las mangas y los guantes. Empiezas con un 25 %. Con 0 % se ven opacos y con 100 % se ocultan. Las herramientas y los objetos que llevas siguen visibles. Puedes cambiarlo desde la pausa y se guarda automáticamente.

En **Configuración → Pantalla** puedes ajustar la resolución 3D desde el inicio o la pausa. Usa las flechas junto a los píxeles para elegir una resolución habitual o mueve la barra entre 50 y 100 %. El juego conserva las proporciones de la ventana y el tamaño del HUD. El límite empieza en 60 FPS. Puedes elegir 30, 45, 60, 75, 90, 120, 144, 165, 240 o **Sin límite**. Activa **Mostrar FPS** para ver los cuadros que entrega tu equipo durante la partida.

En **Pantalla → Filtros de imagen**, prueba **Cine suave** o ajusta por separado el grano de película, el bloom de las luces, el realce de color, la nitidez y la viñeta. **Sin filtros** vuelve a la imagen original. Puedes ver los cambios sobre la escena en pausa. Los filtros empiezan apagados y se guardan en el dispositivo. **Proteger FPS** viene activado y suspende los efectos si baja la fluidez. Se vuelven a aplicar cuando el rendimiento se estabiliza. **Reducir movimiento** deja el grano fijo.

**Mantén H** para leer la guía y ver el plano con tu ubicación. El mesón, el lavadero y las herramientas cambian de posición al moverlos. Las indicaciones de la mira dependen de lo que lleves en la mano y del objeto al que apuntes.

## Mis plantas · Álbum botánico

Entra en **Pausa → Mis plantas** o en **Amigos → Mi perfil → Mis plantas**. Cada campaña tiene su propio álbum, compartido entre sus sucursales. Al madurar una especie por primera vez, se abre su rama en Casa&Jardín y aparece un aviso. Puedes seguir jugando y colocar las pegatinas después.

En **Árbol**, elige una planta para seguir sus conexiones de izquierda a derecha. El recorrido agrupa parientes botánicos y especies que comparten luz o riego. Las seis columnas tienen 6, 15, 32, 61, 88 y 101 especies. Los ocho bonsáis ocupan el nivel 7. La demo conserva 20 plantas de las seis primeras columnas y una ruta hasta los bonsáis.

En **Colección**, busca por nombre, familia o número. El botón **Por pegar** recorre las pegatinas pendientes. Arrastra la ilustración suelta hasta su recuadro o la silueta de la misma planta. Si la sueltas fuera, puedes volver a intentarlo. Con el teclado, selecciona la pegatina con Tab y pulsa Enter para tomarla y otra vez para colocarla. Al cargar una campaña antigua se recuperan las maduraciones registradas en el herbario.

## Amigos, cartas y pasaportes

En una campaña, abre **Pausa → Amigos**. En **Mi perfil** elige tu retrato y tu nombre de jardinero. En **Mis plantas** consulta el origen, los cuidados y la historia de cada ejemplar, incluso al jugar sin conexión. Cada siembra tiene su propio identificador. Un esqueje o un hijuelo mantiene un vínculo con su madre.

La primera versión del correo funciona en el mismo PC. Con Node.js 24 ejecuta `npm run amigos` y abre [Amigos](http://127.0.0.1:8787/#amigos) en dos perfiles de navegador. Con una cuenta puedes compartir tu tarjeta, aceptar invitaciones, intercambiar cartas y regalar plantas por Q-Express. El enlace de perfil es público dentro de esta prueba. Conserva tu clave de acceso en privado.

[Probar con dos cuentas y seguir una planta hasta la entrega](servidor/README.md)

## Banda sonora · Entre dos hojas

En **Configuración → Sonido → Banda sonora** puedes escuchar 14 instrumentales de cuatro minutos. Cada tema conserva su tempo, sus acordes y el fraseo de la partitura. *Desvelo y quietud* ocupa la pista 11 y **Ir a los nocturnos** abre la 12.

Entre las 21:00 y las 07:00, el modo automático alterna *La silla vacía*, *Lluvia en el letrero* y *Aún no amanece*. El cambio de repertorio se hace al terminar el compás. La lluvia favorece el vals. Cada franja mantiene su propia lista de reproducción sin repetir un tema hasta que hayan sonado todos los de esa franja.

Usa **Anterior** y **Siguiente** o las flechas izquierda y derecha para elegir un tema y repetirlo. Con **Modo automático** retomas la selección por escena. **Música anterior** recupera los cinco temas anteriores. Puedes cambiar la selección desde la pausa. Se guarda en las preferencias del dispositivo.

Los 14 temas del disco, incluidos los tres nocturnos, y los cinco temas de **Música anterior** se interpretan sin conexión y sin percusión. Una sola melodía de sintetizador se apoya en acordes sostenidos y un bajo suave. En los descansos de la melodía se escucha el fondo. Los controles de ambiente y efectos siguen siendo independientes.

Para editarla en un secuenciador, ejecuta `node scripts/midi.js` desde la raíz del repositorio. En `exportar/MIDI/` encontrarás un MIDI tipo 1 por tema, tres partes individuales de tipo 0 y una guía de acordes por canción. La melodía, el fondo y el bajo usan los canales 1, 2 y 3. El timbre depende de los instrumentos que elijas en tu programa.

## Misiones diarias

La gema dorada bajo el reloj marca el objetivo actual. Pulsa **Tab** o toca el objetivo en la pantalla táctil para ver el diario completo con el tiempo en pausa. En el diario, el rombo del paso actual tiene un doble contorno. Al completarlo se rellena y el texto queda en negrita. Vuelve al juego con **Tab**, **Esc** o la cruz de la esquina.

La primera jornada te guía desde el correo de Cata hasta la vitrina. Puedes adelantar la restauración mientras crece el almácigo. La lista indica las partes pendientes del salón y qué hace falta para abrir.

Los pedidos y retiros muestran el nombre, la especie o las características, la cantidad y las macetas que faltan. Las ventas se anotan al cobrar la boleta. **Lo más buscado** sugiere qué cultivar para la vitrina y es opcional. Los eventos de la pizarra aparecen el día que corresponden.

### Mensajes de Cata

Después del correo inicial, el globo con **1** sobre el notebook indica que Cata te escribió. Al iniciar sesión, abre la notificación de la esquina inferior derecha o pulsa **I**. Las flechas recorren las mismas misiones del diario. El aviso se borra al leerlo y vuelve al cambiar de día o subir de nivel. El historial conserva las últimas 14 notas, las llamadas y la foto de la primera venta.

Cata revisa el inventario y la demanda. Puede sugerirte una especie recién disponible, localizar una herramienta o avisarte de una oferta de Casa&Jardín. Los enlaces abren la ficha de Plantipedia o el artículo en la tienda. Tú confirmas cada compra. Las seis especies del regalo se venden desde el primer nivel. Para cada una de las demás, la ficha indica qué planta debes llevar a madurez.

Después de la primera venta, Cata puede recomendar tu florería a un vecino si tienes una planta apta del nivel actual. **Agendar mañana** crea un pedido normal en la pizarra, como máximo uno por nivel y sucursal. Puedes moverlo o cancelarlo desde el ventanal.

## Agenda del ventanal

Desde el salón, mira el ventanal que separa la tienda del invernadero. En el local inicial, busca la pizarra blanca a la izquierda de la puerta. Pulsa **E** o haz clic para abrirla. El día 1 corresponde al viernes 1 de enero de 2027. **Hoy** te devuelve a la casilla marcada con «Tú estás aquí». Puedes usar las flechas del teclado para recorrer los días y **Esc** para volver al salón.

Elige una casilla para programar hasta tres citas y un evento especial en la misma fecha. Cada sucursal guarda su propia agenda. Las citas pendientes pasan a la próxima jornada si no alcanzas a atenderlas.

- **Pedido.** Elige la especie y la cantidad. El vecino vendrá cuando abras al público. Si falta la planta, puedes aceptar el encargo y reservarla para otro día.
- **Retiro.** Prepara las macetas y atiende en el mesón. Para abrir solo para retiros, desliza el letrero de la entrada hacia arriba. Usa **Cambiar fecha** para mover una cita pendiente conservando su abono.
- **Rescate vecinal.** Pide el carro de cuidados en **Casa&Jardín → Cuidados**. Una vez recibido, puedes reservar hasta cuatro fechas al mes en esa sucursal. Abre al público el día de la cita. Tres vecinos llegarán uno por uno con sus plantas. En el mesón, mira la maceta y pulsa **E**. Llévala al carro, pulsa **E** en **Rescate** o en **Observación** si está libre y sigue las indicaciones para tratarla. Tras el alta, recógela con **E** y devuélvela con **E** a quien te espera en el mesón. **Q** cancela el traslado. Cada visita trae sus dosis y conserva el turno de ventas. Puedes retomar un tratamiento otro día.
- **Venta nocturna.** Abre al público desde las 19:00 o mantén abierto el local para recibir tres visitas extra.
- **Venta rebajada.** Al abrir al público recibes dos visitas extra. Las macetas tienen un 20 % de descuento en la etiqueta y en caja. Se conserva el precio que fijaste.

Las ventas especiales terminan con el último cliente o cuando terminas la jornada. Si dan las doce mientras atiendes, el cambio de fecha espera al cierre de la tienda.

## Plantipedia

Abre el notebook con **E**, inicia sesión y elige **Plantipedia**, el ícono del libro con un brote. También puedes pulsar **N** desde el escritorio. El índice reúne las 303 fichas, incluidas las plantas que todavía no puedes comprar.

- Busca por nombre, código, familia o pista. Prueba «campana roja» o «interior y poca agua». En **Filtros** puedes combinar las 32 características que usan los clientes.
- En **Por cliente** puedes practicar con seis consultas. Cuando alguien espere una planta en el salón, **Ver pedido** compara sus requisitos con el catálogo y muestra primero las macetas aptas que tienes. Revisa la cantidad, el precio de tu etiqueta y el presupuesto antes de ofrecer el lote.
- Pulsa la foto para verla completa. **Cuidados** usa las medidas del juego y distingue el horario del brote del de la planta adulta. **Cultivo** separa las acciones de la partida de las técnicas de multiplicación en jardinería.
- En **Familia** puedes explorar el orden, la familia, el género y la especie. La acelga y la betarraga, por ejemplo, tienen fichas distintas de *Beta vulgaris*.

La rueda recorre el índice o el artículo según dónde dejes el cursor. **A+** agranda el texto, **/** abre el buscador, **Tab** cambia de sección y **Esc** sale de la vista activa.

Las fotografías funcionan sin conexión. Son referencias de la especie y pueden mostrar una variedad distinta, una flor o la cosecha. **Fuentes** incluye los créditos, las licencias y las lecturas de cada ficha. Solo los enlaces externos necesitan internet.

## La feria en la vereda

En **Tutorial → Practicar la feria** empiezas frente a los dos puestos con una balanza instalada y un pedido de cuatro naranjas. La práctica tiene su propia caja y conserva tu campaña aparte.

En campaña, abre **Notebook → Tienda → Cosecha**. Compra los equipos y abre el despacho en el muelle del salón. Las bandejas llegan junto al muelle y las maderas quedan afuera, al lado de las jardineras.

| Artículo | Precio | Uso |
| --- | ---: | --- |
| Bandeja ventilada | $9.990 | 12 espacios en una cuadrícula de 4 × 3. Se ofrece en carbón, verde hoja, azul, rojo coral, amarillo y ciruela. |
| Mesón inclinado | $54.990 | Dos niveles para encajar bandejas completas. Las bandejas se compran aparte. |
| Puesto de baldes | $99.990 | Cuatro baldes de madera para producto suelto. Atrae más clientes. |

**Armar el puesto.** Apunta a las maderas y pulsa **E**. Mueve el plano por la vereda y deja libre el acceso a la puerta y al frente del puesto. **R** gira, **E** confirma y **Q** cancela. Puedes volver a elegir el lugar hasta el primer golpe. Toma el martillo en Herramientas y arrastra cuatro veces hacia abajo sobre la madera.

**Apilar bandejas de cosecha.** Con una bandeja en las manos, apunta a otra o cerca de su borde. El contorno verde muestra dónde va a encajar. Pulsa **E** para alinear y apilar hasta cinco. Con las manos libres, **E** levanta la bandeja que miras y todas las de encima. Mira la de arriba para sacar solo una. **R** toma la pila completa desde cualquier nivel. Con la pila en las manos, **R** permite girarla, **E** la apoya y **Q** la devuelve a su lugar. Apila la cosecha en la vereda y deja arriba lo que sobresalga del borde. Usa bandejas sueltas para las macetas y el mesón inclinado.

**Llevar macetas.** Apoya la bandeja en plano. Usa **E** para dejar una maceta en la bandeja o retirar la que miras. Con **R** levantas la bandeja junto con sus macetas y plantas. Caben doce pequeñas. Las grandes ocupan más de una posición. Para pasar a alimentos, primero vacía la bandeja.

**Recolectar.** Completa el gesto de cosecha con la bandeja en las manos o usa **E** para pasar una unidad desde el canasto. Separa los productos por especie. **T** toma una pieza, **E** la deposita y **Q** la devuelve. En el mesón inclinado, **E** encaja la bandeja y **R** la recoge. En el puesto de baldes, **E** pasa una unidad y la bandeja sigue en tus manos.

**Vender por kilo.** Tras la primera venta de una planta, pide el módulo lavable y la balanza y móntalos en el mostrador. Abre la tienda con mercadería afuera. Cuando llegue un pedido, mira el producto y pulsa **E** por cada unidad para llenar una bolsa de papel. **R** devuelve una pieza. Entra con la bolsa, pulsa **E** sobre la balanza y otra vez para recogerla. El precio se calcula sobre los gramos netos. Espera al cliente en la caja y tira de la boleta hacia arriba para cobrar. Puedes despedirlo con **3**.

**Frescura y compost.** Cada unidad conserva su peso, origen y edad al cambiar de recipiente. La fruta se mantiene afuera. En el interior pierde frescura seis veces más rápido, incluso en la balanza. Si la fruta se pudre, pulsa **E** en el puesto para separar los descartes. Llévalos al fondo del invernadero y usa **E** sobre la compostera. También puedes llevar el canasto o la bandeja con descartes. Se conservan las unidades sanas. Carga los restos y gira la manivela. La compostera electrónica arranca sola.

## Inspeccionar un cultivo

Deja las manos libres con **Q** y haz un clic breve sobre la planta o la celda sembrada. Puedes empezar desde la primera semilla. En una maceta con dos rosetas, apunta a la que quieras revisar. La jornada se detiene mientras observas.

- Arrastra para rodearla y mirar desde arriba o desde abajo. La rueda acerca o aleja. Mueve el puntero sobre un detalle para ajustar la profundidad de campo y haz clic para centrarlo.
- **Haz** y **Envés** muestran ambas caras. **Tierra** aparta el follaje para ver el sustrato y consultar su humedad, aireación y pH. Vuelve al encuadre inicial con el primer botón o **0**.
- **Indicios** aparece al detectar señales de una plaga o de oídio. Sal para limpiar las hojas con un arrastre o confirmar el diagnóstico con la sonda. Inspeccionar no aplica tratamientos ni suma controles de alta.
- Para volver a la tienda, usa el clic derecho, **Esc** o **Salir**. En pantalla táctil, toca una planta, arrastra con un dedo y amplía con dos.

## Podar para recuperar o dar forma

En la rueda elige **Cuidados → Tijeras de poda**, apunta a una planta o a la bandeja de Rescate y pulsa **E**. Arrastra para girar y usa la rueda para acercarte. Haz clic sobre una pieza o recorre las hojas con las flechas. La marca indica el corte y el color durazno señala lo que se desprenderá. Confirma con **E** o **Cortar**, suelta con **Q** y sal con **Esc** o clic derecho.

- **Localizar daño** recorre las hojas secas, marrones y amarillas. Retirarlas puede recuperar hasta 6, 4 y 2 puntos de salud respectivamente, con un máximo de 12 por ejemplar. En un rescate vecinal sigue el diagnóstico, el tratamiento y los controles del carro.
- **Poda de forma** permite quitar piezas sanas. La planta conserva los cortes al crecer, cambiar de maceta y cargar la campaña. Deja siempre al menos una pieza.
- En las colgantes puedes elegir **Hojas** o **Tramos**. Al cortar por nudo se retiran también las ramas que dependen de ese tramo. El rebrote sigue el tiempo de cultivo.

## Taller de bonsáis

La primera planta que madure en el nivel 6 abre la última rama del álbum. En **Casa&Jardín → Bonsáis** puedes elegir entre ocho especies, cada una como plantón o árbol preformado. Todos vienen con maceta. Coloca el árbol y completa tres ciclos de cultivo con al menos 60 % de vigor y 20 % de humedad al final de cada uno para ganar su pegatina. En **Materiales** encontrarás alambre, mezclas, piedras, musgo, abono y un kit reutilizable para trasplantar.

1. Recibe el pedido de Q-Express y abre la caja. Elige el ejemplar en **Rueda → Bonsáis** y colócalo en una superficie libre.
2. Apunta al árbol y pulsa **E** con las manos libres o con las tijeras. En **Poda** selecciona una rama, una ramilla o el punto de corte. Una rama de sacrificio acelera el engrosamiento del tronco.
3. En **Guiar** prueba la curva y confirma el alambrado. Cada bobina alcanza para ocho ramas. Revisa el aviso de retirada para evitar marcas.
4. En **Maceta** puedes trasplantar, trabajar las raíces y componer el paisaje. La maceta anterior vuelve a la bodega. En **Cuidados** consulta la estación y las necesidades del árbol.
5. Vuelve con **Esc**. Para regar usa la regadera, el balde o el pulverizador del invernadero. Cada día de cultivo de la campaña representa un mes para los bonsáis colocados.

En modo automático, el taller alterna cuatro instrumentales originales sin batería. *Bajo el arce* y *Bosque de cedros* tienen inspiración japonesa tradicional. *Último andén* y *Faroles de verano* combinan jazz y city pop. El selector permite volver a la banda de la campaña. Se respetan los ajustes de volumen y silencio.

## El escritorio y los libros

Mira el notebook y pulsa **E**. El primer correo de la campaña se abre directamente. Cuando vuelvas al equipo, elige **Iniciar sesión** o pulsa **Enter**. El escritorio toma el nombre de tu personaje. Las aplicaciones funcionan sin internet y no piden una contraseña.

| Atajo en el notebook | Aplicación |
| --- | --- |
| W | Casa&Jardín, con buscador, comparación en 3D, cesta y entregas |
| M | Correo, invitaciones, portadas, reseñas y respuesta automática |
| I | Mensajes de Cata, tareas de hoy e historial |
| N | Plantipedia desde el escritorio |
| P | Mascotas y pedidos de Bigotes |
| L | Sucursales, ausencia y balance |
| G | Mis archivos y partida de muestra |

Usa la barra inferior para alternar entre aplicaciones. El botón central de la barra de título cambia el tamaño de la ventana. Cuando esté reducida, puedes arrastrarla por el título. Si minimizas Correo o Mensajes, vuelves a la carta o a la página del historial que estabas leyendo. Pulsa **Esc** desde el escritorio para salir del notebook.

En **Mensajes**, usa las flechas de **Hoy** para recorrer las tareas de Cata. En **Historial** puedes releer las notas y ver los recuerdos. Cuando tengas la foto de Amiga, abre **Correo → Redactar** para revisar el mensaje y su adjunto antes de enviarlo.

Tras abrir la caja de Cata, **N** abre la guía de bolsillo y **B** el herbario. Pulsa la estrella de una ficha para volver a encontrarla en **Mis fichas**. Los marcadores se guardan en el dispositivo para esa campaña. En **Raíces**, recorre el crecimiento y arrastra la ilustración para girarla.

## La rueda de herramientas

Gira la rueda hacia arriba para avanzar a la derecha y hacia abajo para ir a la izquierda. Luego mantén el botón izquierdo o central y arrastra en vertical para cambiar de categoría. Un clic izquierdo corto elige el implemento. También puedes usar las flechas y confirmar con **Enter**. **Q** cierra la rueda o devuelve el objeto si ya está en la mano.

En **Siembra**, elige **Colgar semillero** y apunta a una pared lateral del invernadero. Pulsa **E** para fijarlo o **Q** para cancelar. Puedes devolverlo a la repisa desde la misma categoría. Sus dos niveles muestran hasta 16 variedades. Apunta a un sobre y pulsa **E** para tomarlo.

La rueda reúne los útiles del local, el taller y los insumos recibidos. Al elegir otro, el anterior regresa a su lugar. Las categorías de siembra, cuidados, iluminación y biblioteca aparecen cuando tienen elementos disponibles. Para cambiar de herramienta mientras ajustas precios, iluminación, cámara, rodillo o tratamientos, abre la rueda con el botón central. **Mayús + rueda** regula la distancia del objeto.

## Tiempo y crecimiento

La jornada alterna entre cielo despejado, nubes parciales, garúa costera, lluvia y tormenta. Bajo nubosidad parcial, el paso de una nube puede reducir un 35 % la luz solar directa. El fotómetro y los cultivos registran esa variación. Las lámparas conservan su potencia. Con lluvia o tormenta puede aparecer una gotera bajo el techo de vidrio. El charco desaparece al secarse. La puerta entre el salón y el invernadero queda a cubierto aunque esté abierta. Las macetas siguen necesitando riego.

**Reparar una gotera**. Retira el balde, elige la escalera telescópica en Herramientas y apunta al piso bajo la gotera. Pulsa **E** para desplegarla y otra vez frente a los peldaños para subir. Con **G** toma la pistola de silicona. Arrastra con el clic izquierdo por la línea oscura hasta cubrirla entera. En pantalla táctil usa **T** y traza con el dedo. Puedes empezar por cualquier extremo, soltar y retomar el trabajo. La campaña guarda los tramos cubiertos. Al completar el sello se corta la gotera y queda protegido el vidrio durante las próximas seis lluvias. Baja con **E**.

Las hojas, flores y tallos crecen entre dos mediciones del vivero. Las plantas conservan la misma variedad, edad, humedad y órganos cosechados al cambiar de lugar.

## Ensayo de la cuarta jornada

Tras cerrar el correo inicial, mira el notebook y pulsa **E**. En **G · Archivo** elige **Probar el día 4** y **Confirmar carga**. Cuando se recargue el juego, vuelve al mismo espacio en **Campañas**. Encontrarás la florería reparada, seis cultivos maduros, dos macetas y el goteo instalado. Puedes probar la primera ampliación y visitar los otros barrios.

El ensayo usa su propia licencia. En **Archivo** puedes **Volver a la anterior** para recuperar la campaña previa. **Guardar una copia** descarga un archivo JSON con las sedes y las miniaturas del álbum. Los JPG en alta resolución se descargan por separado desde el álbum. Para restaurarlo, usa **Abrir una copia**, revisa la florería y el día y confirma la carga. Deja espacio libre en el almacenamiento del navegador.

## El último pendiente

1. Lee el mensaje automático del notebook. **R** cambia la despedida. **Enter** lo guarda. Al cerrarlo, mueve el mouse para mirar alrededor.
2. Acércate al notebook y pulsa **E**. En Casa&Jardín, **A** agrega el mesón negro, la bandeja y el saco de sustrato de uso ilimitado. Con **D** cambia el pedido inicial a doce discos de turba. También puedes armarlo por separado. **Enter** confirma el despacho. Partes con $12.000.000 CLP. Los tres artículos cuestan $181.480 en total.
3. Contesta a Cata con **1** o **2**. Puedes seguir comprando mientras hablan. El notebook conserva los mensajes y los recibos.
4. Abre el pedido de **Q-Express** en la vereda. Entra al invernadero para desplegar el plano del mesón y apunta al piso. **R** lo gira en cuartos de vuelta. El rojo indica que necesitas otra ubicación. Deja libre el frente del lavadero, las puertas y los pasillos. Cuando el plano esté azul, pulsa **E** para instalarlo y seguir con las demás tareas.
5. Con el equipo inicial reunido y la llamada resuelta, busca el paquete de Cata en la vereda. Reconocerás la guía de Concepción. Llévalo al invernadero y déjalo en el mesón negro con **E**. Arrastra para cortar la cinta, abrir las cuatro solapas, levantar el papel y sacar el regalo. Puedes volver a la caja si te interrumpen.

Si pediste discos, busca la caja **Asanac** en la repisa superior del fondo o elige **Turba** en **Siembra**. Haz clic en la caja, tira de la cinta hacia abajo y abre las solapas hacia la izquierda y la derecha. Haz clic para tomar discos o pulsa **Q** para guardar la caja abierta. Para moverla, apunta a la caja y pulsa **E**. Usa **R** para girarla y **E** para dejarla. Cada caja conserva su ubicación y la cantidad de discos que quedan.

## Comprar y recibir pedidos

La **pizarra de pedidos** cuelga del riel en la pared de vidrio del fondo del invernadero. En campaña, mírala con las manos libres y pulsa **E** para ampliar la lista. Usa las flechas o los botones para cambiar de página. **Esc** cierra la lectura. Con la vista normal, mantén el clic y arrastra la pizarra hacia los lados o en altura. El juego guarda la posición en cada sucursal. El riel acompaña al edificio cuando lo amplías.

La pizarra muestra la visita en curso, los retiros, las reservas con abono y los insumos de Casa&Jardín. Cuando llegue el camión, retira la caja en la vereda. La libreta del mostrador sigue disponible para revisar la demanda y los precios.

Abre **Tienda** en el notebook. En la portada de **Casa&Jardín**, pasa el cursor por los signos **+** para ver cada nombre y precio. Pulsa uno para abrir su ficha. El corazón guarda favoritos de la campaña en este dispositivo. Puedes regresar a la portada pulsando el logo.

**Oferta del día** cambia con cada jornada del juego. **Esta semana** mantiene su selección durante siete días. Hay 48 promociones diarias y 16 semanales que rotan en distinto orden por campaña. Volver a abrir una partida conserva la selección. Cada oferta indica sus productos, duración y cantidades. En una promoción de segunda unidad, la tienda ordena los artículos participantes de mayor a menor precio y descuenta el más barato de cada pareja. El resumen muestra el ahorro y **Mis pedidos** conserva lo pagado para las devoluciones.

Elige un artículo y arrastra el modelo para girarlo. **F** alterna entre la vista 3D y la foto. Prueba el zoom, compara dos artículos o mira cómo queda tu planta en una maceta.

Cada pedido admite hasta **8 artículos**. La cesta se abre al llenarse o al pulsar **C**. Revisa el total y pulsa **Confirmar pedido** o **Enter**. La tienda vuelve al mismo catálogo con el saldo actualizado. Los artículos que desmarcaste quedan en la cesta para otro pedido. Puedes hacer otro pedido enseguida. Cuando termines, pulsa **Esc** para salir del notebook.

Q-Express deja los pedidos en la vereda. Los artículos con distintos plazos llegan en cajas separadas. Mira la caja con las manos libres. Haz cuatro arrastres, soltando entre uno y otro. Baja la cinta, abre la solapa izquierda hacia la izquierda y la derecha hacia la derecha, y levanta el contenido. Se cobra al comprar. Si interrumpes la apertura, los pasos terminados se conservan.

Para **devolver una caja intacta**, arrástrala hacia arriba antes de quitar la cinta. Suelta y arrastra a la izquierda para confirmar la devolución de todo el paquete o hacia abajo para cancelarla.

## Del primer sobre a la vitrina

Si partiste con discos, toma la caja verde del centro de la repisa superior. Arrastra hacia abajo en una celda para dejar un disco, suelta la caja y humedécelo con el aspersor hasta que se hinche. La celda ya admite una semilla.

1. Busca el saco en la parte baja de la repisa del invernadero. Tira del hilo con clic y arrastre. Toma el saco, apunta a una celda y mantén el clic para verter. La tierra que cae queda en el recipiente.
2. Devuelve el saco con **Q**. Arrastra la palma por el montículo. Toma un sobre de la repisa y mantén el clic sobre la mezcla nivelada para sembrar. Comienza con lechuga si quieres ver los primeros cambios pronto.
3. Guarda el sobre. Toma el aspersor y riega apuntando a la celda. La regadera parte vacía. Para cargarla, mantén el clic sobre el lavadero. Apunta al tallo, las hojas o la flor para ver la etapa, el tiempo estimado, la vida y el estrés. Mira la tierra para consultar el riego, la humedad ideal y las reservas de nitrógeno, fósforo, potasio y micronutrientes. La ficha cambia sin hacer clic. El clic sigue abriendo la inspección.
4. En **Herramientas**, elige **Plano azul** o **Dos planos enrollados**. Pulsa **T** para el cajón de 3 × 2, apunta a un espacio libre y guarda con **E**. Compra el kit en **Notebook → Insumos**. Si lo compraste primero, verás el plano al abrir el envío en el muelle. Arrastra de lado sobre el plano con las manos libres. Usa el martillo del escritorio para montar el cajón en seis pasos, soltando el clic entre pasadas. Llena y alisa un sector con la mezcla del kit.
5. Con la pala, rodea y levanta el cepellón de la bandeja. Apunta al sector preparado y mantenlo hasta asentar el brote. Tras el establecimiento, repite el gesto para enmacetar. El ejemplar conserva su identidad. Si aparecen insectos, deja la herramienta y revisa las hojas con un arrastre.
6. Apunta a la planta sana y arraigada, pulsa **T**, ajusta el precio con la rueda y arrastra de lado para anudar la etiqueta. Lleva la maceta a una vitrina, isla o repisa del salón. Puedes comparar precios, demanda y retiros pasando las hojas de la libreta del mostrador.

Las **jardineras de tres espacios** comparten 9 L de sustrato. Apunta con el saco a la izquierda, al centro o a la derecha y mantén el clic. Si sueltas el botón, puedes continuar desde cualquier punto. Devuelve el saco con **Q** y alisa toda la superficie con un arrastre o un toque en el celular. Puedes plantar en uno, dos o tres espacios y regarlos por separado. Las macetas colgantes del panel se preparan aparte.

Para comparar los tres vertidos en 3D, ejecuta `node scripts/estudio-llenado.js` y abre `dist/Invernadero_Llenado_3D.html`.

En la tienda del notebook puedes comprar **fibra de coco**, **urea** y **vermiculita**. Tras recibir el pedido, elige el saco en **Siembra** y mantén el clic sobre tierra nivelada o una planta sana. La fibra mejora la aireación, la urea aporta nitrógeno y la vermiculita ayuda a retener agua.

## Riego 2.0

Mantén el clic sobre el sustrato o las hojas para regar. El atomizador de 1 L proyecta microgotas en abanico. La regadera de 4 L reparte el agua por 39 orificios y el balde de 10 L vierte por el borde. A medida que baja el nivel, disminuyen el caudal y la velocidad de salida. El riego se detiene cuando sueltas el botón, se agota el agua o la planta alcanza su límite de humedad.

**[Regador 2.0 · Estudio 3D](jugar/Invernadero_Regador_2.0.html)**. Descarga el HTML y ábrelo sin conexión. En **Roseta** puedes separar y volver a encajar la boquilla. En **Asa** puedes ver cómo se cierra la mano. Ajusta el agua con el deslizador y pulsa **Probar riego** para ver la lluvia. Tras instalar las dependencias, puedes regenerar el estudio con `node scripts/visor-regador.js`.

Para recargar, mantén el clic sobre el lavadero. El recipiente se coloca bajo la llave y el atomizador se abre automáticamente. Puedes soltar antes de llenarlo y conservar la cantidad recibida. Para probar los gestos en cámara lenta, abre el **Mesón de práctica** con **F** en el recorrido libre.

## El jardín exterior

Los árboles y los arbustos del patio se mecen con el viento. Las flores despliegan los pétalos al salir el sol y vuelven a cerrarse al anochecer. Los chubascos afectan al movimiento del follaje y la iluminación exterior. Las plantas del invernadero siguen necesitando su propio riego. Para ver el ciclo en el recorrido libre, pulsa **T**, luego **3** al mediodía o **5** de noche. Con **T** regresas al reloj normal.

## Abrir la florería

Pulsa **E** frente a la puerta **Solo personal** para entrar al cuarto de servicio. Ahí encontrarás el taller con los útiles y la pintura. También puedes equipar herramientas desde la rueda. Mira el cartel de la fachada para saber qué te falta. Puedes alternar las obras con el cultivo.

- Guarda la escoba con **Q**, apunta a la base de la isla central y mantén **E**. Desplázala un metro con **WASD** y pulsa **E** para dejarla. Vuelve a elegir la escoba en **Taller** y barre donde estaba la isla.
- Barre el piso del salón y la vereda frente a las vitrinas y la puerta. Apunta al suelo cerca de tus pies y arrastra el botón izquierdo hacia la izquierda. En pantalla táctil, desliza desde **Usar**. Mueve el mouse o el dedo arriba y abajo para corregir la profundidad. Una pasada puede cruzar varias zonas.
- Las cerdas juntan la tierra y las hojas. Al soltar, la escoba empuja los restos a la pala y vuelve levantada. La partida recuerda qué recogiste. En **Tab** puedes consultar el avance del salón y del frontis. Cada uno se da por barrido al **98 %**.
- Al terminar aparece la bolsa de hojas junto a la entrada. Guarda la escoba con **Q** y arrastra sobre las macetas rotas para embolsar la greda. Lleva las bolsas a los compartimentos de hojas y restos del **basurero interior, al fondo del invernadero**.
- **Tutorial → Practicar compost** permite probar la compostera de madera en una sesión independiente de reposo breve (8 segundos). En campaña, la guía de la primera tanda aparece en **Tab** y junto a la estación. Consulta [Compostaje 2.0](#compostaje-20) para comparar los tres equipos.
- Usa la llave para retirar los tablones y ajustar vidrios, vitrinas y caja. Apunta al vidrio y pulsa **E**. La botella rocía dos veces y la plumilla vuelve a tu mano. Arrastra de lado a lado para limpiar cada cara. En las puertas, elige la plumilla en la rueda antes de pulsar **E** para que no se abran.
- Carga el rodillo en uno de los 26 tarros del cuarto de servicio. Con la rueda elige mate, satinado o uno de los diez diseños de papel tapiz. Pinta ambas paredes del salón y sal a la vereda para pintar los cuatro pilares. Cada superficie guarda lo que llevas hecho. La pintura se completa al 96 % y los cristales al 98 %. Cambiar el acabado de una superficie ya pintada cuesta $1.900.
- Desde la vereda, con las manos libres, apunta a un toldo o faro y pulsa **E**. Prueba los diseños con **←** y **→**. Confirma la pareja con **E** o cancela con **Esc**.
- En **Decoración** de la rueda, elige un cuadro y apunta a una pared lateral para colgarlo con **E**. Para cambiarlo de sitio vuelve a pulsar **E**. También puedes instalar dos repisas en el suelo con **E** y girarlas con **R**. Admiten macetas en sus distintos niveles.
- Compra el cuadro botánico o el jarrón en el notebook. Abre el envío, toma la pieza en el taller, busca un espacio libre en el piso del salón y arrastra hacia abajo para desplegar el soporte. Tras la primera venta puedes exhibir una lámina de Miga de Monte. Recibirás una sola muestra de 10 L.
- Deja libre la ruta desde la entrada hasta la caja. Con al menos una planta apta y etiquetada, gira de lado el letrero del ventanal para inaugurar.

## Compostaje 2.0

![Composteras de madera, plástico y electrónica con sus tapas abiertas](capturas/composteras.webp)

En el notebook, abre **Casa&Jardín → Equipos** y elige una compostera. Cada local tiene una base junto al basurero del fondo. Puedes empezar por cualquier modelo y después subir de nivel. El equipo cambia al abrir la caja de Q-Express. Si una tanda ya estaba madurando, conserva su plazo y sus nutrientes.

| Nivel | Modelo | Precio de lista | Tiempo por 3 L | Inicio |
| --- | --- | ---: | ---: | --- |
| 1 | Madera | $42.990 | 3 min | Manivela |
| 2 | Plástico | $79.990 | 90 s | Manivela |
| 3 | Electrónica | $169.990 | 45 s | Automático |

1. Lleva la bolsa de hojas o usa restos de poda, cosecha o feria. La greda va al basurero.
2. Arrastra hacia abajo para cargar. En los dos primeros modelos, arrastra de lado para airear la mezcla.
3. Sigue trabajando mientras madura. Al apuntar a la compostera verás una barra verde sin números. Cuando esté llena, tira hacia abajo para retirar el cajón.
4. El saco mezcla el compost con la tierra a medida que la viertes. Cada tanda aporta nutrientes a los próximos 3 L, incluso con el saco ilimitado. La electrónica entrega compost enriquecido con más nitrógeno, fósforo, potasio y micronutrientes. Si juntas ambos tipos, se usa primero el enriquecido.

## Conversar y cobrar

Puedes responder en cuanto el vecino entre y se acerque. **1** pregunta por sus necesidades, **2** propone una planta o un encargo y **3** permite despedirse sin vender. Señala la maceta que quieras mostrar. Si te hacen una contraoferta, puedes aceptarla, buscar otra opción o rechazarla. Las respuestas disponibles se muestran durante la conversación.

Tras el acuerdo, lleva las macetas al mostrador y espera a que llegue la persona. Mira la registradora y arrastra la boleta hacia arriba. El cobro y la salida de los ejemplares quedan registrados juntos. Cata vuelve a escribir después de la primera venta. Usa **M** para responderle y para fotografiar el espacio que quedó libre cuando te lo pida.

Atiende a una persona a la vez. El barrio tiene seis niveles, de tres a ocho visitas por jornada más los retiros. Los pedidos llegan a seis unidades. La XP determina el nivel de la tienda y las visitas. Las solicitudes nuevas respetan las ramas abiertas del álbum. Para cerrar, vuelve a girar el letrero. Con la tienda cerrada y sin clientes, elige **Inicio → Cerrar sesión → Apagar y terminar el día** en el notebook.

Si reservas una especie concreta, se aparta un anticipo del 25 % sobre la referencia limitada al presupuesto del cliente. El importe queda pendiente hasta entregar. Puedes reprogramar y conservarlo o cancelar y devolverlo. Con una cita vigente arrastra el letrero **hacia arriba** para atender solo retiros. La libreta del mostrador indica los abonos. El margen de cada jornada usa costos de referencia por especie. Las compras se descuentan una vez.

## Cultivar después de la primera venta

Al abrir el regalo de Cata aparecen dos libros sobre el escritorio. Míralos y pulsa **E** para leerlos. También puedes abrir el **Herbario** con **B** y la **Guía de bolsillo** con **N**. Si miras una planta o llevas un sobre, el herbario busca su ficha. Dentro del libro, **B** abre el buscador. Revisa el modelo, las raíces, los ejercicios, el diario y el álbum. **Esc** o **Q** cierra el libro.

- **Modo foto**. En campaña, después de abrir el regalo de Cata, pulsa **F** con las manos libres o elige **Biblioteca → Cámara**. Puedes fotografiar cualquier escena. El visor conserva la luz de la jornada, mejora el detalle de las plantas y mantiene cada maceta en su sitio. Al encuadrar un bancal, el enfoque se amplía para cubrir ambas filas. Al salir con **F** o **Q**, el juego recupera el nivel de detalle habitual.
- **Controles de cámara**. La rueda cambia el zoom de 1× a 5×. **← / →** ajustan la apertura de f/1.8 a f/16. Un número bajo desenfoca más el fondo. **↑ / ↓** aclaran u oscurecen la toma. **T** alterna entre enfoque automático, una planta, grupo y escena. **R** restablece el enfoque y la apertura automáticos, el color natural y la exposición a 0 EV. Haz clic, pulsa **Enter** o arrastra hacia abajo para disparar.
- **Álbum de campo**. Pulsa **B** desde el visor o después de fotografiar. Elige **Ampliar → Descargar JPG** para conservar una foto fuera del juego. El original 4:3 se guarda en este navegador a 1920 × 1440 en escritorio y a 1440 × 1080 en equipos con puntero táctil principal. Las copias de la partida llevan miniaturas de 240 × 180. Se conservan las dos últimas fotos por ejemplar y hasta 20 en total, con un límite conjunto de 280.000 caracteres de miniaturas. Al llenarse el álbum se retiran las tomas más antiguas y sus originales locales, salvo los originales publicados.
- **Invitaciones de revistas**. Al restaurar la florería y abrir el regalo de Cata, dos reseñas de ventas en el mostrador dan acceso a las colaboraciones. Cuentan también las compras que ya figuraban en el álbum del barrio. En el notebook, abre **Correo** con **M**. Llegan invitaciones cada tres días y el encargo elegido sigue disponible mientras cultivas la planta. Las seis revistas alternan entre flores, huerta, colecciones, grupos y una vista del salón.
- **Foto de portada**. Elige una revista para desbloquear **V** (formato vertical 3:4) y **X** (Natural, Ámbar, Herbario, Porcelana, Cine y Plata). Pulsa **Ir a la cámara** o sal y usa **F**. Espera a que aparezca «Encuadre listo» y dispara. En el mismo correo, usa **Responder y adjuntar**, elige una foto inédita y revisa la portada. Puedes ampliarla, cambiar la imagen o volver a fotografiar. **Enviar y publicar** abona una vez los honorarios en la caja. Las respuestas y las descargas JPG están en **Correo → Portadas**.
- **Originales**. Las fotos y las portadas verticales tienen 1440 × 1920 px en escritorio y 1080 × 1440 px en móvil. Si el equipo no admite el tamaño inicial, la cámara reintenta a 960 × 1280. El respaldo incluye el historial y miniaturas recientes. El original HD se conserva en el navegador de la toma y se necesita para publicar o descargar la portada.
- **Componer un cuenco**. Encarga una Pliegue de 1,5 L en el notebook y abre el paquete. Prepara tierra y coloca una roseta. Lleva otra con la pala y arrastra hacia abajo sobre la primera. Necesitan rangos compatibles de luz, riego y espacio. Viajan y se venden juntas con una sola etiqueta. Para separarlas, apunta a una de las rosetas, levántala con la pala y pásala a tierra preparada. Sepáralas antes de cosechar.
- **Devoluciones**. Si compraste un sobre y sigue cerrado, tómalo de la repisa del fondo y arrástralo hacia abajo frente al buzón verde en la vereda. Casa&Jardín devuelve el importe pagado. Al sembrar se usan primero las unidades sueltas o de regalo. No se reembolsan los regalos ni los sobres abiertos. Se requiere un comprobante de compra de esta versión.

- **Malezas**. En Plantipedia, abre **Malezas** para distinguir ocho especies. Compiten con el cultivo y frenan su crecimiento. Con la mano libre, apunta a la planta y arrastra hacia arriba para sacar la maleza de raíz. También puedes usar la horquilla para airear el sustrato.
- **Focos en las hojas**. En la lupa, compara el haz y el envés. Los pulgones, los ácaros y el oídio sin tratar se extienden por la planta y pueden alcanzar cultivos cercanos. El aro corta el contagio mientras haces el tratamiento.
- **Cuidados**. Compra y recibe el carro de cuidados para disponer del equipo de nutrición y aislamiento. Toma la sonda y deslízala hacia abajo sobre la planta. Usa la rueda para leer en la pantalla de la sonda la humedad y salud, los nutrientes o la aireación, acidez y sales. Aplica N, P, K o micronutrientes con un arrastre y usa la horquilla para remover la mezcla. Encarga la máquina de goteo por $89.990 por local. Tras recibirla, gira la rueda roja para abrir el circuito.
- **Aislamiento**. Hay un tagete de rescate para practicar. Diagnostica con la sonda, baja el anillo y pasa el rociador violeta sobre el oídio. La rueda cambia el alcance del tratamiento. Mueve el rociador de lado a lado bajo la llave de **Enjuague**. Si ya lo guardaste, **E** en la pileta lo recupera. Tras dos controles limpios, la sonda vuelve a su soporte. Apunta al anillo de la planta y pulsa **E** o arrastra hacia arriba. Prepara una maceta para el tagete recuperado.
- **Observación**. Con la mano libre, arrastra hacia arriba una planta de cultivo ya aislada, antes de rociarla. Bájala en la bandeja central si está libre. Un clic abre la lupa y conserva el tratamiento pendiente. Tras quitarle el anillo, levanta la planta y bájala en su lugar reservado. **Q** cancela un traslado. También puedes completar el tratamiento sin mover la planta.
- **Iluminación de cultivo**. Pide el equipo en Casa&Jardín → Iluminación. Tras recibirlo, tómalo del estuche en el banco de trabajo o desde la rueda de herramientas. Apunta a un bancal y arrastra hacia abajo para colgarlo. La pinza se fija al borde de una sola maceta.
- **Programar una luz**. Apunta a la lámpara y haz clic o pulsa E. Elige la hora de inicio y entre 1 y 24 horas de luz diaria. El visor cuenta el tiempo hasta el próximo cambio. El reflector de nivel 1 usa una ampolleta intercambiable de haluro o sodio. En el panel digital de nivel 2 eliges la etapa y el espectro. El LED de nivel 3 adapta el color a la primera planta y admite un horario para cada etapa en Lúmina, en el notebook.
- **Guía de cultivo**. Compara las plantas que comparten el foco y pulsa «Usar guía» si sus necesidades coinciden. El Herbario indica el ciclo de cada etapa. El fotómetro permite revisar la dosis total, incluido el sol. Las horas sugeridas y las potencias son valores de simulación.
- **Sombras de las plantas**. Las hojas y las flores oscurecen el sustrato y el follaje inferior. Al mover el foco, cambiar la altura o apagar una fila, la sombra se ajusta gradualmente. El contacto bajo la planta sigue visible con las luces apagadas.
- **Ajustes rápidos**. La rueda sobre el cuerpo cambia la potencia, sobre la polea ajusta la altura y sobre el reloj mueve el inicio. Arrastra el reloj de lado para ajustar la duración o la polea hacia arriba para desmontar. Los dos interruptores de cada sala solo controlan las filas del techo. Reducir el movimiento desactiva las partículas sobre las hojas.
- **Más espacio de cultivo**. Elige un plano en Herramientas. Marca dos esquinas del piso con **E** para guardar un bancal de 2 × 2 a 4 × 8 celdas. La ficha azul indica sus medidas, capacidad, sacos y precio. Para ampliar un bancal existente, vacíalo y rodea su superficie con el nuevo trazado. El presupuesto descuenta las piezas que puedes reutilizar.
- **Mover e instalar**. Mira el plano con las manos libres y pulsa **E** para moverlo, **R** para girar, **E** para guardar o **Q** para cancelar el cambio. **H** muestra los planos en azul. Antes de pagar, **T** sobre un plano lo retira. Encarga el bancal en **Notebook → Obras** y abre la caja en la vereda. Puedes cambiar la ubicación incluso durante el envío. El kit conserva sus medidas y, si corresponde, el bancal que amplía. Arrastra de lado sobre el plano para colocar las tablas y usa el martillo.
- **Cosecha**. Para producir tomates usa una cama profunda o la línea Patio. Gira y tira de cada fruto. Para cosechar **papas** en el cajón, encaja el collar hacia abajo y cubre la base con 24 L de mezcla. El primer collar viene con el kit. Cuando maduren los tubérculos, arrastra la pala primero de lado y luego hacia abajo. **Suelta la pala con Q**. Apunta a una papa descubierta y arrástrala hacia arriba con la mano. Repite con las otras dos. Las hojas y espigas se cortan. Los hijuelos y esquejes vuelven a la repisa de propagación.
- **Pedido de Rosa**. Tras vender una planta viva, pide el módulo lavable y la balanza en Cosecha. Abre el envío y monta ambas piezas en el extremo del mostrador. Toma el canasto del mesón negro, lava los alimentos, pésalos y cierra el lote. En la caja contesta a Rosa con **1**, **2** o **3** para aceptar, negociar o rechazar. Retira la boleta para cobrar.

## Crecer y cambiar de barrio

En **Obras** del notebook puedes encargar ampliaciones, vidrios y sombra retráctil por tramo. Abre los envíos en el muelle. La nueva superficie se incorpora al recibir la obra. Las cuatro ampliaciones llevan el invernadero de 115,20 a 207,36 m² y el edificio a 288 m².

| Obra | Requisito | Precio |
| --- | --- | ---: |
| Primera | Cajón armado y ventas de comestibles y ornamentales | $1.150.000 |
| Segunda | Primera cosecha y floración | $1.450.000 |
| Tercera | Varias macetas en un pedido y aislamiento completado | $1.850.000 |
| Cuarta | Ventas en seis subgrupos y riego instalado | $2.350.000 |

Mantén **H** para orientarte en cada sede. El **local principal** tiene el salón de barrio original. **La Placita** tiene el mostrador girado, una alcoba de frutería y pedidos de varias unidades. En **Pasaje Claro** el frente de 6,40 m se abre en dos alas. Allí buscan regalos y plantas de balcón.

1. Cierra tres jornadas distintas con margen positivo. En el notebook, abre **L · Locales** y revisa los requisitos del destino. Para arrendar necesitas goteo instalado o dejar encargado el cuidado.
2. En **Mi ausencia** elige **Cerrar**, **Pedir riego** sin costo o **Delegar ventas**. En esta última opción indica el descuento máximo (0, 5 o 10 %) y cuántas macetas libres deben quedar (0, 1 o 2). Pulsa **Guardar instrucciones**.
3. Cierra el local. En **Viajes e informe**, elige otra sede. Con las flechas puedes elegir una maceta sana con precio si hay espacio compatible al llegar. Revisa y confirma el viaje. Se descuenta un único depósito de $2.500.000 por local nuevo. Volver es gratis.
4. Al regresar, revisa el informe de la sede. La autorización termina al volver. El saldo, la experiencia y los libros son compartidos. Los muebles, equipos, encargos y envíos se conservan por local.

Si delegas, deja macetas sanas etiquetadas en vitrina. Tu vecina riega y atiende de 8 a 20 h mientras juegas en otro barrio. Cada 90 segundos puede llegar una visita, hasta agotar el cupo diario. Respeta los retiros pendientes, el mínimo de macetas y el margen. Cobra un **8 %** solo por cada venta conseguida. El ejemplar vendido sale de la vitrina. Fuera de sesión se detienen las ventas.

En **Locales → Balance**, revisa los ingresos y comisiones en **Caja**. Puedes ajustar cuánto dinero prevés para operación y obras. **Cultivos** compara tiempo, costo, precio, margen e interés de seis especies. **Obras** detalla inversiones y depósitos y la parte cubierta con el margen acumulado.

Busca la carta de tu antigua oficina en el atril del muelle de entregas. Sube la solapa y desliza a la derecha para aceptar el pedido, a la izquierda para invitarles a elegir o hacia abajo para dejar la respuesta para mañana.

Si te quedas sin fondos para seguir cultivando, busca el buzón de Cata junto a la entrada. Desliza a la derecha para pedir un paquete de emergencia y hacia arriba para sacarlo.

## Controles

| Entrada | En la campaña |
| --- | --- |
| WASD y mouse | Caminar y mirar. Si la captura del mouse está bloqueada, arrastra para mirar |
| Shift izquierdo o derecho | Correr. Con muebles pesados se camina despacio |
| C | Pulsa una vez para agacharte a la altura de las plantas y otra para levantarte. Puedes caminar, trabajar y tomar fotos en esa postura |
| E | Tomar, apoyar, confirmar o abrir la puerta que miras. Mantén E para mover muebles |
| R en el plano del mesón | Girar 90° antes de la primera instalación |
| R, arrastre y E | Orientar un objeto y fijar el ángulo. Vuelve a pulsar E para apoyarlo |
| Q | Devolver lo que llevas o cancelar un traslado |
| Clic izquierdo | Inspeccionar un cultivo con las manos libres, arrastrar una herramienta o mantener el flujo |
| Clic derecho | Salir de la inspección o examinar la pieza que llevas en la mano |
| Rueda | Recorrer herramientas o ajustar el control de la tarea actual |
| Clic central | Abrir el carrusel |
| Clic izquierdo con el carrusel abierto | Elegir el implemento del centro |
| Arrastrar arriba o abajo con la rueda abierta | Cambiar de categoría |
| Espacio o Insert | Fijar o soltar la mano. Las flechas permiten dirigir el gesto |
| B y N | Abrir el herbario y la guía de bolsillo tras el regalo de Cata |
| G y L | Abrir Archivo y Locales dentro del notebook |
| F | Modo foto en campaña o cambio de vista en la tienda del notebook |
| H | Mantener para ver la guía y el plano |
| Esc o P | Salir de una interacción o pausar |

Durante la caminata, el mando estándar usa el stick izquierdo para andar, el derecho para mirar, LT para correr, RT con el stick para trabajar y A, B, X e Y para E, Q, R y T. La cruceta permite responder o ver la guía.

### Jugar desde el celular

En el launcher Android 1.0 elige **Actualizar y jugar** para descargar la versión de `main`. **Jugar** abre la copia que ya tienes. El mismo HUD aparece al abrir la demo en un navegador táctil.

| Gesto | Resultado |
| --- | --- |
| Mueve la palanca izquierda y arrastra la escena con el otro dedo | Caminas y miras a la vez. Empuja la palanca hasta el borde para correr. |
| Toca **Útiles** en el borde inferior o desliza hacia arriba desde ahí | Abres la rueda. Desliza en vertical para cambiar de sección y en horizontal para recorrer los objetos. |
| Toca un objeto visible | Lo eliges. Para salir sin elegir, mantén el dedo quieto un instante y desliza hacia abajo, toca la cruz o toca fuera. |
| Apunta y toca el botón dorado | Tomas, abres, dejas o confirmas. Mantén pulsado sobre un mueble para trasladarlo. En **Más** (•••) puedes girarlo. Arrastra, toca **Fijar** y luego **Dejar**. |
| Toca la caja Asanac o elige **Turba** en **Siembra** | Retira la cinta, abre las solapas y toma los discos con toques sucesivos. Toca una celda vacía por disco. Si usas sustrato, toca la tierra llena para aplanarla. Elige un sobre y toca la tierra preparada o el disco hidratado para sembrar. |
| Mantén **Usar** o desliza desde el botón | Controlas el flujo del riego o del sustrato. Desliza para barrer, pintar o sacar la boleta. Los controles − y + aparecen al poder ajustar la tarea. |
| Toca la misión, una respuesta o una planta | Abres la lista del día, respondes al cliente o inspeccionas la planta con las manos libres. |

**Más** reúne la guía y el plano, el modo foto y las opciones del objeto actual. **Guardar** o **Devolver** libera las manos. La pausa queda arriba a la derecha.

**Campañas** muestra cuatro espacios independientes. Elige un nombre para tu tienda al crear la campaña o selecciona una tienda para continuar. Si ya tenías una partida, la encontrarás en el espacio 1 del mismo navegador y ruta. El juego guarda automáticamente. Con **Esc → Guardar partida** guardas en el espacio activo y con **Salir de la campaña** guardas y vuelves al selector. Abrir una copia desde el notebook también afecta solo al espacio activo. El aviso de guardado temporal indica que el navegador impide escribir en disco. En una campaña nueva la primera licencia es gratuita. Cambiar el nombre o la letra después cuesta $69.000 del juego.

Para liberar un espacio, en **Campañas** pulsa **Borrar** junto a la tienda. Revisa el nombre, el espacio y el día antes de elegir **Sí, borrar**. **Cancelar** o **Esc** conserva la partida. El borrado es definitivo e incluye las fotos y portadas locales de esa campaña. Si quieres conservar una copia, expórtala antes desde **Notebook → Archivo** y descarga los originales del álbum por separado. Después puedes elegir **Nueva campaña** en el mismo espacio.

## Banco botánico y recorrido libre

En **Recorrido libre**, pulsa **B** para inspeccionar el banco de 296 fichas y las 7 iniciales. Prueba **O076** para comparar las hojas juveniles y adultas de la monstera. En **O044**, usa **Ver raíz** para examinar el tulipán. Las pruebas de edad, producto e iluminación no afectan a la campaña. Consulta la [guía del banco](src/estudio/README.md).

## Manos y herramientas

En recorrido libre, pulsa **F** o el botón **Mesón de práctica**. El selector permite saltar a cualquiera de las 41 pruebas. **Desde la caja** inicia un recorrido guiado de 21 pasos. Al terminar un gesto, pulsa **Siguiente**. Prueba a tomar la pala, el aspersor o la regadera con **E** y entra con **F**. El mismo objeto pasa al mesón y vuelve a la mano al salir. Termina de girar o trasladar un mueble antes de entrar.

Toma una maceta con **E** y baja la mirada hacia el mesón. Los brazos se apartan para que puedas buscar dónde apoyarla. El borde sigue horizontal y verás el interior. El plato y la maceta que lleva encima se desplazan juntos. El botón derecho permite inclinar la pieza para examinar su base. Al soltarlo se recupera el agarre de transporte.

En **Cortar la cinta**, la hoja avanza desde la parte de atrás de la caja hacia el personaje. En **Maceta amplia** y **Maceta ajustada**, las yemas acompañan el cepellón hasta el borde y se apartan antes de retirar las manos. Los sacos de sustrato y abono tienen fuelles y costuras. El martillo se sujeta por el mango de goma.

Las prácticas conservan los insumos. El inventario de campaña se modifica al trabajar en la escena y al comprar en el notebook.

Para revisar cuadro por cuadro está disponible el [visor independiente](jugar/Invernadero_02D.html). Consulta [posturas, controles y pruebas](src/estudio/manos/README.md).

## Una instalación por sucursal

Si tu partida antigua tenía el mesón cruzado con el lavadero o bloqueando su frente, al volver al invernadero podrás colocar el mesón de nuevo. El grifo conserva su ubicación y el mesón conserva su carga.

En el invernadero, apunta a la pileta completa y mantén **E** durante 0,4 segundos. Prueba varias orientaciones. Deja libre un espacio frente a la grifería. **Esc** devuelve la pileta a su posición inicial y permite volver a intentarlo. El primer toque válido de **E** después del traslado conecta la toma permanentemente. La regadera portátil se puede seguir moviendo.

En la campaña se guarda la distribución al confirmar cada traslado. En recorrido libre, conectar la toma habilita el guardado de la distribución de práctica. La pileta sigue disponible para instalación. El guardado depende del almacenamiento local del navegador para este archivo. Usa el mismo perfil y ruta para retomarlo. Si el navegador impide guardar, el anclaje dura la sesión.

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

## Sistemas de la florería

El [control de campaña](src/campana/README.md) reúne la [logística](src/logistica/README.md), el [cultivo](src/cultivo/README.md), el [estudio 3D](src/estudio/README.md) y el vivero. Los prototipos en la carpeta de pruebas documentan cada módulo por separado. Las acciones disponibles en el juego se describen arriba. El [contrato](prompts/00_Contrato.md) y los [casos de prueba](prompts/casos.json) conservan los objetivos de diseño.

## Crear Invernadero.exe con Taller de Juegos 1.1

1. En GitHub abre la rama que quieras probar y elige **Code → Download ZIP**. Conserva el ZIP cerrado. También sirve el ZIP compacto de producción que genera `npm run taller`.
2. En Windows abre **Taller de juegos** y pulsa **Elegir ZIP**. Selecciona el archivo descargado. El Taller detecta `dist/index.html` dentro del repositorio y copia solo el contenido de esa carpeta. En el ZIP compacto encuentra `index.html` en la raíz.
3. En **Nombre del ejecutable** escribe **Invernadero**, sin la extensión. Selecciona una carpeta de destino. Deja **SteamPipe** desmarcado para probar en tu PC.
4. Pulsa **Generar juego** y luego **Probar juego**. La primera conversión necesita conexión para descargar el motor de Windows x64. La campaña ya incluye modelos, sonidos e ilustraciones y funciona sin conexión.
5. Abre la carpeta generada y ejecuta `content/Invernadero.exe`. Si quieres llevar el juego a otro PC, comprime y comparte la carpeta **content** completa. El ejecutable necesita sus archivos y la carpeta `resources`.

**Para seguir con una partida del navegador**, acércate al notebook en la campaña original y pulsa **E → G → Guardar una copia**. En la aplicación de Windows inicia una campaña, termina el correo y usa **E → G → Abrir una copia**. Selecciona el JSON, confirma la carga y vuelve al mismo espacio en **Campañas**. La aplicación guarda su progreso por separado. Mantén el mismo nombre del ejecutable al actualizar el juego.

## Taller de telas y estudio 3D de personaje

El [taller de telas](estudios/telas/README.md) permite comparar seis moldes y siete tejidos en la jardinera, el jardinero y el maniquí. Acepta los JSON v1 de los dos editores de personaje. Para usarlo desde otro estudio, importa [el módulo textil](src/personas/textil/index.js). Para abrir el visor sin conexión, ejecuta `node estudios/telas/build.js` tras instalar las dependencias y abre `dist/Invernadero_Taller_de_Telas.html`. Esta prueba está separada de la campaña.

## Compilar y verificar

Para compilar el launcher de Windows, consulta [las instrucciones del launcher](launcher/COMPILAR.md). Los pasos siguientes corresponden al juego.

Usa Node 22.12 o posterior y npm. La preparación inicial descarga las dependencias. La compilación posterior es local y no requiere servir la carpeta por HTTP.

```sh
npm ci
npm test
npm run build
```

La primera compilación convierte las fotos de Plantipedia y las ilustraciones de los sobres a AVIF. Conserva los originales y guarda una copia comprimida en `node_modules/.cache/invernadero/` para acelerar las siguientes compilaciones.

La compilación genera el archivo local `dist/Invernadero.html` y sincroniza las dos entradas publicadas, `jugar/Invernadero.html` y `dist/index.html`. El modo de prueba escribe `dist/test.html` por separado.

Para publicar una versión nueva, ejecuta `npm run taller`. El comando recompila el juego y prepara `exportar/Invernadero.zip` con un único `index.html`. Ejecuta `npm test` y guarda en el mismo commit el código y las dos entradas publicadas. Así, el ZIP de la rama queda listo para el Taller. Solo se versiona `index.html` dentro de `dist/`.

Para repetir las pruebas de navegador, instala Chromium de Playwright una vez o indica la ruta de un Chromium ya instalado en la variable de entorno `BROWSER`.

```sh
npx playwright install chromium
npm run smoke
node tests/plantipedia/notebook.js
node tests/campana/ambiente.js
node src/estudio/manos/build.js
node src/estudio/manos/build.js --test
npm test
npm run test:campana
node tests/vivero/recorrido.js
node tests/ventas/recorrido.js
node tests/obras/convenio.js
node tests/obras/restauracion.js
node tests/campana/publicada.js
node tests/campana/muestra.js
node tests/campana/viajes.js
node tests/expansion/recorrido.js
node tests/fotones/escena.js
node tests/cuidados/campana.js
node tests/cosechas/escena.js
node tests/feria/navegador.js
node tests/auxilio/navegador.js
node tests/respaldo/campana.js
node tests/acceso/navegador.js
node tests/manos/visor.js
node tests/manos/recorrido.js
node tests/browser.js --photos
node tests/browser.js --bench
```

El modo de capturas regenera las vistas del recorrido. La campaña se prueba sin conexión en Chromium. Los recorridos guiados acercan la cámara a objetos y adelantan el crecimiento. La prueba del archivo distribuido usa el teclado y el mouse sin instrumentar la escena. La compilación de prueba es independiente de la jugable. Consulta [pruebas y límites](PRUEBAS.md) y [procedencia del código](ORIGEN.md).

## Diseño y plano

[Diseño de juego y desarrollo](Invernadero_Diseno_y_Desarrollo.md) · [Prompt 01](Invernadero_Prompt_01_Escenario.md) · [Medidas en centímetros](Invernadero_Nivel.json) · [Plano vectorial](Invernadero_Plano.svg)

![Plano de la tienda y el invernadero](Invernadero_Plano.png)

## Amiga en la florería

Cuando completes la última tarea de limpieza o restauración, Amiga se acercará a la florería. Tras la escena, apunta a la puerta de calle y pulsa **E**. La gatita espera hasta que le abras. Si ya conocías a Amiga en esa campaña, puedes seguir jugando con ella como antes.

La rueda se abre en **Acariciarla**. Confirma con clic izquierdo, pulsa **F**, encuadra a Amiga y toma la foto cuando el visor te avise. En el notebook, elige **Correo → Redactar**. Revisa el mensaje y la foto, pulsa **Enviar** y sigue jugando. Cata te contestará por el teléfono. La pista original *Mi primera clienta* acompaña la entrada y el tutorial hasta el envío.

Para comprarle algo, abre **Mascotas** en el escritorio del notebook o pulsa **P** en el PC. Dentro de Bigotes, cambia de categoría con el mouse, las flechas o **Tab**. El saldo se descuenta al comprar. En **Mis pedidos** puedes seguir el reparto de Q-Express. Abre la caja en la vereda para que Amiga pueda usar el artículo. Usa **Guardar** para retirarlo y **Usar** para recuperarlo. La cama se instala en un rincón libre. Puedes combinar rosita y medalla. La rueda de Amiga sirve una porción del alimento elegido y vuelve a las croquetas básicas al agotarse.

En Recorrido libre, Amiga ya está en la tienda. Pulsa el botón central del mouse y selecciona **Amiga** o presiona **K** con la rueda abierta. Gira para elegir una acción y haz clic izquierdo para confirmarla. Puedes llamarla, acariciarla, darle comida o agua, pedirle que baje, jugar con el ovillo, invitarla a descansar o dejarla a su aire.

Durante la atención, Amiga suele subir al lado derecho del mesón si hay sitio. Puede observar u olfatear la planta y quedarse dormida. Si te acercas o llega otro cliente, alza la cabeza unos segundos y sigue con su siesta. Si la acaricias, puede acomodarse bajo la mano sin bajar. El hambre, la sed y el estrés pueden interrumpir el descanso.

Con **Ir a descansar**, Amiga prefiere su cama. Si no tiene una y el mesón está despejado, puede dormir allí. Para bajar comprueba el paso, se asoma, estira las patas delanteras, se impulsa con las traseras y amortigua la caída. Puede frenar si alguien se cruza al llegar al canto.

Con la rueda cerrada, **K** sirve para llamarla o acariciarla de cerca. **F6** muestra FPS y coste de CPU de la mascota. **F7** repone ambos platos.

El salón utiliza **Amiga Equilibrio**. La malla continua se deforma una vez por imagen y el pelaje ajusta su densidad al tamaño en pantalla. Para saltar al mesón, Amiga busca espacio para girar entre las macetas, la caja y los paquetes. Comprueba el pasillo antes de impulsarse y vuelve a comprobarlo antes de bajar.

Para probar el movimiento, ejecuta `node --test tests/amiga/*.test.js`. Para medir el juego completo con Playwright, ejecuta `node build.js --test` y luego `node tests/amiga/rendimiento.js dist/test.html 30 --meson`. La prueba sincroniza cada cuadro con WebGL a 640 × 360 y muestra el procesador gráfico utilizado. El contador F6 mide la sesión normal en el equipo del jugador.

Los archivos del estudio 3.0 se conservan como referencia histórica.

- [Estudio de Amiga 3.0](jugar/Amiga_3.0.html). Descarga el HTML y ábrelo en el navegador con WebGL. En **Subida al mesón** puedes pausar seis fases del salto. Pulsa **Ver impulso de cerca** para ver la pata trasera a 0,1× con las articulaciones marcadas. La subida se muestrea a 240 Hz y la vista general se abre a 0,25×. Mueve el puntero en **Rostro y bigotes** o elige **Siesta en el mesón** para ver un ciclo abreviado. En **Bajada del mesón**, elige uno de los cuatro momentos para pausar el salto. Las flechas izquierda y derecha avanzan o retroceden un cuadro. Los círculos llenos indican qué patas están apoyadas.
- [Modelo GLB de Amiga 3.0](assets/amiga/Amiga_3.0.glb) con 53 animaciones. El juego y el estudio añaden el pelaje fino y los reflejos dinámicos de los ojos. El controlador adapta las poses a los muebles y a quienes se acercan.
- [Referencias del modelo y de la bajada](assets/amiga/CREDITOS.md).

Para regenerar el estudio y el modelo tras instalar las dependencias, ejecuta `node scripts/visor-amiga.js` y `node scripts/exportar-amiga.js`. Para verificar los clips, ejecuta `node tests/amiga/glb.js`.
