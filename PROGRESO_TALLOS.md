# Tallos 2.0

Base de Hojas 3.0 en de5376e. Rama desarrollo/tallos-2. Publicación por bloques de veinte en el orden de src/vivero/catalogo.js. Actualizar los dos HTML del launcher al cierre de las pruebas.

## Referencias y decisiones

Se usaron las 20 fotos aportadas en cuatro grupos como referencias visuales. Las imágenes 1–5 muestran la transición del pecíolo al eje, los anillos del ficus y las cicatrices de las cañas. Las 6–10 muestran lenticelas claras, marcas ovaladas y bases carnosas. Las 11–15 muestran vello fino, estrías, corteza longitudinal y el cuello de las bifurcaciones. Las 16–20 muestran haces longitudinales que continúan hacia la nervadura, fisuras del súber y tejido joven. Las texturas son procedurales. No se incluyen las fotos.

- perfilesTallos.js clasifica el tejido de cada especie. Los perfiles son adaptaciones visuales según porte y órgano. No todas las plantas tienen un tronco expuesto. Se aplica el acabado al eje, la vaina, el raquis, la vara floral o la epidermis de cactus que exista en el modelo.
- Ejecutar `node scripts/mapas-tallos.js` para regenerar mapasTallos.json. Ocho capas periódicas de 96 × 160 con pendientes normales RG, pigmentación y sombra local en B, y rugosidad en A. El juego comparte una textura de matriz con mipmaps. La iluminación se calcula con las luces del material y de la lupa.
- El atributo foliar ya existente guarda la parametrización cilíndrica. Para tallos comunes el tercer byte queda a cero. Los cactus usan 1 para disponer de toda la resolución angular. El limbo ocupa los valores desde 2. El sombreado interpola un vector circular y calcula las derivadas del ángulo para no abrir una costura. La distancia limita el muestreo.
- Los pecíolos marcados cierran en el punto de arranque de la lámina. El ensanchamiento en ramas usa las primeras secciones. En los ficus y otras plantas de interior los nudos comparten eje y malla con el tronco. En crasas100 se interpolan las inserciones en la misma poligonal que se dibuja. Se mantienen los límites de poda y la semilla visual.

## Tandas

Cada bloque pasa `node scripts/validar-tallos.js N` donde N es la primera posición. Se generan dos adultas idénticas por especie, un ejemplar joven y una vista de detalle. Se comprueban UV de tallo en ambos niveles adultos, posiciones y normales finitas, índices válidos, preparación de brisa y cambio de distancia.

**1–20** · Validado. Quedan 283. F001 Lechuga de hoja, O001 Tagete francés, F019 Papa TPS, F030 Tomate cherry compacto, X001 Echeveria elegans, O021 Lavanda inglesa, O002 Girasol, F013 Zanahoria, F014 Rabanito, F015 Chirivía, F016 Salsifí, F003 Betarraga, F005 Nabo, F002 Espinaca, F004 Repollo, F006 Rúcula, F011 Radicchio, F012 Escarola, F007 Cilantro, F008 Perejil.

**21–40** · Validado. Quedan 263. F009 Apio, F038 Albahaca, F010 Cebollín, F017 Cebolla, F018 Puerro, F031 Ají cristal, F032 Ají amarillo, F033 Rocoto, F034 Berenjena, F049 Poroto, F050 Arveja, F051 Haba, F054 Soya, O003 Caléndula, O004 Zinnia, O005 Cosmos, O006 Petunia, O007 Pensamiento, O008 Boca de dragón, O009 Capuchina.

**41–60** · Validado. Quedan 243. O010 Alhelí, O011 Clavel, O012 Clavel chino, O013 Amapola común, O014 Dedal de oro, O015 Alyssum, O016 Aciano, O017 Guisante de olor, O018 Celosía, O019 Estátice, O020 Siempreviva de papel, O022 Geranio zonal, O023 Geranio hiedra, X002 Echeveria negra, X003 Echeveria pintada, X004 Echeveria peluda, X005 Echeveria agavoide, X006 Rosa fantasma, X007 Piedra lunar, X008 Siempreviva mayor.

