# Pétalos 2.0

Base de integración `9a92acb`. El orden es el de `catalogo`. Cada tanda valida dos reconstrucciones de recorrido y un ejemplar cercano por entrada. El código común se incorpora en la primera tanda. Las filas de `src/estudio/perfilesPetalos.js` activan el acabado y el modelado compartido por clave. La compilación del launcher se publica al cerrar la serie.

## Criterio botánico y visual

Se revisaron las descripciones de floración y nombres científicos del catálogo, las fichas de Plantipedia y los modelos por familia. Las referencias fotográficas locales y sus créditos están en `assets/plantipedia`. Los valores de rugosidad, brillo y paso de luz son aproximaciones visuales compartidas por tejidos. No hay mediciones de reflectancia por variedad. Las fotos de tallos de la entrega anterior sólo sirven de contexto para las uniones.

- La amapola conserva cuatro pétalos de textura plegada y lleva radios sobre el disco estigmático. La gazania usa pigmentación basal en la lígula. El girasol distingue las lígulas externas, los flósculos que abren de fuera adentro y los aquenios maduros.
- La lavanda lleva corola bilabiada. En la papa y el tomate las anteras amarillas forman un cono. El ají amarillo tiene manchas de pigmento en la garganta. La frutilla conserva el receptáculo con una corona de estambres.
- Se distinguen tépalos, espatas y espádices, brácteas, capítulos y flores con pétalos separados o soldados. Hay tres estambres en iris y seis en azucenas. En cactus se separa el estigma del grupo de anteras. Las pasifloras conservan su corona, cinco anteras y tres estigmas. Se respeta la floración previa al fruto en los árboles.
- No se añaden flores a los helechos, pétalos externos a los higos, ni flores a ejemplares que el juego representa en estado juvenil o de cosecha vegetativa. Las vainas de hojas nuevas de potus y filodendro mantienen el tratamiento vegetativo.

## Implementación

`node scripts/mapas-petalos.js` regenera el atlas determinista de 64 × 96 × 14, con 344 064 bytes antes de mipmaps. Cada acabado ocupa dos capas RGBA lineales. La primera guarda las pendientes de normal derivadas de la altura, la altura y la rugosidad. La segunda guarda la variación de albedo, el brillo, la transmisión y la oclusión local. La iluminación se calcula en tiempo real. La altura actúa en la microtextura, mientras la curvatura grande está en la malla.

Se reutiliza el atributo foliar con tercer byte 255. La primera coordenada distingue lámina, tubo, disco y antera y conserva seis bits para U. La segunda es V. En superficies cerradas se interpola la dirección circular para no abrir una costura. El shader reduce el detalle con la distancia. El atlas es único y no hay materiales individuales por pétalo. La semilla del ejemplar determina los pliegues. La inserción y el extremo de cada lámina permanecen fijos. En los niveles alejados se simplifican los órganos pequeños.

## Validación por tanda

`node scripts/validar-petalos.js 1 303` recorre el catálogo completo. Comprueba índices, atributos finitos, semilla, brisa, cambio de detalle y presencia o ausencia esperada de tejido floral. Usa la fase 5.92, 5.32 para berenjena y 7.82 para las tardías y las seis raíces de semillero.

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

## Alcance verificado

De las 303 entradas, 281 muestran tejido floral en el ciclo normal en alguna de las fases muestreadas. En semillero se suman zanahoria, rabanito, chirivía, salsifí, betarraga y nabo. Esto incluye estructuras que no son pétalos verdaderos, como las espatas y los glomérulos de la betarraga.

Las 16 excepciones conservan el ciclo existente. F001 es la roseta de lechuga cosechada para rebrote. O076, O082–O085 y O088–O091 corresponden a plantas cultivadas por el follaje sin floración expuesta en este modelo. O077–O079 y F092 son Ficus con flores internas. O096 y O097 son helechos. La prueba exige que estos modelos no tengan tejido floral externo.

### Contraste con las referencias

Se usaron las descripciones de floración del catálogo y las imágenes locales de [Plantipedia](assets/plantipedia/creditos.json). No todas muestran flores. La foto de F084 muestra el fruto, por ejemplo. Los enlaces a literatura externa no se pudieron verificar desde el entorno. Las asignaciones de acabado son interpretaciones del aspecto y de la forma, sin una medición óptica individual. Se conserva la paleta por cultivar, que puede diferir del ejemplar fotografiado.