**61–80** · Validado. Quedan 223. X009 Siempreviva telaraña, X010 Aeonium arbóreo, X011 Aeonium de Haworth, X012 Rosa de montaña, X013 Orostachys, X014 Árbol de jade, X015 Jade plateado, X016 Collar de botones, X017 Cordón de San José, X018 Planta hélice, X019 Monedita, X020 Cola de burro, X021 Dedos rojos, X061 Asiento de suegra, X062 Bonete de obispo, X063 Cactus estrella, X064 Cactus erizo, X065 Cactus de Pascua boliviano, X066 Mammillaria alargada, X067 Mammillaria plumosa.

**81–100** · Validado. Quedan 203. X068 Mammillaria anciana, X069 Cactus mentón, X070 Ferocactus, X071 Parodia dorada, X072 Rebutia, X073 Copiapoa ceniza, X074 Copiapoa humilde, X075 Copiapoa de Coquimbo, X076 Copiapoa de Paposo, X077 Quisquito rosado, X078 Quisquito curvo, X079 Quisco chileno, X080 Quisco costero, F035 Tomatillo, F036 Uchuva, F037 Okra, F039 Maíz dulce, F040 Quínoa, F041 Amaranto, F042 Pepino.

**101–120** · Validado. Quedan 183. F043 Melón, F044 Sandía, F045 Zapallo italiano, F046 Zapallo camote, F047 Zapallo butternut, F048 Calabaza de peregrino, F052 Garbanzo, F053 Lenteja, F055 Orégano, F056 Tomillo, F057 Romero, F058 Salvia culinaria, F059 Menta verde, F020 Oca, F021 Olluco, F022 Mashua, F023 Topinambur, F024 Camote, F025 Yacón, F026 Ajo.

**121–140** · Validado. Quedan 163. F027 Jengibre, F028 Cúrcuma, F029 Malanga, F061 Frutilla, F062 Frutilla chilena, F063 Espárrago, F064 Alcachofa, F065 Ruibarbo, F066 Frambuesa, F067 Zarzamora, F068 Grosellero rojo, F069 Cassis, F070 Grosella espinosa, F071 Arándano, F072 Murta o murtilla, F073 Limonero, F074 Limón sutil, F075 Naranjo dulce, F076 Mandarino, F077 Pomelo.

**141–160** · Validado. Quedan 143. F078 Kumquat, F079 Manzano, F080 Peral, F081 Membrillero, F082 Duraznero, F083 Damasco, F084 Cerezo, F085 Guindo, F086 Ciruelo europeo, F087 Almendro, F088 Nogal, F089 Avellano europeo, F090 Castaño, O024 Verbena de jardín, O025 Lantana, O026 Hibisco o rosa china, O027 Bugambilia, O028 Margarita del Cabo, O029 Gazania, O030 Margarita arbustiva.

**161–180** · Validado. Quedan 123. O031 Crisantemo, O032 Rosal de China, O033 Jazmín común, O034 Jazmín estrella, O035 Glicina, O036 Madreselva, O037 Alegría del hogar, O038 Hortensia, O039 Chilco, O040 Camelia, O041 Azalea, O042 Gardenia, O043 Rododendro, O044 Tulipán, O045 Narciso, O046 Jacinto, O047 Azucena, O048 Gladiolo, O049 Fresia, O050 Crocus.

**181–200** · Validado. Quedan 103. O051 Agapanto, O052 Lirio barbado, O053 Dalia, O054 Hemerocallis, O055 Peonía, O056 Achira, O057 Ave del paraíso, O058 Alstroemeria o lirio del campo, O059 Añañuca roja, O060 Copihue, O061 Arrayán, O062 Canelo, O063 Notro, O076 Monstera o costilla de Adán, O077 Ficus benjamina, O078 Ficus lyrata, O079 Gomero, O080 Espatifilo o cuna de Moisés, O081 Anturio, O082 Potus.

**201–220** · Validado. Quedan 83. O083 Filodendro corazón, O084 Calatea orbifolia, O085 Maranta, O086 Peperomia, O087 Cinta o mala madre, O088 Drácena, O089 Cheflera, O090 Palma de salón, O091 Areca, O092 Begonia rex, O093 Violeta africana, O094 Coleo, O095 Tradescantia, X022 Sedum dorado, X023 Sedum acre, X024 Sedum vistoso, X025 Kalanchoe florido, X026 Planta panda, X027 Madre de miles, X028 Oreja de cerdo.

**221–240** · Validado. Quedan 63. X029 Garra de oso, X030 Doca, X031 Rayito de sol, X032 Rocío, X033 Verdolaga de flor, X034 Aloe vera, X035 Aloe candelabro, X036 Aloe tigre, X037 Aloe encaje, X038 Agave azul, X039 Agave americano, X040 Agave cuello de cisne, X041 Agave reina Victoria, F060 Melisa, F091 Caqui, F092 Higuera, F093 Granado, F094 Olivo, F095 Vid, F096 Palto.

**241–260** · Validado. Quedan 43. F097 Chirimoyo, F098 Níspero, F099 Mango, F100 Kiwi, O064 Avellano chileno, O065 Maqui, O066 Coigüe, O067 Quillay, O068 Boldo, O069 Peumo, O070 Palma chilena, O071 Belloto del norte, O072 Litre, O073 Espino, O074 Pata de guanaco, O075 Chagual, O096 Helecho espada, O097 Culantrillo, O098 Orquídea Phalaenopsis, O099 Orquídea bailarina.

**261–280** · Validado. Quedan 23. O100 Orquídea de caña, O101 Pasiflora azul, X042 Yuca gigante, X043 Sansevieria o lengua de suegra, X044 Sansevieria cilíndrica, X045 Haworthia cebra, X046 Haworthia ventana, X047 Haworthia truncada, X048 Gasteria, X049 Zamioculca, X050 Collar de perlas, X051 Collar de bananas, X052 Collar de corazones, X053 Flor de cera, X054 Hoya corazón, X055 Piedra viva, X056 Lithops mármol, X057 Lithops amarillo, X058 Conofito, X059 Piedra partida.

**281–300** · Validado. Quedan 3. X060 Dientes de tigre, X094 Bromelia escarlata, X095 Bromelia plateada, X096 Clavel del aire, X097 Venus atrapamoscas, X098 Rocío del Cabo, X099 Sarracenia púrpura, X100 Nepenthes alada, X081 Copao, X082 Cactus candelabro chileno, X083 Cactus San Pedro, X084 Viejito, X085 Antorcha plateada, X086 Cactus azul, X087 Tuna, X088 Orejas de conejo, X089 Cactus de Navidad, X090 Cactus de Pascua, X091 Cactus muérdago, X092 Reina de la noche.

**301–303** · Validado. Quedan 0. X093 Pitahaya, F101 Acelga, F102 Mizuna.

## Revisión botánica y de uniones

La revisión se hizo con las cuatro series aportadas, las fichas locales del catálogo y las láminas de las 303 fotografías de `assets/plantipedia/fotos.json`. Los autores y enlaces están en [creditos.json](assets/plantipedia/creditos.json). Se contrastaron el porte y el órgano visible con las fichas de `src/estudio`. La consulta externa a NC State devolvió HTTP 403. Muchas fotos muestran flor o fruto sin detalle del eje. Los acabados en esos casos son estimaciones por tipo de tejido y no constituyen una verificación anatómica individual.

Correcciones de perfil tras la revisión de los 16 bloques.

- Tejido liso para el dedal de oro, las varas de pata de guanaco y las guías de tradescantia. En X012, X013, X018, X025, X027, X030, X031 y X052 se evita dibujar súber agrietado o vello en ejes tiernos.
- Acabado pubescente en rocoto, garbanzo, orégano, melisa y garra de oso. Lenticelas en cerezo, guindo y las guías maduras de Hoya kerrii.
- Anillos para la orquídea de caña. Estrías para el escapo de chagual y los ejes de Guzmania y Aechmea. En el apio se respeta el canal de la penca y se siguen sus 16 tramos.
- El cierre del pecíolo se prolonga por el primer segmento de la nervadura cuando ambos nacen en el mismo punto y avanzan en el mismo sentido. Se toma la posición después de la curvatura de Hojas 3.0. En limbos radiales o de orientación opuesta se conserva el cierre en la base. Se mantienen los índices separados para la poda.