| Muestra | Rasgo observado o descrito | Tratamiento |
|---|---|---|
| O013 · Papaver rhoeas | Pétalos finos arrugados con mancha basal | Pliegues de malla, estrías, mayor paso de luz |
| O026 · Hibiscus rosa-sinensis | Columna prominente con anteras laterales | Columna, filamentos, anteras y cinco terminaciones del estilo diferenciadas |
| O029 · Gazania rigens | Base de las lígulas pigmentada | Mancha gradual sobre la superficie, flósculos centrales con relieve |
| O032 · Rosa chinensis | Pétalos interiores recogidos | Anchura y apertura según el orden de inserción, reflejo difuso |
| O039 · Fuchsia magellanica | Flor colgante | Dos alturas para los ocho estambres y estilo sobresaliente |
| X064 · Echinopsis oxygona y X093 · Selenicereus undatus | Flores tubulares con varias series de tépalos | Apertura por capa y estigma separado de las anteras |
| O101 · Passiflora caerulea | Corona filamentosa y columna central | Anteras y estigmas orientados en la base local de la flor |
| O098 · Phalaenopsis amabilis | Segmentos anchos y labelo | Acabado ceroso y centro especializado sin corona de estambres libres |

### Revisión en pantalla

[Comparación de cuatro flores en el visor](capturas/petalos-2.webp). Arriba se muestra la versión base y debajo Pétalos 2.0. Cada pareja comparte cámara, semilla 742, fase e iluminación. Se revisaron además el cerezo, la azucena, el hibisco, la orquídea y la pitahaya en Chromium con WebGL 2 por software. Es una muestra visual. El control de las 303 entradas es programático.

Después de los bloques se revisaron los órganos del chilco, hibisco, petunia, madreselva, geranios y crasas. En las panículas densas se modeló un anillo de puntas en lugar de miles de anteras separadas. Se repitieron las pruebas de las especies afectadas.

### Corrección del modo foto

La primera ejecución completa detectó que F042 no ganaba detalle al fotografiarse. Se reprodujo el mismo resultado en F043–F048. Al simplificar la pieza central, ninguna de sus cuadrículas quedaba dentro del intervalo que el modo foto puede subdividir. Las flores sobre el ovario de estos cultivos ahora tienen un estigma trilobulado con una cuadrícula compatible. Se mantuvieron las reglas de la cámara y se ajustaron por separado los estambres de Physalis y la columna de la okra. Pasaron las cuatro pruebas de fotografía, incluida la que recorre las 303 especies, y la revalidación de las entradas 94–106.

## Cierre y rendimiento

- Pasaron 773 de 773 pruebas de `npm test` después de corregir el modo foto. También pasaron la compilación de producción, la compilación de pruebas y la comprobación en Chromium con el recorrido, el riego, el guardado y la reapertura. En la prueba del navegador se sirvieron los HTML locales interceptando las rutas HTTP con Playwright.
- Se verificó que `jugar/Invernadero.html`, `dist/index.html` y el archivo local `dist/Invernadero.html` son idénticos. El programa descomprimido incluye el atlas y el shader floral. La actualización del launcher usa GitHub, sin ZIP.
- La comparación usa la revisión base `9a92acb` y la versión final del código `62d66da`. Para repetirla con Node 24 y las dependencias instaladas en ambas revisiones, ejecutar `POSE=5.92 node scripts/medir-hojas.js todas /ruta/a/la/base --pares`. Mismo catálogo, LOD 1, semilla 742 y variante 0. Se alterna el orden por grupos de cinco. Se descarta la primera pasada y se toma la mediana de las cinco siguientes. Se hizo la medición final sin ejecutar a la vez las pruebas del juego.

| Generación de 303 plantas | Base | Pétalos 2.0 | Cambio |
|---|---:|---:|---:|
| Tiempo transcurrido | 5 002 ms | 5 162 ms | +3,2 % |
| CPU acumulada del proceso | 6 080 ms | 6 434 ms | +5,8 % |
| Hilo principal | 4 955 ms | 5 128 ms | +3,5 % |
| Geometría | 150 816 078 bytes | 154 905 261 bytes | +2,7 % |
| Triángulos | 4 627 106 | 4 753 030 | +2,7 % |
| Llamadas de dibujo | 561 | 561 | 0 % |

La suma representa una construcción de cada planta por separado. El coste de la malla se paga al construirla o actualizar el crecimiento. El atlas adicional de texturas se comparte y se contabiliza aparte. El HTML de distribución pasó de 34 992 144 a 35 724 249 bytes.

En una prueba separada de WebGL 2 se dibujaron 16 plantas en una cuadrícula de 800 × 800 con brisa, una luz direccional y luz hemisférica. Se alternaron 12 pares tras el calentamiento, sincronizando con una lectura de un píxel. La mediana del cuadro completo pasó de 945,5 a 1 079,5 ms (+14,2 %) con SwiftShader en Chromium. La dispersión fue alta (598–1 855 ms en la base y 790–1 367 ms en la actualización). Es una referencia de renderizado por software. Falta medir en GPU física, Windows y Android.

La muestra de WebGL incluyó O013, X064, F084, O047, O029, O032, O026, O098, X093, O101, F030, F061, F019, O002, O021 y X001, a fase 5.92. Para futuras revisiones conviene priorizar el coste de fragmentos en pantallas pequeñas y verificar las variedades con fotografías de floración adicionales.