La primera fila muestra de5376e y la segunda Tallos 2.0, con la misma luz, cámara y semilla 742. De izquierda a derecha se ven gomero, drácena, árbol de jade y tomate cherry con tutor.

![Comparación de los tallos antes y después](capturas/tallos-2.webp)

## Verificación de entrega

- Tras los cambios de la revisión 1232547 se repitió `node scripts/validar-tallos.js 1 303`. Las 303 especies pasaron las comprobaciones. `npm test` terminó con 769 pruebas correctas, 0 fallos y 0 omitidas. Las cuatro nuevas pruebas en `tests/vivero/tallos2.test.js` cubren el atlas, la semilla, el tutor, la inserción en cuatro especies y el contacto de cactus.
- Chromium con SwiftShader en Linux dibujó las 303 adultas en vista de recorrido por grupos de 25 y nueve acercamientos con material de lupa, sin errores de WebGL. Se revisó el conjunto de miniaturas y el detalle de O079, O088, X014, O076, F030, F073, F038, X010 y X061. Queda sin comprobar visualmente cada combinación posible de edad, poda, estrés y viento.
- `npm run build` y `node build.js --test` completados. Prueba de navegador basada en `tests/browser.js` con Chromium del sistema y los HTML servidos por una ruta local interceptada en Playwright sin red. Pasaron interacción, recorrido, instalación de agua, reapertura de la partida y arranque de producción.
- `dist/index.html` y `jugar/Invernadero.html` coinciden byte por byte con `dist/Invernadero.html`. El HTML pasó de 33 923 238 a 34 992 144 bytes. SHA-256 de producción `15215d4a26082ba13ecdcf4b1d63e6441cb61f352b36fd5b36bad04bdcf41105`. El launcher recibe el archivo desde main. Sin ZIP.

## Rendimiento frente a de5376e

`node scripts/medir-hojas.js todas /ruta/a/de5376e --pares` en Node 24, 303 adultas a edad 7, semilla 742, nivel de recorrido. Se alterna el orden de las versiones cada cinco plantas. Una ronda de calentamiento y mediana de cinco rondas. Las cifras de generación incluyen medir y liberar las mallas. El primer pase coincidió con otras pruebas y se repitió sin la suite de pruebas.

| Medida | Hojas 3.0 | Con Tallos 2.0 |
| --- | ---: | ---: |
| Triángulos | 4 607 473 | 4 633 044 |
| Bytes de geometría | 148 821 480 | 149 660 736 |
| Llamadas de dibujo | 591 | 591 |
| Tiempo transcurrido en ms | 4 672 | 5 012 |
| CPU del proceso en ms | 6 172 | 5 959 |
| CPU del hilo principal en ms | 4 642 | 4 999 |

En el segundo pase, la mediana del hilo principal aumentó un 7,7 % al construir los 303 ejemplares, unos 1,18 ms adicionales por planta en promedio. La CPU del proceso bajó un 3,5 % en esta medición. Con otras pruebas en curso, las medianas de CPU del proceso fueron 8 406 y 8 730 ms. Hay variación entre ejecuciones. El atlas suma 491 520 bytes de datos antes de mipmaps. Se comparte entre especies y el juego no calcula los mapas por fotograma.

Medición WebGL con SwiftShader, dos cuadros de calentamiento y 12 por versión, alternando el orden. Cada cuadro incluyó 16 vistas de 200 × 200, antialias y lectura sincronizada de un píxel. Se usaron O079, O088, X014, O076, F030, F073, F038, X010, X061, F001, F019, F003, F009, O002, O021 y X001. La mediana pasó de 1 451 a 1 346,5 ms por cuadro, con rangos de 780–1 821 y 785–1 999 ms. La dispersión y el renderizado por software impiden extrapolar la diferencia a una GPU física. Queda pendiente medir en Windows y Android reales.

Estado final del catálogo en main con los 16 bloques y la revisión de tejidos. Para continuar, partir del commit de publicación del launcher que incluye este registro.
