# Hojas 2.0 · registro de desarrollo

El sistema está activo para las 303 especies de src/vivero/catalogo.js. La tercera tanda abarca de O085, maranta, a F102, mizuna. El launcher se actualiza desde GitHub con dist/index.html y jugar/Invernadero.html. No quedan especies pendientes de asignación.

## Primera tanda · 1–101

Base 307dff3, rama desarrollo/hojas-realistas-2. Orden estable de src/vivero/catalogo.js. Alcance 1–101 de 303. Continuar desde la última fila validada y comparar con origin/main antes de integrar.

El usuario entregó Invernadero_Hojas _2_.html (SHA-256 05ee4151f041fd1289e45723d9a972fa8e8516164f186a8ca7d7174b79540bd6). El ZIP anterior no estaba disponible. Se adaptaron el shader y sus ocho mapas WebP a la partida. Resolución de cada mapa 416 × 640, promedio 2 × 2 por canal sin premultiplicar. Se comparten por pareja y se decodifican bajo demanda. El tamaño proyectado regula el detalle y las microsombras. No se crea otro visor.

En src/estudio/perfilesHojas.js cada fila define mapa, surco, grano, aspereza, brillo, palidez de nervio, grosor óptico, transmisión, curvatura, ondulación, margen, pigmentación, envés, madurez y patrón. Los cinco controles iniciales de F038, F031, F002 y F011 provienen del HTML. Los demás son ajustes artísticos relativos a la morfología existente. Las bandas del órgano usan semillaVisual y una clave local. Se conserva la animación después del crecimiento. Al añadir especies, marcar sólo bandas foliares antes de montar la malla y validar los dos LOD cercanos. El LOD 2 conserva el modelo lejano.

Referencias consultadas por clave: fichas del catálogo (adulta, rasgo y taxón), fotos locales assets/plantipedia/fotos.json y atribución en creditos.json. Los enlaces de cada fila identifican fuentes de las fichas y las fotografías locales. No se verificaron las páginas externas. Algunas fotos sólo muestran flores o frutos. Las medidas ópticas son estimaciones, no datos de laboratorio.

Medición base con Node 24 y scripts/medir-hojas.js, edad 7, semilla 742 y LOD 1. Mediana de 5 rondas tras calentamiento de 1687 ms, 55 789 674 bytes de geometría, 1 840 141 triángulos y 187 llamadas. Los tiempos dependen de la carga. El navegador administrado requiere HTTP en lugar de file://.

## Bloques


### 1–10 · 91 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 1 · F001 Lechuga de hoja (Lactuca sativa). La nervadura se ensancha hacia la base. Sigue el centro de la roseta al retirar el anillo exterior. [Ficha](https://www.nzflora.info/factsheet/taxon/Lactuca-sativa.html) · [Foto](https://commons.wikimedia.org/wiki/File:Buttercrunch_butterhead_lettuce.jpg)
- 2 · O001 Tagete francés (Tagetes patula). El raquis se divide en foliolos. En el extremo de cada rama se despliegan las lígulas en tres coronas. [Ficha](https://www.nzflora.info/factsheet/Taxon/Tagetes-patula.html) · [Foto](https://www.inaturalist.org/photos/168349531)
- 3 · F019 Papa TPS (Solanum tuberosum). En corte se ven los estolones y el engrose de sus extremos. Compara la cosecha con el tubérculo brotado de siembra. [Ficha](https://inspection.canada.ca/en/plant-health/plant-varieties/novel-traits/applicants/directive-94-08/biology-documents/solanum-tuberosum) · [Foto](https://commons.wikimedia.org/wiki/File:Potato_bag_cultivation.JPG)
- 4 · F030 Tomate cherry compacto (Solanum lycopersicum). Busca el vello del tallo junto al tutor. Cada pedicelo mantiene el cáliz al cambiar de verde a rojo. [Ficha](https://idtools.org/seedimages/index.cfm?entityID=62859&packageID=2289) · [Foto](https://commons.wikimedia.org/wiki/File:Solanum_lycopersicum_%27Small_Red_Cherry%27_(tomato),_fruit_(SaatPilot).jpg)
- 5 · X001 Echeveria elegans (Echeveria elegans). Hojas espatuladas de punta breve con pruina azulada. El hijuelo nace unido a la base, fuera de la espiral. [Ficha](https://www.rhs.org.uk/plants/6226/echeveria-elegans/details) · [Foto](https://commons.wikimedia.org/wiki/File:Echeveria_elegans_-_1.png)
- 6 · O021 Lavanda inglesa (Lavandula angustifolia). El tallo se vuelve leñoso desde abajo. Las flores se reúnen en pisos separados a lo largo de cada espiga. [Ficha](https://idtools.org/seedimages/index.cfm?entityID=61700&packageID=2289) · [Foto](https://www.inaturalist.org/photos/569142194)
- 7 · O002 Girasol (Helianthus annuus). Observa el cambio de hojas opuestas a alternas y la apertura del disco desde el margen hacia el centro. [Ficha](https://plants.ces.ncsu.edu/plants/helianthus-annuus/) · [Foto](https://www.inaturalist.org/photos/98056702)
- 8 · F013 Zanahoria (Daucus carota subsp. sativus). Roseta de hojas dos o tres veces divididas. La reserva se estrecha de manera continua y presenta marcas transversales. [Ficha](https://plants.ces.ncsu.edu/plants/daucus-carota-subsp-sativus/common-name/carrot-flower/) · [Foto](https://commons.wikimedia.org/wiki/File:Vegetable-Carrot-Bundle-wStalks.jpg)
- 9 · F014 Rabanito (Raphanus sativus). Hojas ásperas, lobuladas, con el lóbulo terminal mayor. Engrosan el hipocótilo y la parte alta de la raíz. [Ficha](https://plants.ces.ncsu.edu/plants/raphanus-raphanistrum-subsp-sativus/common-name/daikons/) · [Foto](https://commons.wikimedia.org/wiki/File:Raphanus_sativus_Saxa_2_(radish)_(SaatPilot).jpg)
- 10 · F015 Chirivía (Pastinaca sativa). Hoja pinnada de folíolos anchos dentados. La raíz marfil tiene hombros robustos y se afina hacia la punta. [Ficha](https://plants.ces.ncsu.edu/plants/pastinaca-sativa/) · [Foto](https://commons.wikimedia.org/wiki/File:PastinakePflanzegeerntet.jpg)

### 11–20 · 81 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 11 · F016 Salsifí (Tragopogon porrifolius). Hojas lineales de color verde azulado en abanico. Raíz larga de piel beige y numerosas raicillas finas. [Ficha](https://plants.ces.ncsu.edu/plants/tragopogon-porrifolius/common-name/jack-go-to-bed/) · [Foto](https://commons.wikimedia.org/wiki/File:Purple_Salsify_-_Stierch.jpg)
- 12 · F003 Betarraga (Beta vulgaris · Garden Beet Group). Pecíolos largos y nervaduras pigmentadas. El hipocótilo y la parte superior de la raíz forman una reserva globosa. [Ficha](https://plants.ces.ncsu.edu/plants/beta-vulgaris-garden-beet-group/) · [Foto](https://commons.wikimedia.org/wiki/File:Detroitdarkredbeets.png)
- 13 · F005 Nabo (Brassica rapa · Rapifera Group). Roseta abierta, hojas liradas de borde irregular. Parte del órgano de reserva crece sobre el suelo y puede pigmentarse. [Ficha](https://plants.ces.ncsu.edu/plants/brassica-rapa-rapifera-group/) · [Foto](https://commons.wikimedia.org/wiki/File:Turnip_2622027.jpg)
- 14 · F002 Espinaca (Spinacia oleracea). Las hojas nacen en roseta. El limbo triangular tiene dos lóbulos en la base y un pecíolo largo. [Ficha](https://plants.ces.ncsu.edu/plants/spinacia-oleracea/) · [Foto](https://commons.wikimedia.org/wiki/File:Spinacia_oleracea_Spinazie_bloeiend.jpg)
- 15 · F004 Repollo (Brassica oleracea). Las hojas exteriores se abren mientras las interiores se curvan y forman la cabeza. Las nervaduras nacen en un eje grueso. [Ficha](https://plants.ces.ncsu.edu/plants/brassica-oleracea-cabbage-group/) · [Foto](https://commons.wikimedia.org/wiki/File:Chou_1.jpg)
- 16 · F006 Rúcula (Eruca vesicaria). Una nervadura clara une lóbulos irregulares y una punta más ancha. Las hojas exteriores se arquean. [Ficha](https://plants.ces.ncsu.edu/plants/eruca-vesicaria/common-name/rugulas/) · [Foto](https://commons.wikimedia.org/wiki/File:Eruca_sativa_1_IP0206101.jpg)
- 17 · F011 Radicchio (Cichorium intybus). Las hojas externas conservan el verde. El interior se cierra en torno a costillas blancas que contrastan con el vino. [Ficha](https://plants.ces.ncsu.edu/plants/cichorium-intybus/) · [Foto](https://commons.wikimedia.org/wiki/File:RadicchioNL.jpg)
- 18 · F012 Escarola (Cichorium endivia). La mata se abre en abanico, con margen ondulado o muy dividido. El centro protegido es más claro. [Ficha](https://plants.ces.ncsu.edu/plants/cichorium-endivia/common-name/endive/) · [Foto](https://commons.wikimedia.org/wiki/File:Cichorium_endivia_J3.jpg)
- 19 · F007 Cilantro (Coriandrum sativum). Los primeros folíolos tienen lóbulos redondeados. En la vara floral aparecen divisiones mucho más finas. [Ficha](https://plants.ces.ncsu.edu/plants/coriandrum-sativum/common-name/cilantro/) · [Foto](https://commons.wikimedia.org/wiki/File:A_scene_of_Coriander_leaves.JPG)
- 20 · F008 Perejil (Petroselinum crispum). Pecíolos finos levantan hojas divididas en segmentos dentados. La forma crespa pliega los extremos. [Ficha](https://plants.ces.ncsu.edu/plants/petroselinum-crispum/common-name/curly-leaved-parsley/) · [Foto](https://commons.wikimedia.org/wiki/File:Garden_parsley,_Auckland.jpg)

### 21–30 · 71 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 21 · F009 Apio (Apium graveolens). Las pencas son pecíolos acanalados, no tallos. Se ensanchan en la base y sostienen folíolos dentados. [Ficha](https://plants.ces.ncsu.edu/plants/apium-graveolens/common-name/wild-celery/) · [Foto](https://commons.wikimedia.org/wiki/File:Snijselderij_Apium_graveolens.jpg)
- 22 · F038 Albahaca (Ocimum basilicum). El tallo ramificado produce pares de hojas que giran un cuarto de vuelta en cada nudo. La punta es flexible. [Ficha](https://plants.ces.ncsu.edu/plants/ocimum-basilicum/) · [Foto](https://commons.wikimedia.org/wiki/File:Ocimum_basilicum_8zz.jpg)
- 23 · F010 Cebollín (Allium fistulosum). Hojas huecas y erectas nacen de varias bases cilíndricas. No forma el bulbo redondo de la cebolla. [Ficha](https://www.rhs.org.uk/plants/26473/allium-fistulosum/details) · [Foto](https://commons.wikimedia.org/wiki/File:Welsh_onion.jpg)
- 24 · F017 Cebolla (Allium cepa). Las bases foliares almacenan reservas en capas. El cuello pierde firmeza cuando el bulbo termina de madurar. [Ficha](https://plants.ces.ncsu.edu/plants/allium-cepa/) · [Foto](https://www.inaturalist.org/photos/698305160)
- 25 · F018 Puerro (Allium ampeloprasum). Las vainas superpuestas forman el fuste blanco. Las hojas planas se alternan en un mismo plano. [Ficha](https://plants.ces.ncsu.edu/plants/allium-ampeloprasum/) · [Foto](https://commons.wikimedia.org/wiki/File:Leek.jpg)
- 26 · F031 Ají cristal (Capsicum annuum). En las bifurcaciones nacen flores blancas. Los frutos colgantes, angostos y agudos pasan de verde claro a rojo. [Ficha](https://plants.ces.ncsu.edu/plants/capsicum-annuum/) · [Foto](https://commons.wikimedia.org/wiki/File:Capsicum_annuum_flower.JPG)
- 27 · F032 Ají amarillo (Capsicum baccatum). Ramas abiertas, hojas puntiagudas y frutos alargados o en forma de lágrima. Maduran a naranja intenso. [Ficha](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A814733-1) · [Foto](https://commons.wikimedia.org/wiki/File:Aj%C3%AD_amarillo.jpg)
- 28 · F033 Rocoto (Capsicum pubescens). Las hojas presentan vellosidad corta. El fruto es carnoso y ancho, con hombros redondeados. [Ficha](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A814839-1) · [Foto](https://commons.wikimedia.org/wiki/File:RocotoManzanoRojo.jpg)
- 29 · F034 Berenjena (Solanum melongena). Hojas grandes y lobuladas. El cáliz verde en forma de estrella abraza el extremo superior del fruto pesado. [Ficha](https://plants.ces.ncsu.edu/plants/solanum-melongena/) · [Foto](https://commons.wikimedia.org/wiki/File:Solanum_melongena_24_08_2012_(1).JPG)
- 30 · F049 Poroto (Phaseolus vulgaris). Tras dos hojas simples aparecen hojas de tres folíolos. Las vainas largas cuelgan de pedicelos finos. [Ficha](https://plants.ces.ncsu.edu/plants/phaseolus-vulgaris/common-name/bush-bean/) · [Foto](https://commons.wikimedia.org/wiki/File:Snijboon_peulen_Phaseolus_vulgaris.jpg)

Se detectó una colisión GLSL entre surco de la lupa y el uniforme del estudio. El uniforme se renombró a surcoHoja.

### 31–40 · 61 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 31 · F050 Arveja (Pisum sativum). Folíolos pareados, estípulas anchas y zarcillos que se curvan hacia el tutor. Vainas hinchadas o planas. [Ficha](https://plants.ces.ncsu.edu/plants/lathyrus-oleraceus/common-name/pea/) · [Foto](https://commons.wikimedia.org/wiki/File:Doperwt_rijserwt_peulen_Pisum_sativum.jpg)
- 32 · F051 Haba (Vicia faba). Tallos robustos y erguidos sostienen folíolos anchos emparejados. Las vainas gruesas nacen cerca de los nudos. [Ficha](https://plants.ces.ncsu.edu/plants/vicia-faba/common-name/faba-bean/) · [Foto](https://commons.wikimedia.org/wiki/File:Vicia_faba.jpg)
- 33 · F054 Soya (Glycine max). Tallo con pelos cortos, hojas trifoliadas y grupos de vainas pequeñas y vellosas, próximas al tallo. [Ficha](https://plants.ces.ncsu.edu/plants/glycine-max/) · [Foto](https://commons.wikimedia.org/wiki/File:Soybean.USDA.jpg)
- 34 · O003 Caléndula (Calendula officinalis). Hojas oblongas repartidas sobre tallos ramificados. [Ficha](https://plants.ces.ncsu.edu/plants/calendula-officinalis/) · [Foto](https://commons.wikimedia.org/wiki/File:Calendula_officinalis,_pot_marigold.JPG)
- 35 · O004 Zinnia (Zinnia elegans). Hojas opuestas sin pecíolo y tallos firmes. [Ficha](https://plants.ces.ncsu.edu/plants/zinnia-elegans/) · [Foto](https://commons.wikimedia.org/wiki/File:Zinnienbl%C3%BCte_Zinnia_elegans_stack15_20190722-RM-7222254.jpg)
- 36 · O005 Cosmos (Cosmos bipinnatus). Hojas muy divididas en segmentos casi filiformes. [Ficha](https://plants.ces.ncsu.edu/plants/cosmos-bipinnatus/) · [Foto](https://commons.wikimedia.org/wiki/File:Cosmos_bipinnatus_pink,_Burdwan,_West_Bengal,_India_10_01_2013.jpg)
- 37 · O006 Petunia (Petunia × atkinsiana). Mata extendida de hojas ovaladas. [Ficha](https://plants.ces.ncsu.edu/plants/petunia-x-hybrida/) · [Foto](https://commons.wikimedia.org/wiki/File:PetuniaFlower.JPG)
- 38 · O007 Pensamiento (Viola × wittrockiana). Mata baja con hojas de borde ondulado. [Ficha](https://plants.ces.ncsu.edu/plants/viola-x-wittrockiana/) · [Foto](https://commons.wikimedia.org/wiki/File:PansyScan_(cropped).jpg)
- 39 · O008 Boca de dragón (Antirrhinum majus). Tallos erguidos con hojas lanceoladas. [Ficha](https://plants.ces.ncsu.edu/plants/antirrhinum-majus/) · [Foto](https://commons.wikimedia.org/wiki/File:Antirrhinum_majus_BCBG_(02).jpg)
- 40 · O009 Capuchina (Tropaeolum majus). Los pecíolos sostienen hojas redondas de nervios radiados. [Ficha](https://plants.ces.ncsu.edu/plants/tropaeolum-majus/) · [Foto](https://commons.wikimedia.org/wiki/File:Tropaeolum_majus_2005_G1.jpg)

Cosmos tenía segmentos de sólo dos anillos. Se varía el ancho de muestreo transversal para diferenciar sus semillas incluso sin filas interiores. Se verificó en Chromium el bloque 15–31 en lupa y con brisa tras resolver el conflicto de surco.

### 41–50 · 51 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 41 · O010 Alhelí (Matthiola incana). Hojas estrechas verde grisáceas en tallos verticales. [Ficha](https://plants.ces.ncsu.edu/plants/matthiola-incana/) · [Foto](https://commons.wikimedia.org/wiki/File:Matthiola_incana6.jpg)
- 42 · O011 Clavel (Dianthus caryophyllus). Hojas lineales glaucas y nudos visibles. [Ficha](https://plants.ces.ncsu.edu/plants/dianthus-caryophyllus/) · [Foto](https://commons.wikimedia.org/wiki/File:W_carnation4051.jpg)
- 43 · O012 Clavel chino (Dianthus chinensis). Hojas finas opuestas en tallos bajos. [Ficha](https://plants.ces.ncsu.edu/plants/dianthus-chinensis/) · [Foto](https://commons.wikimedia.org/wiki/File:Dianthus_chinensis_korea_2010.JPG)
- 44 · O013 Amapola común (Papaver rhoeas). Hojas divididas y botones inclinados. [Ficha](https://plants.ces.ncsu.edu/plants/papaver-rhoeas/) · [Foto](https://commons.wikimedia.org/wiki/File:Papaver_rhoeas_Lincolnshire_2026.jpg)
- 45 · O014 Dedal de oro (Eschscholzia californica). Follaje verde azulado en segmentos finos. [Ficha](https://plants.ces.ncsu.edu/plants/eschscholzia-californica/) · [Foto](https://commons.wikimedia.org/wiki/File:Kaldari_Eschscholzia_californica_01.jpg)
- 46 · O015 Alyssum (Lobularia maritima). Tallos bajos, extendidos y de hojas finas. [Ficha](https://plants.ces.ncsu.edu/plants/lobularia-maritima/) · [Foto](https://commons.wikimedia.org/wiki/File:Smagliczka_nadmorska_1.jpg)
- 47 · O016 Aciano (Centaurea cyanus). Tallos esbeltos con hojas angostas de tono gris verdoso. [Ficha](https://plants.ces.ncsu.edu/plants/centaurea-cyanus/) · [Foto](https://commons.wikimedia.org/wiki/File:Centaurea_cyanus_flower_001.jpg)
- 48 · O017 Guisante de olor (Lathyrus odoratus). Tallo trepador con pares de folíolos y zarcillos terminales. [Ficha](https://plants.ces.ncsu.edu/plants/lathyrus-odoratus/) · [Foto](https://commons.wikimedia.org/wiki/File:Sweet_Pea-7.jpg)
- 49 · O018 Celosía (Celosia argentea). Hojas puntiagudas sobre tallos ascendentes. [Ficha](https://plants.ces.ncsu.edu/plants/celosia-argentea/) · [Foto](https://commons.wikimedia.org/wiki/File:Celosia_argentea_flowering_q1.jpg)
- 50 · O019 Estátice (Limonium sinuatum). Hojas lobuladas en roseta y tallos florales alados. [Ficha](https://plants.ces.ncsu.edu/plants/limonium-sinuatum/) · [Foto](https://commons.wikimedia.org/wiki/File:Tema_Nezahat_Gokyigit_Park_1060783_20080513133708.JPG)

### 51–60 · 41 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 51 · O020 Siempreviva de papel (Xerochrysum bracteatum). Hojas lanceoladas sobre tallos erguidos. [Ficha](https://plants.ces.ncsu.edu/plants/xerochrysum-bracteatum/) · [Foto](https://commons.wikimedia.org/wiki/File:Xerochrysum_bracteatum_on_a_dune.jpg)
- 52 · O022 Geranio zonal (Pelargonium × hortorum). Hojas lobuladas con una banda parda circular. [Ficha](https://plants.ces.ncsu.edu/plants/pelargonium-x-hybridum/) · [Foto](https://commons.wikimedia.org/wiki/File:Pelargonium_flower.jpg)
- 53 · O023 Geranio hiedra (Pelargonium peltatum). Guías colgantes con hojas peltadas de cinco lóbulos. [Ficha](https://plants.ces.ncsu.edu/plants/pelargonium-peltatum/) · [Foto](https://commons.wikimedia.org/wiki/File:Pelargonium_peltatum_flower.jpg)
- 54 · X002 Echeveria negra (Echeveria affinis). Puntas agudas verde oscuro a vino. Destaca el contraste del centro verde con las hojas externas casi negras. [Ficha](https://www.rhs.org.uk/plants/6219/echeveria-affinis/details) · [Foto](https://www.inaturalist.org/photos/383446567)
- 55 · X003 Echeveria pintada (Echeveria nodulosa). Trazo burdeos en el centro de cada hoja. El tallo se alarga y deja cicatrices al desprenderse las hojas basales. [Ficha](https://www.rhs.org.uk/plants/6235/echeveria-nodulosa/details) · [Foto](https://commons.wikimedia.org/wiki/File:Echeveria_nodulosa_-_Painted_Echeveria.JPG)
- 56 · X004 Echeveria peluda (Echeveria setosa). Pelos blancos finos sobre hojas verdes. Las puntas se agrupan en una roseta muy densa. [Ficha](https://www.rhs.org.uk/plants/6245/echeveria-setosa/details) · [Foto](https://commons.wikimedia.org/wiki/File:Echeveriaciliata.jpg)
- 57 · X005 Echeveria agavoide (Echeveria agavoides). Triángulos verde manzana y punta roja. Las hojas son rígidas y gruesas en la base. [Ficha](https://www.rhs.org.uk/plants/6220/echeveria-agavoides/details) · [Foto](https://commons.wikimedia.org/wiki/File:Echeveria_agavoides-1.jpg)
- 58 · X006 Rosa fantasma (Graptopetalum paraguayense). Rosetas gris lila cuelgan de tallos largos. El tallo sobresale hacia el costado y el extremo se vuelve hacia la luz. [Ficha](https://www.rhs.org.uk/plants/8110/graptopetalum-paraguayense/details) · [Foto](https://commons.wikimedia.org/wiki/File:(MHNT)_Graptopetalum_paraguayense_-_leaves.jpg)
- 59 · X007 Piedra lunar (Pachyphytum oviferum). Óvalos inflados con pruina lavanda. Las hojas se estrechan en la unión con el tallo. [Ficha](https://www.rhs.org.uk/plants/12090/pachyphytum-oviferum/details) · [Foto](https://commons.wikimedia.org/wiki/File:(MHNT)_Pachyphytum_oviferum_-_Habitus.jpg)
- 60 · X008 Siempreviva mayor (Sempervivum tectorum). Hijuelos en radios, roseta madre acaba tras flor. Cada estolón termina en una roseta independiente. [Ficha](https://www.rhs.org.uk/plants/17164/sempervivum-tectorum/details/) · [Foto](https://commons.wikimedia.org/wiki/File:Sempervivum_tectorum_Almindelig_Husl%C3%B8g.jpg)

### 61–70 · 31 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 61 · X009 Siempreviva telaraña (Sempervivum arachnoideum). Hilos blancos unen ápices. El vello se hace más visible en el centro. [Ficha](https://www.rhs.org.uk/plants/17075/sempervivum-arachnoideum/details) · [Foto](https://commons.wikimedia.org/wiki/File:Sempervivum_arachnoideum.jpg)
- 62 · X010 Aeonium arbóreo (Aeonium arboreum). Rosetas terminales en ramas desnudas. Las marcas del tronco corresponden a hojas antiguas. [Ficha](https://www.rhs.org.uk/plants/498/aeonium-arboreum/details) · [Foto](https://commons.wikimedia.org/wiki/File:Madeira,_Palheiro_Gardens_-_Aeonium_arboreum_(Marokko)_IMG_2310.JPG)
- 63 · X011 Aeonium de Haworth (Aeonium haworthii). Borde rojizo ciliado en rosetas abiertas. Las ramas se abren desde la parte baja del tallo. [Ficha](https://www.rhs.org.uk/plants/504/aeonium-haworthii/details) · [Foto](https://commons.wikimedia.org/wiki/File:Aeonium_haworthii_-_JBM.jpg)
- 64 · X012 Rosa de montaña (Aeonium aureum). Roseta cierra hacia el centro en reposo seco. El aumento del estrés simula el cierre estacional. [Ficha](https://www.rhs.org.uk/plants/309259/aeonium-aureum/details) · [Foto](https://commons.wikimedia.org/wiki/File:Greenovia_aurea.jpg)
- 65 · X013 Orostachys (Orostachys malacophylla). Espiga terminal cónica sobre roseta. Forma varias rosetas en torno al eje principal. [Ficha](https://www.rhs.org.uk/plants/55057/orostachys-malacophylla/details) · [Foto](https://www.inaturalist.org/photos/117597685)
- 66 · X014 Árbol de jade (Crassula ovata). Tallo engrosado con pares ovalados brillantes. Los pares nuevos giran un cuarto de vuelta respecto de los anteriores. [Ficha](https://plants.ces.ncsu.edu/plants/crassula-ovata/) · [Foto](https://commons.wikimedia.org/wiki/File:Crassula_ovata_700.jpg)
- 67 · X015 Jade plateado (Crassula arborescens). Discos grises con filo granate. Cada lámina tiene una superficie cerosa. [Ficha](https://plants.ces.ncsu.edu/plants/crassula-arborescens/) · [Foto](https://commons.wikimedia.org/wiki/File:Crassula_arborescens.jpg)
- 68 · X016 Collar de botones (Crassula perforata). Triángulos opuestos abrazan el eje. Cada par orienta sus ápices entre los del nivel inferior. [Ficha](https://www.rhs.org.uk/plants/4744/crassula-perforata/details) · [Foto](https://commons.wikimedia.org/wiki/File:Starr-110218-1569-Crassula_perforata-flowering_habit-Ulana_St_Makawao-Maui_(24449889633).jpg)
- 69 · X017 Cordón de San José (Crassula muscosa). Escamas densas en tallos cuadrados. El brote central se ramifica en la parte baja. [Ficha](https://www.rhs.org.uk/plants/4735/crassula-muscosa/details) · [Foto](https://commons.wikimedia.org/wiki/File:Crassula_muscosa_Grubosz_2006-05-03_01.jpg)
- 70 · X018 Planta hélice (Crassula perfoliata). Pares opuestos en aspa, racimo rojo. La hoja se curva como una hoz y abraza el tallo. [Ficha](https://www.rhs.org.uk/plants/4743/crassula-perfoliata-var-falcata/details) · [Foto](https://commons.wikimedia.org/wiki/File:Crassula_perfoliata_var._falcata-IMG_0687.JPG)

### 71–80 · 21 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 71 · X019 Monedita (Portulacaria afra). Ramas rojizas y hojas pequeñas opuestas. Los pares de hojas se repiten en ramillas finas. [Ficha](https://www.rhs.org.uk/plants/13534/portulacaria-afra/details) · [Foto](https://commons.wikimedia.org/wiki/File:Portulacaria_afra_02.JPG)
- 72 · X020 Cola de burro (Sedum morganianum). Trenzas colgantes de hojas glaucas. Las hojas apuntan hacia el extremo del tallo. [Ficha](https://www.rhs.org.uk/plants/16969/sedum-morganianum/details) · [Foto](https://commons.wikimedia.org/wiki/File:Donkey%27s_tail_in_bloom_March_06.jpg)
- 73 · X021 Dedos rojos (Sedum rubrotinctum). Cilindros verdes con puntas carmín. El rubor se concentra en la zona más expuesta de la hoja. [Ficha](https://www.rhs.org.uk/plants/16987/sedum-%C3%97-rubrotinctum/details) · [Foto](https://commons.wikimedia.org/wiki/File:Sedum_rubrotinctum.jpg)
- 74 · X061 Asiento de suegra (Kroenleinia grusonii). Barril verde surcado por aristas, con espinas amarillas y un cojín de lana en la cima. [Ficha](https://worldofsucculents.com/kroenleinia-grusonii/) · [Foto](https://commons.wikimedia.org/wiki/File:Echinocactus_grusonii_(aka).jpg)
- 75 · X062 Bonete de obispo (Astrophytum myriostigma). Los planos moteados se encuentran en aristas inermes. Desde arriba el contorno dibuja una estrella. [Ficha](https://www.rhs.org.uk/plants/1878/astrophytum-myriostigma/details) · [Foto](https://www.inaturalist.org/photos/154186693)
- 76 · X063 Cactus estrella (Astrophytum asterias). Disco deprimido con ocho costillas bajas. Las aréolas parecen botones de lana y carecen de espinas. [Ficha](https://www.rhs.org.uk/plants/1876/astrophytum-asterias/details) · [Foto](https://commons.wikimedia.org/wiki/File:Astrophytum_asterias1.jpg)
- 77 · X064 Cactus erizo (Echinopsis oxygona). Costillas bien marcadas y brotes basales de menor diámetro. [Ficha](https://www.rhs.org.uk/plants/209593/echinopsis-oxygona/details) · [Foto](https://commons.wikimedia.org/wiki/File:Echinopsis_oxygona_(5).jpg)
- 78 · X065 Cactus de Pascua boliviano (Echinopsis subdenudata). Cuerpo redondeado verde con hileras de mechones blancos y espinas diminutas. [Ficha](https://www.rhs.org.uk/plants/372072/echinopsis-subdenudata/details) · [Foto](https://commons.wikimedia.org/wiki/File:Echinopsis_subdenudata_1.JPG)
- 79 · X066 Mammillaria alargada (Mammillaria elongata). Dedales delgados en grupo. Cada mamila sostiene una estrella de espinas muy juntas. [Ficha](https://www.rhs.org.uk/plants/10815/mammillaria-elongata/details) · [Foto](https://commons.wikimedia.org/wiki/File:MammillariaElongata2.jpg)
- 80 · X067 Mammillaria plumosa (Mammillaria plumosa). Grupo de cuerpos bajos. Las espinas radiales blanquecinas tienen flecos que se entrecruzan. [Ficha](https://www.rhs.org.uk/plants/10832/mammillaria-plumosa/details) · [Foto](https://commons.wikimedia.org/wiki/File:Mammillaria_plumosa_(7216361854).jpg)

74–93 son cactáceas. Se marca únicamente el tallo fotosintético. Sin venas, margen foliar, envés ni transmisión. Las espinas, areolas y flores conservan su geometría.

### 81–90 · 11 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 81 · X068 Mammillaria anciana (Mammillaria hahniana). Las mamilas forman espirales y están cubiertas de pelos blancos largos y curvos. [Ficha](https://www.rhs.org.uk/plants/10821/mammillaria-hahniana/details) · [Foto](https://commons.wikimedia.org/wiki/File:Cactaceae_Mammilliaria_hahniana.jpg)
- 82 · X069 Cactus mentón (Gymnocalycium baldianum). Tallo verde azulado de perfil bajo. Cada aréola remata sobre un pequeño mentón. [Ficha](https://www.rhs.org.uk/plants/106142/gymnocalycium-baldianum/details) · [Foto](https://commons.wikimedia.org/wiki/File:Gymnocalcium_baldianium.jpg)
- 83 · X070 Ferocactus (Ferocactus latispinus). Barril bajo con una espina central aplanada que forma un gancho hacia el suelo. [Ficha](https://www.rhs.org.uk/plants/116144/ferocactus-latispinus/details) · [Foto](https://commons.wikimedia.org/wiki/File:Flor_de_Ferocactus_latispinus.jpg)
- 84 · X071 Parodia dorada (Parodia leninghausii). Cilindros que se inclinan, con muchas costillas finas veladas por cerdas claras. [Ficha](https://www.rhs.org.uk/plants/117769/parodia-leninghausii/details) · [Foto](https://commons.wikimedia.org/wiki/File:Parodia_leninghausii.jpg)
- 85 · X072 Rebutia (Rebutia minuscula). Grupo de pequeños globos deprimidos en la cima. Las aréolas dibujan espirales bajas. [Ficha](https://www.rhs.org.uk/plants/14412/rebutia-minuscula/details) · [Foto](https://commons.wikimedia.org/wiki/File:Rebutia_minuscula1.jpg)
- 86 · X073 Copiapoa ceniza (Copiapoa cinerea). Piel de aspecto ceniciento y costillas redondeadas con pocas espinas oscuras. El fieltro del ápice es denso. [Ficha](https://www.corma.cl/wp-content/uploads/2020/03/cactaceas_chilenas_2013.pdf#page=22) · [Foto](https://commons.wikimedia.org/wiki/File:Copiapoa_cinerea_1.jpg)
- 87 · X074 Copiapoa humilde (Copiapoa humilis). Globos pequeños de tono oscuro que pueden dar brotes junto al cuello de la raíz. [Ficha](https://clasificacionespecies.mma.gob.cl/wp-content/uploads/2024/04/Copiapoa_humilis_19RCE_FINAL.pdf#page=1) · [Foto](https://www.inaturalist.org/photos/57753494)
- 88 · X075 Copiapoa de Coquimbo (Copiapoa coquimbana). Ramificaciones bajas forman un cojín de cabezas redondeadas y costillas con abultamientos. [Ficha](https://www.corma.cl/wp-content/uploads/2020/03/cactaceas_chilenas_2013.pdf#page=25) · [Foto](https://commons.wikimedia.org/wiki/File:Copiapoa_coquimbana_20.jpg)
- 89 · X076 Copiapoa de Paposo (Copiapoa gigantea). Columnas de color verde ceniza que forman grupos basales. El fieltro apical tiene tono anaranjado. [Ficha](https://www.corma.cl/wp-content/uploads/2020/03/cactaceas_chilenas_2013.pdf#page=24) · [Foto](https://commons.wikimedia.org/wiki/File:Copiapoa_gigantea_21.jpg)
- 90 · X077 Quisquito rosado (Eriosyce subgibbosa). Cuerpo alargado de costillas nodosas con aréolas lanosas y espinas oscuras. [Ficha](https://www.corma.cl/wp-content/uploads/2020/03/cactaceas_chilenas_2013.pdf#page=91) · [Foto](https://commons.wikimedia.org/wiki/File:Eriosyce_subgibbosa_20.jpg)

### 91–100 · 1 pendiente en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 91 · X078 Quisquito curvo (Eriosyce curvispina). Costillas con muescas debajo de las aréolas. Las espinas centrales se curvan hacia arriba. [Ficha](https://www.corma.cl/wp-content/uploads/2020/03/cactaceas_chilenas_2013.pdf#page=67) · [Foto](https://commons.wikimedia.org/wiki/File:Eriosyce_(Pyrrhocactus)_curvispinus.jpg)
- 92 · X079 Quisco chileno (Leucostele chiloensis). Sobre una base común se alzan varias columnas casi paralelas, con espinas que irradian de cada aréola. [Ficha](https://www.corma.cl/wp-content/uploads/2020/03/cactaceas_chilenas_2013.pdf#page=57) · [Foto](https://commons.wikimedia.org/wiki/File:Trichocereus_chiloensis_1.jpg)
- 93 · X080 Quisco costero (Leucostele litoralis). Tallos ramificados en la base que primero avanzan en diagonal y luego se levantan. [Ficha](https://www.cactaceasdechile.cl/2020/11/07/leucostele-itoralis/) · [Foto](https://commons.wikimedia.org/wiki/File:Echinopsis_chiloensis_ssp._littoralis_(Quisco_costero)_01.jpg)
- 94 · F035 Tomatillo (Physalis philadelphica). Mata bifurcada de hojas ovadas, ligeramente dentadas. [Ficha](https://plants.ces.ncsu.edu/plants/physalis-philadelphica/common-name/husk-tomato/) · [Foto](https://commons.wikimedia.org/wiki/File:Kluse_-_Physalis_philadelphica_-_Tomatillo_34_ies.jpg)
- 95 · F036 Uchuva (Physalis peruviana). Mata alta de hojas anchas y blandas, de base acorazonada. [Ficha](https://www.rhs.org.uk/plants/87740/physalis-peruviana-f/details) · [Foto](https://www.inaturalist.org/photos/95478382)
- 96 · F037 Okra (Abelmoschus esculentus). Eje erecto y hojas palmeadas de lóbulos profundos. [Ficha](https://www.rhs.org.uk/plants/71839/abelmoschus-esculentus/details) · [Foto](https://commons.wikimedia.org/wiki/File:Hong_Kong_Okra_Aug_25_2012.JPG)
- 97 · F039 Maíz dulce (Zea mays). Caña con hojas largas alternas en dos filas y raíces de sostén. [Ficha](https://www.depts.ttu.edu/plantresources/Pages/directories/landscape-info-sheets/edible-info/Zea-mays.php) · [Foto](https://commons.wikimedia.org/wiki/File:MatureSweetCorn.jpg)
- 98 · F040 Quínoa (Chenopodium quinoa). Tallo angular de hojas romboidales dentadas. [Ficha](https://www.rhs.org.uk/plants/140062/chenopodium-quinoa/details) · [Foto](https://www.inaturalist.org/photos/562247253)
- 99 · F041 Amaranto (Amaranthus caudatus). Hojas ovales y nervios destacados sobre un tallo erguido. [Ficha](https://plants.ces.ncsu.edu/plants/amaranthus-caudatus/common-name/foxtail-amaranth/) · [Foto](https://www.inaturalist.org/photos/39885081)
- 100 · F042 Pepino (Cucumis sativus). Guía con zarcillos y hojas angulosas sobre pecíolos largos. [Ficha](https://www.rhs.org.uk/plants/105568/cucumis-sativus/details) · [Foto](https://commons.wikimedia.org/wiki/File:Cucumis_sativus_0002.JPG)

### 101–101 · 0 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 101 · F043 Melón (Cucumis melo). Guía rastrera y hojas redondeadas de margen ondulado. [Ficha](https://www.rhs.org.uk/plants/105565/cucumis-melo/details) · [Foto](https://www.inaturalist.org/photos/443847972)

## Revisión de la tanda

- Los 11 bloques se subieron por separado. Hito del perfil 101 en fb020b4. Las 101 fotos se revisaron en orden de catálogo junto con las fichas. Se visualizaron en Chromium las 101 especies modeladas y los cuatro ejemplos del HTML con aumento y lupa.
- Se corrigieron los índices de la vista de órgano aislado, los polos de Sedum y la unión del vello con las crasas. La lupa comparte el shader por perfil, conserva los síntomas y evita duplicar las venas antiguas. Se corrigió la discontinuidad de las coordenadas radiales y se introdujo un giro acotado según semilla después de detectar coordenadas idénticas en capuchina.
- Las tres pruebas de tests/vivero/hojas2.test.js pasaron. Comprueban cobertura, semillas iguales y diferentes, guardado y reconstrucción de una siembra con brisa, controles del HTML y ausencia de venas en cactáceas. Verificar también npm test y npm run taller antes de publicar. El script de medición excluye la memoria del decodificador y de mapas de GPU.

### Empaquetado y modo foto

El primer recorrido de npm test detectó una regresión en el modo foto (711/712). Al reemplazar un material, la geometría aún podía tener coordenadas foliares sin el shader del estudio. La fotografía ahora comprueba el uniforme activo antes de omitir su acabado clásico. Pasó la prueba específica de dos ejemplares. Se regeneraron ambos HTML y se verificó el ZIP de Taller con un solo index.html, CRC correcto y contenido idéntico a las entradas del juego. El ZIP se regenera con npm run taller y queda en exportar/ (ignorado por Git).

## Resultado 1–101

La suite completa pasó 712/712 sin omisiones tras corregir el modo foto. El recorrido de tests/browser.js se ejecutó sin cambiar sus aserciones en una copia temporal con Playwright offline, interceptando las rutas HTTP locales de ambos HTML porque Chromium bloquea file://. Pasaron recorrido, interacción, recarga y arranque de producción. La optimización posterior sólo cambia el shader de distancia y los HTML generados. Tras ella se comprobaron de nuevo la vista normal y la lupa de las cuatro referencias, el ZIP y las 22 pruebas de hojas2, brisa, fotografia y taller. No se probaron dispositivos Android ni el ejecutable nativo Windows.

### Comparación con 307dff3

Se repitió node scripts/medir-hojas.js sobre una copia de los archivos originales y la versión nueva sin otras suites en marcha. Los tiempos incluyen medición y liberación de recursos y presentan variabilidad entre ejecuciones.

| Medición para 101 plantas | Base | Hojas 2.0 |
|---|---:|---:|
| Mediana de generación en ms | 1914 | 1416 |
| Bytes de geometría | 55 789 674 | 50 499 477 |
| Triángulos | 1 840 141 | 1 528 219 |
| Llamadas | 187 | 187 |
| HTML en bytes | 30 540 313 | 33 891 956 |

Los ocho mapas compartidos añaden hasta unos 10,8 MiB de textura RGBA8 con mipmaps por contexto si se usan todas las parejas. La reducción de geometría no implica un ahorro neto de memoria. La copia comprimida del launcher pesa 27 168 266 bytes.

En Chromium WebGL2 con SwiftShader, se alternaron 11 cuadros por versión tras precalentar. Se dibujaron las primeras 16 especies a edad 7, LOD 1, semilla 742 y brisa preparada, con 16 vistas de 200 × 200 y readPixels para sincronizar. El cálculo de relieve empieza a 42 píxeles de largo y se integra gradualmente hasta 78. En la comparación final las medianas fueron 749 y 791 ms por cuadro (+5,6 %). La prueba por software fue variable y no predice los FPS en hardware físico. Se conservó el filtrado del estudio, ya que reducirlo no mejoró de forma consistente el tiempo.

La primera tanda termina en F043, melón. La segunda empieza en catalogo[101].

## Segunda tanda autorizada · 102–202

Base b271727, rama desarrollo/hojas-102-202. Orden de src/vivero/catalogo.js. Mantener las 101 especies anteriores y no activar la tercera tanda. Actualizar el launcher con npm run build y subir dist/index.html y jugar/Invernadero.html a GitHub. No generar ZIP.

Se reutilizan los ocho mapas y el shader del HTML compartido, con valores relativos por especie en perfilesHojas.js. Se revisaron las fotos de Plantipedia, las descripciones de los ejemplares adultos y la geometría local. Los enlaces de cada ficha identifican las fuentes originales del catálogo. No implican consulta en línea o mediciones ópticas. En cada bloque se valida con node --test el grupo correspondiente de tests/vivero/hojas2.test.js antes del commit y del push.

### 102–111 · 91 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 102 · F044 Sandía (Citrullus lanatus). Tallos rastreros con zarcillos y hojas de lóbulos hendidos. [Ficha](https://plants.ces.ncsu.edu/plants/citrullus-lanatus/) · [Foto](https://commons.wikimedia.org/wiki/File:Taiwan_2009_Tainan_City_Organic_Farm_Watermelon_FRD_7962.jpg)
- 103 · F045 Zapallo italiano (Cucurbita pepo). Mata compacta de entrenudos cortos y hojas grandes profundamente recortadas. [Ficha](https://gardeningsolutions.ifas.ufl.edu/mastergardener/resources/plantid/vegetables/squash-zucchini/) · [Foto](https://commons.wikimedia.org/wiki/File:Courgette_J1.JPG)
- 104 · F046 Zapallo camote (Cucurbita maxima). Guía vigorosa y hojas redondeadas con pecíolos robustos. [Ficha](https://climbers.lsa.umich.edu/cucurbita-maxima/) · [Foto](https://commons.wikimedia.org/wiki/File:Cucurbita_maxima_%27Nagydobosi%27,_grey_pumpkin_on_the_vine_(SaatPilot).jpg)
- 105 · F047 Zapallo butternut (Cucurbita moschata). Guía de hojas de cinco lóbulos enlazada por zarcillos. [Ficha](https://plants.ces.ncsu.edu/plants/cucurbita-moschata/common-name/butternut-squash/) · [Foto](https://www.inaturalist.org/photos/224381765)
- 106 · F048 Calabaza de peregrino (Lagenaria siceraria). Guía larga de hojas anchas y base acorazonada. [Ficha](https://www.rhs.org.uk/plants/159502/lagenaria-siceraria/details) · [Foto](https://commons.wikimedia.org/wiki/File:Calabash_hanging.jpg)
- 107 · F052 Garbanzo (Cicer arietinum). Mata ramificada con hojas de numerosos folíolos y uno terminal. [Ficha](https://www.rhs.org.uk/plants/157692/cicer-arietinum/details/) · [Foto](https://www.inaturalist.org/photos/576946352)
- 108 · F053 Lenteja (Lens culinaris). Tallos delgados con pares de folíolos y zarcillos terminales. [Ficha](https://www.rhs.org.uk/plants/105588/lens-culinaris/details) · [Foto](https://commons.wikimedia.org/wiki/File:Llenties_maig.JPG)
- 109 · F055 Orégano (Origanum vulgare). Planta de brotes inclinados y hojas opuestas pequeñas y ovaladas. [Ficha](https://www.rhs.org.uk/plants/11923/origanum-vulgare/details) · [Foto](https://commons.wikimedia.org/wiki/File:Origanum_vulgare_-_harilik_pune.jpg)
- 110 · F056 Tomillo (Thymus vulgaris). Tallos delgados y bajos con hojas pequeñas de borde enrollado. [Ficha](https://www.rhs.org.uk/plants/18213/thymus-vulgaris/details) · [Foto](https://commons.wikimedia.org/wiki/File:Flowering_thyme.JPG)
- 111 · F057 Romero (Salvia rosmarinus). Ramificación leñosa con pares de hojas estrechas de envés blanquecino. [Ficha](https://www.rhs.org.uk/plants/384211/salvia-rosmarinus-ro/details) · [Foto](https://commons.wikimedia.org/wiki/File:Rosemary_in_bloom.JPG)

### 112–121 · 81 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 112 · F058 Salvia culinaria (Salvia officinalis). Hojas alargadas y rugosas con nervios hundidos y superficie afelpada. [Ficha](https://www.rhs.org.uk/plants/16356/salvia-officinalis/details) · [Foto](https://commons.wikimedia.org/wiki/File:(MHNT)_Salvia_officinalis_flowers.jpg)
- 113 · F059 Menta verde (Mentha spicata). Follaje verde de margen aserrado y nuevos brotes a ras del suelo. [Ficha](https://www.rhs.org.uk/plants/11055/mentha-spicata/details) · [Foto](https://commons.wikimedia.org/wiki/File:Minze.jpg)
- 114 · F020 Oca (Oxalis tuberosa). Tres folíolos acorazonados por hoja. Los nuevos tubérculos anillados crecen al final de estolones. [Ficha](https://cipotato.org/es/raices-y-tuberculos/oca-ulluco-y-mashua/) · [Foto](https://commons.wikimedia.org/wiki/File:Oxalis_tuberosa_above_ground.jpg)
- 115 · F021 Olluco (Ullucus tuberosus). Tallos carnosos y rastreros con láminas enteras. Los estolones terminan en reservas redondeadas. [Ficha](https://cipotato.org/es/raices-y-tuberculos/oca-ulluco-y-mashua/) · [Foto](https://www.inaturalist.org/photos/345131920)
- 116 · F022 Mashua (Tropaeolum tuberosum). Guías trepadoras con hojas peltadas y lobuladas. Los nuevos tubérculos se ensanchan en el extremo distal. [Ficha](https://cipotato.org/es/raices-y-tuberculos/oca-ulluco-y-mashua/) · [Foto](https://www.inaturalist.org/photos/123796724)
- 117 · F023 Topinambur (Helianthus tuberosus). Tallo erguido y hojas ásperas. Los tallos subterráneos engrosan en los extremos. [Ficha](https://plants.ces.ncsu.edu/plants/helianthus-tuberosus/) · [Foto](https://commons.wikimedia.org/wiki/File:Sunroot_top.jpg)
- 118 · F024 Camote (Ipomoea batatas). Guías tendidas y hojas acorazonadas o lobuladas. Las raíces se engrosan gradualmente hacia el centro. [Ficha](https://plants.ces.ncsu.edu/plants/ipomoea-batatas/) · [Foto](https://www.inaturalist.org/photos/46541834)
- 119 · F025 Yacón (Smallanthus sonchifolius). Pares de hojas anchas sobre tallos altos. Un haz de raíces carnosas cuelga de la corona. [Ficha](https://cipotato.org/es/raices-y-tuberculos/yacon/) · [Foto](https://commons.wikimedia.org/wiki/File:Plant-Yacon-2007.JPG)
- 120 · F026 Ajo (Allium sativum). Las hojas planas se arquean en abanico. Los dientes se agrupan alrededor del eje bajo túnicas claras. [Ficha](https://plants.ces.ncsu.edu/plants/allium-sativum/) · [Foto](https://www.inaturalist.org/photos/387357317)
- 121 · F027 Jengibre (Zingiber officinale). Rizoma ramificado bajo pseudotallos con hojas estrechas en dos hileras. [Ficha](https://plants.ces.ncsu.edu/plants/zingiber-officinale/) · [Foto](https://commons.wikimedia.org/wiki/File:Fresh_ginger.jpg)

### 122–131 · 71 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 122 · F028 Cúrcuma (Curcuma longa). Hojas anchas con nervadura central marcada. Los dedos laterales nacen del rizoma madre. [Ficha](https://plants.ces.ncsu.edu/plants/curcuma-longa/) · [Foto](https://commons.wikimedia.org/wiki/File:Turmeric_inflorescence.jpg)
- 123 · F029 Malanga (Colocasia esculenta). Las láminas peltadas se sostienen en pecíolos largos. Alrededor del cormo se forman cormelos. [Ficha](https://plants.ces.ncsu.edu/plants/colocasia-esculenta/) · [Foto](https://commons.wikimedia.org/wiki/File:Colocasia_esculenta_-_amantedarmanin_-_32648831.jpeg)
- 124 · F061 Frutilla (Fragaria × ananassa). La corona emite estolones. El receptáculo se agranda y deja los aquenios en la superficie. [Ficha](https://extension.umn.edu/agriculture/specialty-crops/commercial-fruit-production/strawberry-farming/how-strawberry-plants-grow) · [Foto](https://commons.wikimedia.org/wiki/File:Fruits_of_Fragaria_%C3%97_ananassa.JPG)
- 125 · F062 Frutilla chilena (Fragaria chiloensis). Roseta baja, hojas robustas y estolones largos. La selección blanca conserva los aquenios teñidos. [Ficha](https://www.scielo.cl/scielo.php?pid=S0719-38902024000100198&script=sci_arttext) · [Foto](https://www.inaturalist.org/photos/345381947)
- 126 · F063 Espárrago (Asparagus officinalis). Los turiones de escamas apretadas se ramifican si permanecen en la planta. [Ficha](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-asparagus) · [Foto](https://commons.wikimedia.org/wiki/File:Green_Asparagus_New_York_11_May_2006.jpg)
- 127 · F064 Alcachofa (Cynara cardunculus). Roseta de hojas hendidas verde grisáceo. Las brácteas se cierran en torno al capítulo inmaduro. [Ficha](https://plants.ces.ncsu.edu/plants/cynara-cardunculus-scolymus-group/) · [Foto](https://commons.wikimedia.org/wiki/File:Artichoke_J1.jpg)
- 128 · F065 Ruibarbo (Rheum rhabarbarum). Pecíolos gruesos sostienen láminas grandes y onduladas. La pieza aislada permite ver la unión del pecíolo y la hoja. [Ficha](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-rhubarb) · [Foto](https://commons.wikimedia.org/wiki/File:Rheum_rhabarbarum_-_rhubarb.jpg)
- 129 · F066 Frambuesa (Rubus idaeus). Folíolos dentados. Al separar la frambuesa el receptáculo queda en la planta y el fruto conserva una cavidad. [Ficha](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-raspberries-in-the-home-garden) · [Foto](https://commons.wikimedia.org/wiki/File:Fert%C5%91di_k%C3%A1rmin_m%C3%A1lna.JPG)
- 130 · F067 Zarzamora (Rubus ulmifolius). Las cañas se arquean. Las drupéolas pasan por rojo antes de oscurecerse y el fruto conserva el receptáculo. [Ficha](https://plants.ces.ncsu.edu/plants/rubus/common-name/blackberry/) · [Foto](https://commons.wikimedia.org/wiki/File:Blackberries_Rubus_ulmifolius2.jpg)
- 131 · F068 Grosellero rojo (Ribes rubrum). Racimos largos y colgantes. Cada baya conserva una pequeña cicatriz floral. [Ficha](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-currants-and-gooseberries-in-the-home-garden) · [Foto](https://commons.wikimedia.org/wiki/File:Ribes_rubrum_1.jpg)

Las láminas palmeadas de rejilla abierta usan el patrón 4 desde el pecíolo. Las radiales cerradas mantienen el patrón 3. El espárrago sólo recibe textura fina en escamas y cladodios, sin nervios anchos en los tallos.

### 132–141 · 61 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 132 · F069 Cassis (Ribes nigrum). Los racimos son cortos y las bayas oscuras conservan un cáliz seco en el extremo. [Ficha](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-currants-and-gooseberries-in-the-home-garden) · [Foto](https://commons.wikimedia.org/wiki/File:Ribes_nigrum_a1.JPG)
- 133 · F070 Grosella espinosa (Ribes uva-crispa). Hojas lobuladas y bayas solitarias con líneas longitudinales más claras. [Ficha](https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/growing-currants-and-gooseberries-in-the-home-garden) · [Foto](https://commons.wikimedia.org/wiki/File:Gooseberry_closeup.jpg)
- 134 · F071 Arándano (Vaccinium corymbosum). Hojas alternas ovaladas, con venas arqueadas y tonos rojizos en otoño. [Ficha](https://plants.ces.ncsu.edu/plants/vaccinium-corymbosum/) · [Foto](https://commons.wikimedia.org/wiki/File:Vaccinium_corymbosum(01).jpg)
- 135 · F072 Murta o murtilla (Ugni molinae). Las ramillas llevan pares opuestos de hojas pequeñas y brillantes. [Ficha](https://www.rhs.org.uk/plants/18573/ugni-molinae/details) · [Foto](https://commons.wikimedia.org/wiki/File:Ugni_molinae.jpg)
- 136 · F073 Limonero (Citrus × limon). Láminas ovaladas de ápice agudo y pecíolo estrecho. El limón se alarga hacia el extremo. [Ficha](https://plants.ces.ncsu.edu/plants/citrus-x-limon/) · [Foto](https://commons.wikimedia.org/wiki/File:P1030323.JPG)
- 137 · F074 Limón sutil (Citrus × aurantiifolia). Ramificación espinosa y hojas elípticas pequeñas, de pecíolo algo alado. [Ficha](https://plants.ces.ncsu.edu/plants/citrus-x-aurantiifolia/) · [Foto](https://www.inaturalist.org/photos/304455026)
- 138 · F075 Naranjo dulce (Citrus × sinensis). Los pecíolos de alas angostas sostienen hojas firmes en una copa redondeada. [Ficha](https://plants.ces.ncsu.edu/plants/citrus-x-sinensis/) · [Foto](https://commons.wikimedia.org/wiki/File:Orange_on_the_tree.jpg)
- 139 · F076 Mandarino (Citrus reticulata). Hojas angostas alternas sobre ramas flexibles. La piel del fruto tiene surcos suaves. [Ficha](https://www.rhs.org.uk/plants/136064/citrus-reticulata-f/details) · [Foto](https://commons.wikimedia.org/wiki/File:Citrus_reticulata_April_2013_Nordbaden.JPG)
- 140 · F077 Pomelo (Citrus × paradisi). El pecíolo tiene alas anchas y la lámina es grande. Los racimos arquean las ramas. [Ficha](https://plants.ces.ncsu.edu/plants/citrus-x-paradisi/) · [Foto](https://commons.wikimedia.org/wiki/File:Grapefruits_-_whole-halved-segments.jpg)
- 141 · F078 Kumquat (Citrus japonica). Hojas lanceoladas pequeñas, copa tupida y frutos de tamaño reducido. [Ficha](https://www.rhs.org.uk/plants/83394/citrus-japonica-f/details) · [Foto](https://commons.wikimedia.org/wiki/File:Citrus_japonica.jpg)

### 142–151 · 51 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 142 · F079 Manzano (Malus domestica). Brotes cortos con hojas ovales de borde aserrado. En el fruto se hunden ambos polos. [Ficha](https://plants.ces.ncsu.edu/plants/malus-domestica/) · [Foto](https://commons.wikimedia.org/wiki/File:Malus_domestica_a1.jpg)
- 143 · F080 Peral (Pyrus communis). Ramas ascendentes. Las hojas brillantes tienen pecíolos largos y ápices finos. [Ficha](https://plants.ces.ncsu.edu/plants/pyrus-communis/) · [Foto](https://commons.wikimedia.org/wiki/File:Pears.jpg)
- 144 · F081 Membrillero (Cydonia oblonga). Láminas anchas de borde entero. El fruto anguloso es más ancho hacia la base. [Ficha](https://www.rhs.org.uk/plants/5160/cydonia-oblonga-f/details) · [Foto](https://commons.wikimedia.org/wiki/File:Cydonia_oblonga_%27Portugal%27_5Dsr_2392.jpg)
- 145 · F082 Duraznero (Prunus persica). Hojas largas y angostas de borde fino. La drupa tiene un surco longitudinal. [Ficha](https://plants.ces.ncsu.edu/plants/prunus-persica/) · [Foto](https://commons.wikimedia.org/wiki/File:Prunus_persica_-_Peach_Hungary.jpg)
- 146 · F083 Damasco (Prunus armeniaca). Hojas redondeadas con punta corta sobre pecíolos rojizos, drupas de surco suave. [Ficha](https://plants.ces.ncsu.edu/plants/prunus-armeniaca/) · [Foto](https://commons.wikimedia.org/wiki/File:Apricots.jpg)
- 147 · F084 Cerezo (Prunus avium). Hojas colgantes de margen doblemente dentado y glándulas en el pecíolo. [Ficha](https://plants.ces.ncsu.edu/plants/prunus-avium/) · [Foto](https://commons.wikimedia.org/wiki/File:Prunus_avium_fruit.jpg)
- 148 · F085 Guindo (Prunus cerasus). Ramas arqueadas, hojas pequeñas aserradas y drupas rojas agrupadas. [Ficha](https://plants.ces.ncsu.edu/plants/prunus-cerasus/) · [Foto](https://commons.wikimedia.org/wiki/File:Sauerkirschen.jpg)
- 149 · F086 Ciruelo europeo (Prunus domestica). Hojas alternas algo obovadas y dentadas. Las ciruelas ovales llevan una sutura lateral. [Ficha](https://plants.ces.ncsu.edu/plants/prunus-domestica/) · [Foto](https://commons.wikimedia.org/wiki/File:Fruits_Prunus_domestica.jpg)
- 150 · F087 Almendro (Prunus dulcis). Hojas lanceoladas finamente aserradas. La cubierta se abre al madurar. [Ficha](https://www.rhs.org.uk/plants/13964/prunus-dulcis/details) · [Foto](https://commons.wikimedia.org/wiki/File:Kulturmandel_unreife_Fr%C3%BCchte.JPG)
- 151 · F088 Nogal (Juglans regia). Hojas compuestas con folíolo terminal mayor. Los frutos están envueltos por el ruezno verde. [Ficha](https://plants.ces.ncsu.edu/plants/juglans-regia/) · [Foto](https://commons.wikimedia.org/wiki/File:Juglans_regia_Echte_Walnussfrucht_3.jpg)

### 152–161 · 41 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 152 · F089 Avellano europeo (Corylus avellana). Hojas redondeadas de pie acorazonado con dientes dobles. La nuez queda entre brácteas. [Ficha](https://plants.ces.ncsu.edu/plants/corylus-avellana/) · [Foto](https://commons.wikimedia.org/wiki/File:Hazelnoten_aan_een_hazelaar_19-08-2026_(d.j.b.)_02.jpg)
- 153 · F090 Castaño (Castanea sativa). Láminas lanceoladas con dientes grandes. El erizo cubierto de espinas se abre en valvas. [Ficha](https://plants.ces.ncsu.edu/plants/castanea-sativa/) · [Foto](https://commons.wikimedia.org/wiki/File:Castanea_sativa_-_Anatolian_sweet_chestnut,_2018-08-18_03.jpg)
- 154 · O024 Verbena de jardín (Glandularia × hybrida). Pares de hojas recortadas flanquean las guías rastreras. [Ficha](https://www.rhs.org.uk/plants/354300/glandularia-%C3%97-hybrida/details) · [Foto](https://www.inaturalist.org/photos/401525671)
- 155 · O025 Lantana (Lantana camara). Pares opuestos con textura rugosa y borde dentado. [Ficha](https://plants.ces.ncsu.edu/plants/lantana-camara/common-name/common-lantana/) · [Foto](https://commons.wikimedia.org/wiki/File:LantanaFlowerLeaves.jpg)
- 156 · O026 Hibisco o rosa china (Hibiscus rosa-sinensis). Láminas alternas de ápice agudo y grandes dientes laterales. [Ficha](https://plants.ces.ncsu.edu/plants/hibiscus-rosa-sinensis/) · [Foto](https://commons.wikimedia.org/wiki/File:Hibiscus_Brilliant.jpg)
- 157 · O027 Bugambilia (Bougainvillea glabra). Guías arqueadas con espinas en los nudos y hojas alternas enteras. [Ficha](https://plants.ces.ncsu.edu/plants/bougainvillea-glabra/) · [Foto](https://commons.wikimedia.org/wiki/File:Bugenwilla.D%C5%82ugo_kwitnaca_roslina.jpg)
- 158 · O028 Margarita del Cabo (Osteospermum ecklonis). Las hojas alargadas muestran dientes espaciados hacia la punta. [Ficha](https://www.rhs.org.uk/plants/46928/osteospermum-ecklonis/details) · [Foto](https://commons.wikimedia.org/wiki/File:Dimorphoteca_ecklonis,_Botanical_garden_of_Barcelona.jpg)
- 159 · O029 Gazania (Gazania rigens). Hojas largas que nacen en la corona y abren una roseta baja. [Ficha](https://plants.ces.ncsu.edu/plants/gazania-rigens/) · [Foto](https://commons.wikimedia.org/wiki/File:Gazania_rigens-2.jpg)
- 160 · O030 Margarita arbustiva (Argyranthemum frutescens). Láminas recortadas en segmentos finos sobre ramas abiertas. [Ficha](https://www.rhs.org.uk/plants/1531/argyranthemum-frutescens/details) · [Foto](https://commons.wikimedia.org/wiki/File:Argyranthemum_frutescens_subsp._canariae.JPG)
- 161 · O031 Crisantemo (Chrysanthemum × morifolium). Hojas alternas con lóbulos y márgenes dentados. [Ficha](https://plants.ces.ncsu.edu/plants/chrysanthemum-x-morifolium/common-name/chrysanthemum/) · [Foto](https://commons.wikimedia.org/wiki/File:Chrysanthemum.JPG)

### 162–171 · 31 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 162 · O032 Rosal de China (Rosa chinensis). Folíolos dentados en un raquis impar y aguijones curvos en la rama. [Ficha](https://plants.ces.ncsu.edu/plants/rosa-chinensis/common-name/china-rose/) · [Foto](https://commons.wikimedia.org/wiki/File:Rosa_chinensis.jpg)
- 163 · O033 Jazmín común (Jasminum officinale). Hojas opuestas compuestas con un folíolo terminal más grande. [Ficha](https://plants.ces.ncsu.edu/plants/jasminum-officinale/) · [Foto](https://www.inaturalist.org/photos/266563724)
- 164 · O034 Jazmín estrella (Trachelospermum jasminoides). Los pares de hojas coriáceas nacen en ángulo recto respecto del par anterior. [Ficha](https://plants.ces.ncsu.edu/plants/trachelospermum-jasminoides/) · [Foto](https://commons.wikimedia.org/wiki/File:Trachelospermum_jasminoides1215878198.jpg)
- 165 · O035 Glicina (Wisteria sinensis). Tallos volubles con hojas compuestas de folíolos opuestos y uno terminal. [Ficha](https://plants.ces.ncsu.edu/plants/wisteria-sinensis/) · [Foto](https://commons.wikimedia.org/wiki/File:Chinesischer_Blauregen_Detail_Bl%C3%BCtentraube.JPG)
- 166 · O036 Madreselva (Lonicera periclymenum). Dos hojas ovales por nudo en una guía arqueada. [Ficha](https://plants.ces.ncsu.edu/plants/lonicera-periclymenum/common-name/honeysuckle/) · [Foto](https://www.inaturalist.org/photos/202759401)
- 167 · O037 Alegría del hogar (Impatiens walleriana). Tallos carnosos con hojas puntiagudas de borde crenado. [Ficha](https://plants.ces.ncsu.edu/plants/impatiens-walleriana/) · [Foto](https://commons.wikimedia.org/wiki/File:Impatienswalleriana.jpg)
- 168 · O038 Hortensia (Hydrangea macrophylla). Pares de láminas muy anchas con nervios destacados que llegan a los dientes. [Ficha](https://plants.ces.ncsu.edu/plants/hydrangea-macrophylla/) · [Foto](https://commons.wikimedia.org/wiki/File:(Natural)_Hydrangea_macrophylla,_Iwafune,_Isumi,_Chiba,_Japan_2.jpg)
- 169 · O039 Chilco (Fuchsia magellanica). Hojas opuestas o de a tres en nudos de ramas delgadas y arqueadas. [Ficha](https://plants.ces.ncsu.edu/plants/fuchsia-magellanica/) · [Foto](https://commons.wikimedia.org/wiki/File:Fuchsia_magellanica.jpg)
- 170 · O040 Camelia (Camellia japonica). Hojas coriáceas, alternas, finamente aserradas y de verde intenso. [Ficha](https://plants.ces.ncsu.edu/plants/camellia-japonica/) · [Foto](https://commons.wikimedia.org/wiki/File:Camellia_japonica_%27Pink_Perfection%27.jpg)
- 171 · O041 Azalea (Rhododendron simsii). Hojas pequeñas dispuestas muy juntas cerca de los ápices. [Ficha](https://www.rhs.org.uk/plants/15682/rhododendron-simsii-ea/details) · [Foto](https://commons.wikimedia.org/wiki/File:Rhododendron_simsii-bunga_2-Lany_pirna.jpg)

### 172–181 · 21 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 172 · O042 Gardenia (Gardenia jasminoides). Pares de hojas verde oscuro, enteras, con nervadura marcada. [Ficha](https://plants.ces.ncsu.edu/plants/gardenia-jasminoides/) · [Foto](https://commons.wikimedia.org/wiki/File:Gardenia_jasminoides_flower_Argentina.jpg)
- 173 · O043 Rododendro (Rhododendron ponticum). Láminas alargadas y enteras que se agrupan en los extremos de las ramas. [Ficha](https://plants.ces.ncsu.edu/plants/rhododendron-ponticum/) · [Foto](https://commons.wikimedia.org/wiki/File:Rhododendron_ponticum_ssp._baeticum_in_Cambarinho_Botanical_Reserve,_Portugal.JPG)
- 174 · O044 Tulipán (Tulipa gesneriana). Hojas anchas lanceoladas y glaucas que abrazan el tallo en nudos sucesivos. [Ficha](https://www.rhs.org.uk/plants/18512/tulipa-gesneriana/details) · [Foto](https://commons.wikimedia.org/wiki/File:%D7%A6%D7%91%D7%A2%D7%95%D7%A0%D7%99%D7%9D.JPG)
- 175 · O045 Narciso (Narcissus pseudonarcissus). Las hojas lineales forman un haz basal independiente del escapo sin hojas. [Ficha](https://www.rhs.org.uk/plants/11388/narcissus-pseudonarcissus-13/details) · [Foto](https://commons.wikimedia.org/wiki/File:Narcissus_pseudonarcissus_flower_300303.jpg)
- 176 · O046 Jacinto (Hyacinthus orientalis). Hojas basales acanaladas rodean la vara gruesa y recta. [Ficha](https://www.rhs.org.uk/plants/53644/hyacinthus-orientalis/details) · [Foto](https://commons.wikimedia.org/wiki/File:Hyacinth_flower.jpg)
- 177 · O047 Azucena (Lilium candidum). De la base surgen hojas más grandes. Las superiores se disponen en espiral. [Ficha](https://www.rhs.org.uk/plants/10162/lilium-candidum-ixb-a/details) · [Foto](https://commons.wikimedia.org/wiki/File:ShoshanTzachor-2-wiki-Zachi-Evenor.jpg)
- 178 · O048 Gladiolo (Gladiolus × hortulanus). Las hojas en espada se distribuyen en abanico alrededor de la vara. [Ficha](https://www.rhs.org.uk/plants/gladioli) · [Foto](https://www.inaturalist.org/photos/315936645)
- 179 · O049 Fresia (Freesia refracta). Dos filas de hojas estrechas flanquean el eje que se curva en la punta. [Ficha](https://www.rhs.org.uk/plants/167652/freesia-refracta/details) · [Foto](https://commons.wikimedia.org/wiki/File:FreesiaRefracta1.JPG)
- 180 · O050 Crocus (Crocus vernus). Hojas finas con una franja central clara nacen junto a la base floral. [Ficha](https://www.rhs.org.uk/plants/29659/crocus-vernus/details) · [Foto](https://commons.wikimedia.org/wiki/File:Crocus_vernus_with_bee.jpg)
- 181 · O051 Agapanto (Agapanthus praecox). Las hojas acintadas basales se arquean a los lados de una vara desnuda. [Ficha](https://www.rhs.org.uk/plants/625/agapanthus-praecox/details) · [Foto](https://www.inaturalist.org/photos/242756989)

### 182–191 · 11 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 182 · O052 Lirio barbado (Iris germanica). Las hojas planas en espada se solapan desde la base en dos filas. [Ficha](https://www.rhs.org.uk/plants/9256/iris-germanica/details) · [Foto](https://commons.wikimedia.org/wiki/File:Iris_Germanica_2012-2.jpg)
- 183 · O053 Dalia (Dahlia pinnata). Los nudos opuestos sostienen hojas divididas en folíolos aserrados. [Ficha](https://www.rhs.org.uk/plants/183726/dahlia-pinnata/details) · [Foto](https://commons.wikimedia.org/wiki/File:Borboletas_em_Mini-D%C3%A1lias.JPG)
- 184 · O054 Hemerocallis (Hemerocallis fulva). Hojas largas de base estrecha se curvan en arcos desde la corona. [Ficha](https://www.rhs.org.uk/plants/8622/hemerocallis-fulva/details) · [Foto](https://commons.wikimedia.org/wiki/File:H%C3%A9m%C3%A9rocalle_fauve_(Hemerocallis_fulva)_en_juin.jpg)
- 185 · O055 Peonía (Paeonia lactiflora). Pecíolos alternos sostienen hojas divididas con folíolos recortados. [Ficha](https://www.rhs.org.uk/plants/12123/paeonia-lactiflora/details) · [Foto](https://commons.wikimedia.org/wiki/File:Lactiflora1b.UME.jpg)
- 186 · O056 Achira (Canna indica). La hoja ancha emerge enrollada de una vaina y revela venas laterales paralelas. [Ficha](https://www.rhs.org.uk/plants/3001/canna-indica/details) · [Foto](https://www.inaturalist.org/photos/463932124)
- 187 · O057 Ave del paraíso (Strelitzia reginae). Pecíolos largos en abanico sostienen limbos ovales firmes de nervio central grueso. [Ficha](https://www.rhs.org.uk/plants/17807/strelitzia-reginae/details) · [Foto](https://commons.wikimedia.org/wiki/File:Ave-do-para%C3%ADso,_Strelitzia_reginae,_em_Bag%C3%A9,_Rio_Grande_do_Sul,_Brasil_-_55211233712.jpg)
- 188 · O058 Alstroemeria o lirio del campo (Alstroemeria ligtu). Las hojas alternas giran sobre la base hasta invertir el limbo. [Ficha](https://fundacionphilippi.cl/catalogo/alstroemeria-ligtu-ssp-ligtu/) · [Foto](https://commons.wikimedia.org/wiki/File:Alstoemeria_ligtu_splendens_(8383790249).jpg)
- 189 · O059 Añañuca roja (Phycella cyrtanthoides). Hojas acintadas de origen basal enmarcan la vara sin hojas. [Ficha](https://fundacionphilippi.cl/catalogo/phycella-cyrtanthoides/) · [Foto](https://commons.wikimedia.org/wiki/File:Cyrtanthus-like_phycella_imported_from_iNaturalist_photo_234172933_on_27_October_2023.jpg)
- 190 · O060 Copihue (Lapageria rosea). Guía voluble de hojas alternas y coriáceas, con nervaduras nacidas en la base. [Ficha](https://fundacionphilippi.cl/catalogo/lapageria-rosea/) · [Foto](https://www.inaturalist.org/photos/31403989)
- 191 · O061 Arrayán (Luma apiculata). Ramillas de corteza canela con pares de hojas ovaladas de ápice fino. [Ficha](https://fundacionphilippi.cl/catalogo/luma-apiculata/) · [Foto](https://commons.wikimedia.org/wiki/File:Parque_Nacional_Los_Arrayanes.jpg)

### 192–201 · 1 pendiente en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 192 · O062 Canelo (Drimys winteri). Hojas oblongas de envés pálido se agrupan en los extremos de las ramas. [Ficha](https://fundacionphilippi.cl/catalogo/drimys-winteri-var-chilensis/) · [Foto](https://commons.wikimedia.org/wiki/File:Drimys_winteri.jpg)
- 193 · O063 Notro (Embothrium coccineum). Las hojas alternas y enteras acompañan grupos florales en las ramas. [Ficha](https://fundacionphilippi.cl/catalogo/embothrium-coccineum/) · [Foto](https://commons.wikimedia.org/wiki/File:Embothrium_coccineum_001.jpg)
- 194 · O076 Monstera o costilla de Adán (Monstera deliciosa). Hojas jóvenes enteras. Las nuevas láminas maduras se despliegan con perforaciones y cortes marginales. [Ficha](https://plants.ces.ncsu.edu/plants/monstera-deliciosa/) · [Foto](https://www.inaturalist.org/photos/186740917)
- 195 · O077 Ficus benjamina (Ficus benjamina). Las ramillas se inclinan bajo las hojas alternas, pequeñas y acabadas en punta larga. [Ficha](https://plants.ces.ncsu.edu/plants/ficus-benjamina/) · [Foto](https://commons.wikimedia.org/wiki/File:Starr-080608-7576-Ficus_benjamina-habit_with_Laysan_albatross-Gym_Sand_Island-Midway_Atoll_(24823189861).jpg)
- 196 · O078 Ficus lyrata (Ficus lyrata). Las hojas grandes se estrechan en la cintura y se ensanchan hacia el extremo, con nervios pálidos. [Ficha](https://plants.ces.ncsu.edu/plants/ficus-lyrata/) · [Foto](https://commons.wikimedia.org/wiki/File:Starr_031108-0130_Ficus_lyrata.jpg)
- 197 · O079 Gomero (Ficus elastica). Hojas alternas elípticas y gruesas con nervio claro. Una estípula rojiza envuelve la hoja apical. [Ficha](https://plants.ces.ncsu.edu/plants/ficus-elastica/) · [Foto](https://commons.wikimedia.org/wiki/File:Ficus_elastica_leaves_02.JPG)
- 198 · O080 Espatifilo o cuna de Moisés (Spathiphyllum wallisii). Las hojas lanceoladas se arquean desde la base. Nervios laterales marcan pliegues suaves. [Ficha](https://www.rhs.org.uk/plants/17623/spathiphyllum-wallisii/details) · [Foto](https://commons.wikimedia.org/wiki/File:Peace_lily_-_1_-_cropped.jpg)
- 199 · O081 Anturio (Anthurium andraeanum). Hojas acorazonadas y brillantes en pecíolos largos. El seno basal marca su inserción. [Ficha](https://plants.ces.ncsu.edu/plants/anthurium-andraeanum/) · [Foto](https://commons.wikimedia.org/wiki/File:AnthuriumAndraenum.jpg)
- 200 · O082 Potus (Epipremnum aureum). Láminas asimétricas con jaspeado sectorial y una vaina corta en la base de cada pecíolo. [Ficha](https://plants.ces.ncsu.edu/plants/epipremnum-aureum/) · [Foto](https://commons.wikimedia.org/wiki/File:Money_Plant_(Epipremnum_aureum)_4.jpg)
- 201 · O083 Filodendro corazón (Philodendron hederaceum). Las hojas con seno profundo alternan sobre guías flexibles. Los catáfilos viejos toman tono pardo. [Ficha](https://plants.ces.ncsu.edu/plants/philodendron-hederaceum/) · [Foto](https://commons.wikimedia.org/wiki/File:Philodendron_scandens_subsp_oxycardium2.jpg)

### 202 · 0 pendientes en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 202 · O084 Calatea orbifolia (Goeppertia orbifolia). Pecíolos largos sostienen hojas anchas, casi circulares, cruzadas por bandas plateadas. [Ficha](https://plants.ces.ncsu.edu/plants/goeppertia-orbifolia/) · [Foto](https://www.inaturalist.org/photos/205975491)

### Verificación de identidades y niveles de detalle

Los bloques de esta tanda quedaron en 88b1cc4, da27f45, 8d47d3d, a03089c, f545e73, 7e5f090, 6f67f7b, d9d4bd5, 128c0a8, ff714a1 y db5e5e3. Los once se publicaron individualmente en desarrollo/hojas-102-202.

- Se marcaron las láminas y, para el espárrago, escamas y cladodios. Los modelos de reservas, frutales, jardín, bulbosas e interior omiten tubos de nervaduras donde actúa el mapa. Las hojas de interior pasan su propia cuadrícula a Malla.limbo, respetan los huecos de la monstera y distinguen el envés por la orientación de los triángulos. Se conservan las espatas, el nervio coloreado del gomero, el jaspeado y las bandas de la calatea.
- En la revisión de los perfiles completos se detectaron 816 repeticiones de identidad entre 8 869 láminas a edad 7 en LOD 1. El ángulo podía coincidir entre ramas. Se usaron identificadores de nudo, estolón y folíolo en los casos afectados. Se mantuvieron las agrupaciones de poda.
- Tras la corrección se contaron 8 869 láminas adultas en LOD 1, 8 099 a edad 5 en LOD 0 con variante 1 y 5 774 a edad 3 en LOD 1, sin repeticiones dentro de cada ejemplar ni coordenadas o colores no finitos. En LOD 2 las 101 plantas prescinden del atributo foliar.
- Pasaron las 29 pruebas de node --test tests/vivero/hojas2.test.js. Incluyen la comprobación de identidades en las 101 especies de esta tanda, la comparación de semillas por bloque y la reconstrucción de posición, color, relieve y brisa tras serializar la partida con lechuga, frutilla, jazmín común y calatea.

### Modo foto en las plantas de interior

La primera corrida general pasó 737 de 738 pruebas. En O077, el ficus benjamina, el modo foto no podía refinar una cuadrícula completa porque el índice final de la celda se había desplazado al orientar el envés. Se conservó la diagonal de cada celda y se ordenaron sus dos triángulos igual que en Malla.banda. Ahora la vista lejana y el modo foto reconocen las cuadrículas completas. Sus comprobaciones de integridad excluyen las perforadas. Pasaron las cuatro pruebas de tests/vivero/fotografia.test.js, incluida la comprobación de las 303 especies adultas. Se conservan las aserciones originales.

### Comparación con b271727

Las 101 filas de perfilesHojas.js añadidas son distintas. Se usan 71 patrones pinnados, 15 paralelos, cinco radiales cerrados, nueve palmeados abiertos y un perfil sin red visible. Se mantuvieron los mapas de la primera tanda y no se añadieron archivos de textura. Se visualizaron las 101 plantas en Chromium con brisa, las últimas 15 con el material de lupa y una muestra de 16 en primer plano. WebGL no devolvió errores. Algunas tomas cercanas quedaron parcialmente tapadas por otras partes de la planta.

Para repetir la medición de generación, ejecutar node scripts/medir-hojas.js 2. Usar el mismo script en la base y en la versión nueva con las dependencias instaladas, sin otras pruebas en paralelo. Edad 7, variante 0, semilla 742 y LOD 1. Mediana de cinco vueltas tras una de calentamiento, incluida la liberación de las mallas.

| 101 plantas | b271727 | Segunda tanda |
|---|---:|---:|
| Generación en ms | 2 193 | 1 265 |
| Geometría en bytes | 48 534 264 | 47 916 615 |
| Triángulos | 1 627 506 | 1 498 770 |
| Llamadas de dibujo | 202 | 202 |
| HTML en bytes | 33 891 956 | 33 897 666 |

Las mediciones de generación oscilaron entre 1 301 y 2 552 ms en la base y entre 1 039 y 1 716 ms en la segunda tanda. La geometría baja un 1,3 % y los triángulos un 7,9 %. El recuento de bytes excluye el coste del programa, las texturas y la memoria temporal de decodificación.

### Coste de renderizado y cierre 102–202

Chromium con WebGL2 y SwiftShader en Linux. Se dibujaron simultáneamente las especies 102, 109, 115, 122, 129, 135, 142, 149, 155, 162, 169, 175, 182, 189, 195 y 202. Vistas de 200 × 200 en una cuadrícula de 800 × 800 con antialias, brisa preparada y readPixels para sincronizar. Dos cuadros de calentamiento, 11 cuadros medidos por versión alternando el orden, y repetición con el orden de carga invertido.

| Mediana de ms por cuadro | b271727 | Segunda tanda |
|---|---:|---:|
| Primera ejecución | 982 | 1 471 |
| Orden inverso | 921 | 1 136 |
| Conjunto de 22 cuadros por versión | 923 | 1 380 |

El renderizado por software costó un 49,5 % más por cuadro en esta muestra pese al ahorro de geometría. Hubo mucha dispersión en ambas ejecuciones. El resultado corresponde a estas 16 vistas sincronizadas y no permite calcular los FPS del juego en una GPU física. Queda pendiente medir el coste del shader en dispositivos Windows y Android.

Tras la corrección de fotografía, npm test pasó 738 de 738 pruebas sin omisiones. Se recompiló con npm run build y node build.js --test. El recorrido de tests/browser.js pasó con Playwright en Chromium sin conexión, sirviendo los archivos compilados por rutas HTTP locales interceptadas debido al bloqueo de file://. Se conservaron las aserciones del recorrido, interacción, guardado, recarga y arranque de producción. Se compararon byte por byte dist/index.html, jugar/Invernadero.html y la copia local dist/Invernadero.html. Los dos HTML versionados están en 74d9341. No se creó ningún ZIP en esta tanda.

Al cerrar la segunda tanda quedaron pendientes las especies 203–303. Su adaptación se registra a continuación.

## Tercera tanda autorizada · 203–303

Base 8232434, rama desarrollo/hojas-203-303. Se mantiene el procedimiento de publicación por bloques y los dos HTML del launcher en GitHub. Sin ZIP. Se consultaron las 101 fotos de Plantipedia almacenadas en assets/plantipedia/fotos.json y las fichas del catálogo. Los enlaces indican la procedencia de los datos locales. Los ajustes visuales se adaptan a partir del HTML entregado y no representan mediciones de laboratorio.

Cada bloque se comprueba antes de subirlo. La medición de las 101 especies con node scripts/medir-hojas.js 3 incorpora el tiempo de CPU del proceso junto al tiempo transcurrido y los recuentos de geometría.

### 203–212 · 91 por completar en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 203 · O085 Maranta (Maranta leuconeura). El limbo oval lleva manchas simétricas y nervios que divergen de un eje claro o rojo. [Ficha](https://plants.ces.ncsu.edu/plants/maranta-leuconeura/) · [Foto](https://commons.wikimedia.org/wiki/File:Maranta_leuconeura3.jpg)
- 204 · O086 Peperomia (Peperomia obtusifolia). Hojas carnosas de punta redondeada y pecíolo corto rodean tallos suculentos. [Ficha](https://plants.ces.ncsu.edu/plants/peperomia-obtusifolia/) · [Foto](https://commons.wikimedia.org/wiki/File:Peperomia_obtusifolia_3-OB9.jpg)
- 205 · O087 Cinta o mala madre (Chlorophytum comosum). Hojas lineares en arco con franjas longitudinales. Las rosetas hijas cuelgan de estolones finos. [Ficha](https://plants.ces.ncsu.edu/plants/chlorophytum-comosum/) · [Foto](https://commons.wikimedia.org/wiki/File:Hierbabuena_0611_Revised.jpg)
- 206 · O088 Drácena (Dracaena fragrans). Las cicatrices rodean la caña. Cada copa abre cintas anchas que se curvan por su peso. [Ficha](https://plants.ces.ncsu.edu/plants/dracaena-fragrans/) · [Foto](https://commons.wikimedia.org/wiki/File:Dracaena_fragrans_(2).jpg)
- 207 · O089 Cheflera (Heptapleurum arboricola). El pecíolo termina en una rueda de folíolos ovales con peciólulos cortos. [Ficha](https://plants.ces.ncsu.edu/plants/heptapleurum-arboricola/) · [Foto](https://www.inaturalist.org/photos/581097121)
- 208 · O090 Palma de salón (Chamaedorea elegans). Una caña delgada y anillada termina en frondas pinnadas de folíolos espaciados. [Ficha](https://plants.ces.ncsu.edu/plants/chamaedorea-elegans/) · [Foto](https://commons.wikimedia.org/wiki/File:Chamaedorea_elegans_Mart.JPG)
- 209 · O091 Areca (Chrysalidocarpus lutescens). Cañas agrupadas sostienen frondas arqueadas con numerosos folíolos estrechos y plegados. [Ficha](https://plants.ces.ncsu.edu/plants/chrysalidocarpus-lutescens/) · [Foto](https://commons.wikimedia.org/wiki/File:%E6%95%A3%E5%B0%BE%E8%91%B5Dypsis_lutescens_20210511145013_05.jpg)
- 210 · O092 Begonia rex (Begonia rex). La lámina tiene dos mitades desiguales, borde dentado y zonas de plata, verde y borgoña. [Ficha](https://plants.ces.ncsu.edu/plants/begonia-rex-types/) · [Foto](https://www.inaturalist.org/photos/719396818)
- 211 · O093 Violeta africana (Streptocarpus ionanthus). Las hojas redondeadas, onduladas y aterciopeladas emergen del centro. [Ficha](https://plants.ces.ncsu.edu/plants/streptocarpus-ionanthus/) · [Foto](https://www.inaturalist.org/photos/28359660)
- 212 · O094 Coleo (Coleus scutellarioides). Las hojas dentadas se orientan en pares cruzados. Una banda lima bordea el centro coloreado. [Ficha](https://plants.ces.ncsu.edu/plants/coleus-scutellarioides/) · [Foto](https://commons.wikimedia.org/wiki/File:Plectranthus_scutellarioides_-_El_Yunque_nat_park_PR_IMG_2120.JPG)

### 213–222 · 81 por completar en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 213 · O095 Tradescantia (Tradescantia zebrina). Las hojas alternas abrazan el tallo y exhiben dos franjas plateadas longitudinales. [Ficha](https://plants.ces.ncsu.edu/plants/tradescantia-zebrina/) · [Foto](https://commons.wikimedia.org/wiki/File:Zebrina_pendula_20060521_2_closer.jpg)
- 214 · X022 Sedum dorado (Sedum adolphi). Las hojas agudas se engrosan en el centro y se agrupan hacia los extremos. [Ficha](https://www.rhs.org.uk/plants/43063/sedum-adolphi/details) · [Foto](https://commons.wikimedia.org/wiki/File:Crassulaceae%CB%90_Sedum_nussbaumerianum.JPG)
- 215 · X023 Sedum acre (Sedum acre). El tapiz se extiende desde los nudos y levanta los tallos fértiles. [Ficha](https://plants.ces.ncsu.edu/plants/sedum-acre/common-name/common-stonecrop/) · [Foto](https://commons.wikimedia.org/wiki/File:Sedum_acre_single_-_Niitv%C3%A4lja.jpg)
- 216 · X024 Sedum vistoso (Hylotelephium spectabile). Hojas anchas, opuestas y dentadas bajo un extremo floral casi plano. [Ficha](https://plants.ces.ncsu.edu/plants/hylotelephium-spectabile/) · [Foto](https://commons.wikimedia.org/wiki/File:Sedum_spectabile_-_blossom_top_(aka).jpg)
- 217 · X025 Kalanchoe florido (Kalanchoe blossfeldiana). Cada hoja tiene un pecíolo corto y un margen de ondas redondeadas. [Ficha](https://plants.ces.ncsu.edu/plants/kalanchoe-blossfeldiana/common-name/christmas-kalanchoe/) · [Foto](https://commons.wikimedia.org/wiki/File:Kalanchoe_blossfeldiana_3.jpg)
- 218 · X026 Planta panda (Kalanchoe tomentosa). Lengüetas gruesas con fieltro y manchas pardas cerca del borde distal. [Ficha](https://plants.ces.ncsu.edu/plants/kalanchoe-tomentosa/) · [Foto](https://commons.wikimedia.org/wiki/File:Kalanchoe_tomentosa_01.jpg)
- 219 · X027 Madre de miles (Kalanchoe daigremontiana). Los propágulos brotan en las escotaduras de las hojas grandes. [Ficha](https://plants.ces.ncsu.edu/plants/kalanchoe-daigremontiana/) · [Foto](https://commons.wikimedia.org/wiki/File:Vivipary_in_Kalanchoe_daigremontiana.jpg)
- 220 · X028 Oreja de cerdo (Cotyledon orbiculata). Pares de palas anchas con una línea de color rojizo en el margen. [Ficha](https://www.rhs.org.uk/plants/114300/cotyledon-orbiculata/details) · [Foto](https://commons.wikimedia.org/wiki/File:Cotyledon_orbiculata_-_pigs_ear_-_Cape_Point_-_South_Africa_2.JPG)
- 221 · X029 Garra de oso (Cotyledon tomentosa). Los extremos engrosados se dividen en dientes con puntas de color pardo. [Ficha](https://www.rhs.org.uk/plants/327513/cotyledon-tomentosa-subsp-tomentosa/details) · [Foto](https://commons.wikimedia.org/wiki/File:Cotyledon_tomentosa_in_cultivation_-_Cape_Town_9.jpg)
- 222 · X030 Doca (Carpobrotus chilensis). Las hojas de sección triangular salen en pares a lo largo de guías radiales. [Ficha](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A47672-2) · [Foto](https://commons.wikimedia.org/wiki/File:Carpobrotuschilensis.jpg)

### 223–232 · 71 por completar en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 223 · X031 Rayito de sol (Lampranthus spectabilis). Guías muy ramificadas con hojas agudas y carnosas, de sección casi cilíndrica. [Ficha](https://www.rhs.org.uk/plants/70830/lampranthus-spectabilis/details) · [Foto](https://commons.wikimedia.org/wiki/File:Lampranthus_spectabilis_3.JPG)
- 224 · X032 Rocío (Mesembryanthemum cordifolium). Los limbos cordiformes se unen al tallo mediante pecíolos definidos. [Ficha](https://www.rhs.org.uk/plants/159833/mesembryanthemum-cordifolium/details) · [Foto](https://commons.wikimedia.org/wiki/File:%D0%A0%D0%B0%D1%81%D1%82%D0%B5%D0%BD%D0%B8%D1%8F_%D0%B2_%D0%A1%D0%B5%D0%B4%D0%BE%D0%B2%D0%BE_109.JPG)
- 225 · X033 Verdolaga de flor (Portulaca grandiflora). De los tallos rojizos nacen hojas muy estrechas y carnosas. [Ficha](https://plants.ces.ncsu.edu/plants/portulaca-grandiflora/) · [Foto](https://commons.wikimedia.org/wiki/File:PortulacaGrandiflora.jpg)
- 226 · X034 Aloe vera (Aloe vera). Hojas suculentas con dientes claros. Los brotes laterales salen al pie de la roseta. [Ficha](https://plants.ces.ncsu.edu/plants/aloe-vera/common-name/aloe-vera/) · [Foto](https://www.inaturalist.org/photos/733066387)
- 227 · X035 Aloe candelabro (Aloe arborescens). Ramas ascendentes sostienen rosetas de hojas verdes con dientes separados. [Ficha](https://www.rhs.org.uk/plants/923/aloe-arborescens/details) · [Foto](https://commons.wikimedia.org/wiki/File:Aloe_arborescens_Compton.JPG)
- 228 · X036 Aloe tigre (Gonialoe variegata). Las manchas blancas transversales interrumpen el verde de las hojas triangulares. [Ficha](https://www.rhs.org.uk/plants/505645/gonialoe-variegata-v/details) · [Foto](https://commons.wikimedia.org/wiki/File:Aloe_variegata.jpg)
- 229 · X037 Aloe encaje (Aristaloe aristata). La superficie presenta pequeños tubérculos pálidos y los bordes llevan dientes finos. [Ficha](https://www.rhs.org.uk/plants/389089/aristaloe-aristata/details) · [Foto](https://commons.wikimedia.org/wiki/File:AloeAristata.jpg)
- 230 · X038 Agave azul (Agave tequilana). Roseta de hojas rígidas, largas y estrechas con pequeños dientes a los lados. [Ficha](https://www.rhs.org.uk/plants/516593/agave-tequilana/details) · [Foto](https://commons.wikimedia.org/wiki/File:Agave_tequilana_1.jpg)
- 231 · X039 Agave americano (Agave americana). Hojas anchas de perfil arqueado con dientes oscuros en ambos márgenes. [Ficha](https://plants.ces.ncsu.edu/plants/agave-americana/) · [Foto](https://commons.wikimedia.org/wiki/File:Agave_July_2011-1.jpg)
- 232 · X040 Agave cuello de cisne (Agave attenuata). Hojas lisas, flexibles y ensanchadas hacia la mitad, sin espina terminal. [Ficha](https://www.rhs.org.uk/plants/670/agave-attenuata/details) · [Foto](https://commons.wikimedia.org/wiki/File:Agave_attenuata_001.JPG)

### 233–242 · 61 por completar en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 233 · X041 Agave reina Victoria (Agave victoriae-reginae). Líneas blancas perfilan las caras de las hojas gruesas y convergen en una punta oscura. [Ficha](https://www.rhs.org.uk/plants/698/agave-victoriae-reginae/details) · [Foto](https://commons.wikimedia.org/wiki/File:Agave_victoriae-reginae_lv_2.jpg)
- 234 · F060 Melisa (Melissa officinalis). La lámina acorazonada tiene relieve entre nervios y dientes redondeados. Cada nuevo par gira un cuarto de vuelta. [Ficha](https://plants.ces.ncsu.edu/plants/melissa-officinalis/) · [Foto](https://commons.wikimedia.org/wiki/File:Lemon_balm_plant.jpg)
- 235 · F091 Caqui (Diospyros kaki). Las hojas alternas y ovales adquieren tonos rojizos antes de caer. El fruto puede seguir en la rama desnuda. [Ficha](https://plants.ces.ncsu.edu/plants/diospyros-kaki/) · [Foto](https://commons.wikimedia.org/wiki/File:Kaki_20041002.jpg)
- 236 · F092 Higuera (Ficus carica). Hojas grandes de tres a cinco lóbulos con nervios en abanico. Los higos se ensanchan desde un cuello corto. [Ficha](https://plants.ces.ncsu.edu/plants/ficus-carica/) · [Foto](https://commons.wikimedia.org/wiki/File:Smokve_na_grani.jpg)
- 237 · F093 Granado (Punica granatum). Arbusto de hojas brillantes en pares y ramillas finas. La piel del fruto se va coloreando hacia la madurez. [Ficha](https://plants.ces.ncsu.edu/plants/punica-granatum/) · [Foto](https://commons.wikimedia.org/wiki/File:Pomegranate_Fruit_Setting.jpg)
- 238 · F094 Olivo (Olea europaea). Ramas de tonos ceniza y hojas lanceoladas, con un matiz plateado a lo largo de los bordes. [Ficha](https://plants.ces.ncsu.edu/plants/olea-europaea/) · [Foto](https://commons.wikimedia.org/wiki/File:Olea_europaea_04_by-dpc.jpg)
- 239 · F095 Vid (Vitis vinifera). Hojas alternas, palmeadas y dentadas. Los zarcillos se curvan frente a las hojas. El color de las bayas cambia en el envero. [Ficha](https://plants.ces.ncsu.edu/plants/vitis-vinifera/) · [Foto](https://commons.wikimedia.org/wiki/File:Cabernet_Sauvignon_Gaillac.jpg)
- 240 · F096 Palto (Persea americana). Hojas simples, elípticas y de punta marcada. Los frutos colgantes se ensanchan desde la inserción del pedúnculo. [Ficha](https://plants.ces.ncsu.edu/plants/persea-americana/) · [Foto](https://commons.wikimedia.org/wiki/File:Persea_americana_fruit_2.JPG)
- 241 · F097 Chirimoyo (Annona cherimola). Las hojas son ovales y el fruto acorazonado conserva el dibujo de los carpelos unidos. [Ficha](https://ucanr.edu/county/cooperative-extension-ventura-county/cherimoya) · [Foto](https://commons.wikimedia.org/wiki/File:Annona_cherimola_fruit,_Pedra_Bela,_Brazil.jpg)
- 242 · F098 Níspero (Eriobotrya japonica). Nervios laterales marcados y bordes dentados. Los pomos en grupo conservan un cáliz oscuro en la punta. [Ficha](https://plants.ces.ncsu.edu/plants/eriobotrya-japonica/) · [Foto](https://commons.wikimedia.org/wiki/File:Loquat-0.jpg)

### 243–252 · 51 por completar en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 243 · F099 Mango (Mangifera indica). Hojas largas y estrechas con borde entero. Fruto de hombros desiguales y ápice descentrado. [Ficha](https://edis.ifas.ufl.edu/publication/ST404/pdf) · [Foto](https://commons.wikimedia.org/wiki/File:Small_baby_mangoes_from_West_Bengal,_India.jpg)
- 244 · F100 Kiwi (Actinidia deliciosa). Las hojas de base acorazonada cuelgan de pecíolos largos. Fruto oval de piel con vellosidad parda. [Ficha](https://plants.ces.ncsu.edu/plants/actinidia-deliciosa/) · [Foto](https://commons.wikimedia.org/wiki/File:Kiwis_006eue.jpg)
- 245 · O064 Avellano chileno (Gevuina avellana). Los folíolos brillantes tienen dientes marcados. La cubierta verde de la avellana pasa por el rojo hasta el pardo. [Ficha](https://www.investigacion.patrimoniocultural.gob.cl/sites/www.investigacion.patrimoniocultural.gob.cl/files/2021-11/Reverdecer_y_colorear_santiago.pdf#page=92) · [Foto](https://commons.wikimedia.org/wiki/File:Gevuina_avellana_2.jpg)
- 246 · O065 Maqui (Aristotelia chilensis). Tronco ramificado desde la base y ramillas flexibles. Los bordes aserrados convergen en una punta aguda. [Ficha](https://biologia.utalca.cl/icb/?page_id=2177) · [Foto](https://commons.wikimedia.org/wiki/File:Maqui_chileno.jpg)
- 247 · O066 Coigüe (Nothofagus dombeyi). Ramas extendidas casi en horizontal. Las hojas alternas, firmes y puntiagudas tienen el margen dentado. [Ficha](https://biologia.utalca.cl/icb/?page_id=2269) · [Foto](https://www.inaturalist.org/photos/613886042)
- 248 · O067 Quillay (Quillaja saponaria). Las hojas alternas llevan pocos dientes espaciados. Cinco folículos leñosos forman una estrella al secarse. [Ficha](https://biblioteca.inia.cl/bitstreams/cb0196e4-3758-461d-b08e-05a22d75adb0/download#page=1) · [Foto](https://commons.wikimedia.org/wiki/File:Quillaja_saponaria.jpg)
- 249 · O068 Boldo (Peumus boldus). Copa compacta con hojas ovaladas de superficie rugosa y bordes algo doblados hacia el envés. [Ficha](https://biologia.utalca.cl/icb/?page_id=2209) · [Foto](https://www.inaturalist.org/photos/142596672)
- 250 · O069 Peumo (Cryptocarya alba). La copa perenne tiene hojas densas de margen ondulado. El fruto liso y rojo destaca entre el follaje. [Ficha](https://biblioteca.inia.cl/bitstreams/a01dbbe0-291f-492a-87f0-e7182be801a3/download#page=1) · [Foto](https://www.inaturalist.org/photos/33110825)
- 251 · O070 Palma chilena (Jubaea chilensis). Estípite grueso, gris y anillado, coronado por frondas con folíolos a ambos lados. La escala del adulto está reducida. [Ficha](https://www.corma.cl/wp-content/uploads/2024/04/Guia-de-Campo-Arboles-de-Santiago-2023-para-PDF-baja-1.pdf#page=87) · [Foto](https://commons.wikimedia.org/wiki/File:Jubaea_chilensis_(scott.zona)_007.jpg)
- 252 · O071 Belloto del norte (Beilschmiedia miersii). Copa globosa de hojas lustrosas con una red marcada de nervaduras. La drupa ovalada presenta jaspeado. [Ficha](https://clasificacionespecies.mma.gob.cl/wp-content/uploads/2019/10/Beilschmedia_miersii.pdf#page=1) · [Foto](https://commons.wikimedia.org/wiki/File:Beilschmedia_miersii.JPG)

### 253–262 · 41 por completar en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 253 · O072 Litre (Lithraea caustica). Copa redondeada. El contraste de las venas amarillas sobre el verde grisáceo permite reconocer el follaje. [Ficha](https://biologia.utalca.cl/icb/?page_id=2193) · [Foto](https://commons.wikimedia.org/wiki/File:Lithrea_caustica.jpg)
- 254 · O073 Espino (Vachellia caven). Ramas abiertas con espinas en pares. El follaje fino deja ver vainas gruesas y oscuras al final de la temporada. [Ficha](https://biblioteca.inia.cl/server/api/core/bitstreams/0394d5e9-5b4c-4fd5-b621-76aee9d98e9e/content#page=1) · [Foto](https://commons.wikimedia.org/wiki/File:Vachellia_caven_UC_Berkeley_botanical_garden_02.jpg)
- 255 · O074 Pata de guanaco (Cistanthe grandiflora). La roseta verde grisácea contrasta con las varas rojizas. Los botones se abren de manera escalonada. [Ficha](https://biodiversidadrm.mma.gob.cl/wp-content/uploads/2024/01/Ficha-pata-de-guanaco.pdf#page=1) · [Foto](https://commons.wikimedia.org/wiki/File:Cistanthe_sp.,_pata_de_guanaco_(36129701264).jpg)
- 256 · O075 Chagual (Puya chilensis). Largas hojas acanaladas, con ganchos a los lados, rodean un escapo alto y ramificado. Representación a escala reducida. [Ficha](https://clasificacionespecies.mma.gob.cl/wp-content/uploads/2019/10/Puya_chilensis_P07.pdf#page=1) · [Foto](https://commons.wikimedia.org/wiki/File:Puya_chilensis_16.jpg)
- 257 · O096 Helecho espada (Nephrolepis exaltata). Las pinnas estrechas se abren desde la base de la fronda hacia la punta. El raquis se arquea al ganar peso. [Ficha](https://hort.extension.wisc.edu/articles/boston-fern-nephrolepis-exaltata-bostoniensis/) · [Foto](https://commons.wikimedia.org/wiki/File:Boston_Fern_(2873392811).png)
- 258 · O097 Culantrillo (Adiantum capillus-veneris). Una red de ejes oscuros sostiene pínnulas libres en forma de abanico. Sus venas se abren hacia el margen lobulado. [Ficha](https://plants.ces.ncsu.edu/plants/adiantum-capillus-veneris/common-name/venus-maidenhair-fern/) · [Foto](https://commons.wikimedia.org/wiki/File:Adiantum_capillus-veneris_-_Turner_Brockman_-_707473700.jpeg)
- 259 · O098 Orquídea Phalaenopsis (Phalaenopsis amabilis). Hojas carnosas alternas en dos filas. La vara floral sale de una axila y se arquea. [Ficha](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A650501-1/general-information) · [Foto](https://commons.wikimedia.org/wiki/File:Phalaenopsis_amabilis_Orchi_198.jpg)
- 260 · O099 Orquídea bailarina (Oncidium sphacelatum). Hojas largas y plegadas salen de pseudobulbos unidos por el rizoma. La vara se ramifica por encima del follaje. [Ficha](https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A323062-2) · [Foto](https://commons.wikimedia.org/wiki/File:Oncidium_sphacelatum03.jpg)
- 261 · O100 Orquídea de caña (Dendrobium nobile). Las cañas antiguas pierden follaje y exponen las yemas. Las más jóvenes conservan hojas alternas. [Ficha](https://gardens.si.edu/collections/plants/orchids/orchid-care-sheets/dendrobium/) · [Foto](https://commons.wikimedia.org/wiki/File:Dendrobium_nobile_-_flower_view_01.jpg)
- 262 · O101 Pasiflora azul (Passiflora caerulea). Las hojas alternas se dividen en lóbulos profundos. Cada zarcillo prolonga una espiral desde el nudo. [Ficha](https://www.rhs.org.uk/plants/12356/passiflora-caerulea/details) · [Foto](https://www.inaturalist.org/photos/93883380)

### 263–272 · 31 por completar en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 263 · X042 Yuca gigante (Yucca gigantea). Las hojas arqueadas salen en espiral del extremo de cada rama. Quedan anillos en la corteza. [Ficha](https://plants.ces.ncsu.edu/plants/yucca-gigantea/) · [Foto](https://commons.wikimedia.org/wiki/File:Yucca_gigantea_-_Jard%C3%ADn_Bot%C3%A1nico_Canario_Viera_y_Clavijo_-_Gran_Canaria.jpg)
- 264 · X043 Sansevieria o lengua de suegra (Dracaena trifasciata). Espadas carnosas con franjas transversales irregulares. La división conserva los márgenes amarillos. [Ficha](https://plants.ces.ncsu.edu/plants/dracaena-trifasciata/common-name/golden-birds-nest/) · [Foto](https://commons.wikimedia.org/wiki/File:Snake_Plant_(Sansevieria_trifasciata_%27Laurentii%27).jpg)
- 265 · X044 Sansevieria cilíndrica (Dracaena angolensis). Lanzas redondas, recorridas por estrías y rematadas en punta. Las nuevas nacen entre las anteriores. [Ficha](https://plants.ces.ncsu.edu/plants/dracaena-angolensis/) · [Foto](https://commons.wikimedia.org/wiki/File:Sansevieria_cylindrica_flowers_7.jpg)
- 266 · X045 Haworthia cebra (Haworthiopsis attenuata). Las bandas claras sobresalen del envés. Los brotes jóvenes se levantan en el centro de la roseta. [Ficha](https://plants.ces.ncsu.edu/plants/haworthiopsis-attenuata/common-name/zebra-haworthia/) · [Foto](https://commons.wikimedia.org/wiki/File:Winterbourne_-_Haworthia_attenuata_(6120983526).jpg)
- 267 · X046 Haworthia ventana (Haworthia cooperi). Ventanas luminosas y estrías verdes en los ápices redondeados. Las hojas centrales son más cortas. [Ficha](https://www.rhs.org.uk/plants/155369/haworthia-cooperi/details) · [Foto](https://commons.wikimedia.org/wiki/File:1_Haworthia_cooperi_-_Kirstenbosch.jpg)
- 268 · X047 Haworthia truncada (Haworthia truncata). Dos filas de hojas carnosas, en abanico y de ápice plano con una ventana de tejido claro. [Ficha](https://www.rhs.org.uk/plants/140947/haworthia-truncata/details) · [Foto](https://commons.wikimedia.org/wiki/File:Haworthia_truncata_1.jpg)
- 269 · X048 Gasteria (Gasteria bicolor). Las lenguas carnosas se curvan hacia fuera. El extremo redondeado conserva una pequeña punta. [Ficha](https://www.rhs.org.uk/plants/7621/gasteria-bicolor/details) · [Foto](https://commons.wikimedia.org/wiki/File:Gasteria_bicolor_var_bicolor_3.jpg)
- 270 · X049 Zamioculca (Zamioculcas zamiifolia). Los folíolos pares nacen en un raquis grueso y arqueado. El verde de los brotes se oscurece al madurar. [Ficha](https://plants.ces.ncsu.edu/plants/zamioculcas-zamiifolia/) · [Foto](https://commons.wikimedia.org/wiki/File:Zamioculcas_zamiifolia_1.jpg)
- 271 · X050 Collar de perlas (Curio rowleyanus). Cada esfera lleva una estrecha ventana longitudinal y una pequeña punta. La guía se descuelga al pasar el borde. [Ficha](https://plants.ces.ncsu.edu/plants/curio-rowleyanus/common-name/senecio-rowleyanus/) · [Foto](https://commons.wikimedia.org/wiki/File:Senecio_rowleyanus_leaves.jpg)
- 272 · X051 Collar de bananas (Curio radicans). Hojas alternas en forma de banana, con una línea longitudinal y extremo agudo. [Ficha](https://www.rhs.org.uk/plants/377094/curio-radicans/details) · [Foto](https://commons.wikimedia.org/wiki/File:String_of_Bananas.JPG)

### 273–282 · 21 por completar en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 273 · X052 Collar de corazones (Ceropegia woodii). Pares de corazones jaspeados, envés violáceo y pequeños tubérculos aéreos en los nudos. [Ficha](https://www.rhs.org.uk/plants/3451/ceropegia-woodii/details) · [Foto](https://commons.wikimedia.org/wiki/File:Ceropegia_linearis_subsp_woodii.jpg)
- 274 · X053 Flor de cera (Hoya carnosa). Hojas elípticas gruesas y lustrosas. El esqueje se toma lejos del pedúnculo floral persistente. [Ficha](https://plants.ces.ncsu.edu/plants/hoya-carnosa/common-name/wax-plant/) · [Foto](https://commons.wikimedia.org/wiki/File:NKN-2007-06-13_114250_Hoya_Carnosa_(Yvan_Leduc_author_for_Wikipedia).jpg)
- 275 · X054 Hoya corazón (Hoya kerrii). Pares de corazones gruesos con la hendidura en el extremo opuesto al pecíolo. [Ficha](https://www.rhs.org.uk/plants/83016/hoya-kerrii/details) · [Foto](https://www.inaturalist.org/photos/179826470)
- 276 · X055 Piedra viva (Lithops lesliei). Los extremos aplanados muestran pequeñas ventanas oliva. La pareja nueva ocupa la hendidura y agota la anterior. [Ficha](https://www.rhs.org.uk/plants/10367/lithops-lesliei/details) · [Foto](https://commons.wikimedia.org/wiki/File:Lithops_lesliei_ssp._lesliei_v._mariae_Cole_141_01.jpg)
- 277 · X056 Lithops mármol (Lithops marmorata). Un dibujo claro y ramificado recorre los extremos redondeados de color gris verdoso. [Ficha](https://www.rhs.org.uk/plants/150765/lithops-marmorata/details) · [Foto](https://commons.wikimedia.org/wiki/File:Lithops_marmorata_C365.jpg)
- 278 · X057 Lithops amarillo (Lithops aucampiae). Las ventanas pardas se interrumpen en islas de color ocre. Las hojas viejas se vuelven delgadas. [Ficha](https://www.rhs.org.uk/plants/10357/lithops-aucampiae/details) · [Foto](https://commons.wikimedia.org/wiki/File:Lithopsaucampiae.jpg)
- 279 · X058 Conofito (Conophytum bilobum). El par fusionado se abre en dos puntas. Al renovarse, la envoltura anterior se seca alrededor del cuerpo. [Ficha](https://biodiversityadvisor.sanbi.org/search/detail/a2f7df55-2ede-4f2f-8bb8-9f81aa4c49cc?index=bodatsa&province=&year=%7C2013) · [Foto](https://commons.wikimedia.org/wiki/File:Conophytum_bilobum_subsp._bilobum_(Aizoaceae)_(37539170111).jpg)
- 280 · X059 Piedra partida (Pleiospilos nelii). Las hojas opuestas se engrosan y se cubren de puntos oscuros. El par siguiente crece cruzado. [Ficha](https://pza.sanbi.org/pleiospilos-nelii) · [Foto](https://commons.wikimedia.org/wiki/File:Pleiospilos_nelii_flower.jpg)
- 281 · X060 Dientes de tigre (Faucaria tigrina). La roseta cruza las hojas por pares. Cada margen triangular se prolonga en dientes blandos con cerdas claras. [Ficha](https://pza.sanbi.org/faucaria-tigrina) · [Foto](https://commons.wikimedia.org/wiki/File:Faucaria_tigrina_Bl%C3%BCte_006.png)
- 282 · X094 Bromelia escarlata (Guzmania lingulata). Las bases solapadas de las hojas forman un depósito. Los brotes laterales siguen creciendo tras la floración. [Ficha](https://plants.ces.ncsu.edu/plants/guzmania-lingulata/) · [Foto](https://commons.wikimedia.org/wiki/File:Bromeliaceae03.jpg)

### 283–292 · 11 por completar en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 283 · X095 Bromelia plateada (Aechmea fasciata). Las hojas anchas y arqueadas presentan escamas claras en bandas transversales y dientes marginales. [Ficha](https://plants.ces.ncsu.edu/plants/aechmea-fasciata/) · [Foto](https://commons.wikimedia.org/wiki/File:Aechmea_fasciata2.jpg)
- 284 · X096 Clavel del aire (Tillandsia ionantha). Las escamas claras recubren las hojas finas. Las raíces de fijación se curvan bajo la base. [Ficha](https://plants.ces.ncsu.edu/plants/tillandsia-ionantha/) · [Foto](https://commons.wikimedia.org/wiki/File:Purple_sky_plant_-_Andrey_Zharkikh.jpg)
- 285 · X097 Venus atrapamoscas (Dionaea muscipula). Las dos mitades giran sobre la nervadura común. Los cilios marginales se entrecruzan al cerrar. [Ficha](https://plants.ces.ncsu.edu/plants/dionaea-muscipula/) · [Foto](https://commons.wikimedia.org/wiki/File:Venus_Flytrap_showing_trigger_hairs.jpg)
- 286 · X098 Rocío del Cabo (Drosera capensis). La lámina alargada lleva tentáculos rematados en gotas. Una hoja se curva progresivamente hacia su extremo. [Ficha](https://pza.sanbi.org/drosera-capensis) · [Foto](https://commons.wikimedia.org/wiki/File:Drosera_capensis_bend.JPG)
- 287 · X099 Sarracenia púrpura (Sarracenia purpurea). Los jarros anchos y ascendentes mantienen la entrada abierta. La capucha ondulada tiene venas contrastadas. [Ficha](https://plants.ces.ncsu.edu/plants/sarracenia-purpurea/) · [Foto](https://www.inaturalist.org/photos/707039)
- 288 · X100 Nepenthes alada (Nepenthes alata). Cada jarra cuelga del zarcillo de una hoja. La tapa se eleva al madurar y se mantiene abierta. [Ficha](https://www.rhs.org.uk/plants/76432/nepenthes-alata/details) · [Foto](https://commons.wikimedia.org/wiki/File:Nepenthes_alata_ASR_062007_mt_ambucao_luzon.jpg)
- 289 · X081 Copao (Eulychnia acida). La columna se abre en ramas ascendentes. Las espinas jóvenes son oscuras y las viejas se tornan grises. [Ficha](https://clasificacionespecies.mma.gob.cl/wp-content/uploads/2019/10/Eulychniaacida_P06R3_RCE.pdf#page=1) · [Foto](https://commons.wikimedia.org/wiki/File:Eulychnia_acida_02.jpg)
- 290 · X082 Cactus candelabro chileno (Browningia candelaris). Del tronco espinoso nacen brazos altos y curvados. El crecimiento superior pierde las espinas largas. [Ficha](https://www.mhnv.gob.cl/sites/www.mhnv.gob.cl/files/images/articles-96119_archivo_01.pdf#page=15) · [Foto](https://commons.wikimedia.org/wiki/File:Browningia_candelaris_(1).jpg)
- 291 · X083 Cactus San Pedro (Echinopsis pachanoi). Los nuevos ejes crecen cerca del pie de la columna. Hay pequeñas hendiduras junto a las aréolas. [Ficha](https://www.rhs.org.uk/plants/112878/echinopsis-pachanoi/details) · [Foto](https://commons.wikimedia.org/wiki/File:Starr_070320-5799_Echinopsis_pachanoi.jpg)
- 292 · X084 Viejito (Cephalocereus senilis). Bajo los pelos flexibles hay espinas más rígidas. En la parte alta se forma una zona fértil lanosa. [Ficha](https://conservatory.cals.cornell.edu/plants/cephalocereus-senilis/) · [Foto](https://commons.wikimedia.org/wiki/File:Cephalocereus_senilis.jpg)

### 293–302 · 1 por completar en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 293 · X085 Antorcha plateada (Cleistocactus strausii). Las columnas estrechas nacen cerca de la base y forman un grupo de puntas plateadas. [Ficha](https://apps.cals.arizona.edu/arboretum/taxon.aspx?id=29) · [Foto](https://commons.wikimedia.org/wiki/File:Cleistocactus_strausii_Woolly_Torch,_Huntington_Desert_Garden.jpg)
- 294 · X086 Cactus azul (Pilosocereus pachycladus). La pruina acentúa el color azul de los tallos. Las costillas y las aréolas se prolongan en los brazos laterales. [Ficha](https://www.nparks.gov.sg/florafaunaweb/flora/6/2/6252) · [Foto](https://commons.wikimedia.org/wiki/File:Pilosocereus_pachycladus_Bahia_Brasil.jpg)
- 295 · X087 Tuna (Opuntia ficus-indica). Las pencas son tallos aplanados. Cada pala nueva se orienta desde una aréola de la anterior. [Ficha](https://ucanr.edu/sites/default/files/2025-04/FactSheet_FruitVeg_Prickly%20Pear_2021.08.09.pdf#page=1) · [Foto](https://commons.wikimedia.org/wiki/File:Dikenli_%C4%B0ncir_(Opuntia_ficus-indica)_Gaziantep_Turkey.IMG_1104.jpg)
- 296 · X088 Orejas de conejo (Opuntia microdasys). Las palas ovaladas tienden a crecer en parejas. La superficie muestra almohadillas amarillas o claras. [Ficha](https://plants.ces.ncsu.edu/plants/opuntia-microdasys/common-name/polka-dot-cactus/) · [Foto](https://commons.wikimedia.org/wiki/File:Opuntia_microdasys_3.jpg)
- 297 · X089 Cactus de Navidad (Schlumbergera truncata). Los segmentos se encadenan por el extremo truncado. Al alargarse, las ramas se arquean hacia afuera. [Ficha](https://yardandgarden.extension.iastate.edu/how-to/all-about-holiday-cacti) · [Foto](https://www.inaturalist.org/photos/117672899)
- 298 · X090 Cactus de Pascua (Rhipsalidopsis gaertneri). Los artejos planos de bordes suaves se ramifican en las puntas. [Ficha](https://plants.ces.ncsu.edu/plants/rhipsalidopsis-gaertneri/common-name/easter-cactus/) · [Foto](https://commons.wikimedia.org/wiki/File:Hatiora_gaertneri.jpg)
- 299 · X091 Cactus muérdago (Rhipsalis baccifera). Los tallos finos se dividen en el extremo y se arquean en cascada. [Ficha](https://plants.ces.ncsu.edu/plants/rhipsalis-baccifera/common-name/mistletoe-cactus/) · [Foto](https://commons.wikimedia.org/wiki/File:Rhipsalis_baccifera_01_ies.jpg)
- 300 · X092 Reina de la noche (Epiphyllum oxypetalum). Las ramas nuevas se ensanchan en láminas flexibles de bordes ondulados. Son tallos fotosintéticos. [Ficha](https://plants.ces.ncsu.edu/plants/epiphyllum-oxypetalum/common-name/dutchmans-pipe-cactus/) · [Foto](https://commons.wikimedia.org/wiki/File:Epiphyllum_oxypetalum_flower.JPG)
- 301 · X093 Pitahaya (Selenicereus undatus). El tallo trepador emite raíces aéreas junto al soporte. Las ramas largas se arquean al rebasarlo. [Ficha](https://plants.ces.ncsu.edu/plants/selenicereus-undatus/common-name/dragon-fruit/) · [Foto](https://www.inaturalist.org/photos/532392355)
- 302 · F101 Acelga (Beta vulgaris · Cicla Group). Roseta de hojas abullonadas. La penca se prolonga en una nervadura que se estrecha hacia la punta. [Ficha](https://hort.extension.wisc.edu/articles/swiss-chard/) · [Foto](https://commons.wikimedia.org/wiki/File:Chard_(Beta_vulgaris_var_cicla).jpg)

### 303 · 0 por completar en la tanda

Prueba de bloque mediante tests/vivero/hojas2.test.js. Cobertura, estabilidad, semillas y coordenadas.

- 303 · F102 Mizuna (Brassica rapa var. nipposinica). Hojas de pecíolos delgados y claros. Los lóbulos laterales se recortan a ambos lados del nervio central. [Ficha](https://extension.psu.edu/mizuna-an-asian-green) · [Foto](https://commons.wikimedia.org/wiki/File:Mizuna_001.jpg)

### Implementación y comprobaciones de la tercera tanda

Se publicaron los once bloques en a32d000, f3cf857, c8eb53c, a18aa61, 5744c09, 80b56f7, d5eede6, 182a083, f6f1af3, 3ef0820 y 7f076c8. Las 101 combinaciones de parámetros son distintas. Hay 40 superficies sin red de nervios, 36 pinnadas, 19 paralelas, tres radiales y tres palmeadas desde el pecíolo. Se reutilizan las cuatro parejas de mapas del HTML del usuario.

- En las palmas, rosetas hijas y hojas compuestas se distingue cada folíolo mediante la rama o el nudo. En higuera, vid y pasiflora se parametriza la porción de círculo que ocupa la lámina. Las orquídeas conservan sus flores y los helechos sus soros.
- Las hojas carnosas mantienen sus secciones, dientes y ventanas. Los cactus reciben el acabado en los tallos fotosintéticos. No se dibujan nervaduras en sus espinas. En macetas aéreas se registraron también el collar de perlas, el de bananas y el cactus muérdago.
- Tras el último bloque se comprobaron las 101 especies con la semilla 742. Hubo 11 268 superficies a edad 7 con LOD 1, 13 428 a edad 5 con LOD 0 y variante 1, y 8 273 a edad 3 con LOD 1, sin identidades repetidas en un mismo ejemplar. Las posiciones y colores eran finitos. No se asignó el atributo foliar a ninguna de las 101 plantas lejanas en LOD 2.

### Procesador y memoria

El perfil de CPU de Node mostró trabajo repetido en Malla.punto, Malla.banda, conversiones de color y recolección de basura. Se limitó la paleta a 512 colores numéricos, se reutilizaron vectores al construir tallos y se calcularon índices por fila. Las mezclas de color siguen devolviendo objetos independientes. La cutícula reutiliza cosenos de los anillos y calcula los factores comunes una vez por fila.

Se compararon byte por byte índices, posiciones, normales, color y coordenadas foliares contra 7f076c8 en las 303 plantas adultas, semilla 742, variante 0. Los cambios de Malla y el cálculo por filas dieron el mismo resultado en LOD 0, 1 y 2. Por separado, se acotó la expansión del espino al máximo adulto. La brisa calcula el ancho de las piezas seleccionadas después de aplicar el límite existente de articulaciones y reutiliza los factores de integración en cada paso.

### Pruebas finales del catálogo

Pasaron las 752 pruebas de npm test, sin fallos ni omisiones. Las pruebas de hojas cubren las tres tandas, variantes de semilla, reconstrucción de partidas con brisa, cactus y colgantes. El modo foto comprobó las 303 plantas. Se compilaron producción y pruebas, y se ejecutó el recorrido de tests/browser.js mediante Playwright y Chromium sin conexión, interceptando los dos HTML mediante rutas HTTP locales. Pasaron interacción, recarga y arranque de producción. Las tres copias locales del HTML de producción coinciden byte por byte.

Se revisaron las 101 especies de esta tanda en Chromium con brisa y una selección de 16 en primer plano con el material de lupa. No se detectaron errores WebGL. En algunas vistas cercanas las flores ocultan parte del limbo. Se utilizó el visor del juego y se omitió la generación de ZIP. El launcher consulta main y obtiene dist/index.html por la revisión de GitHub.

### Rendimiento de las especies 203–303

Prueba en Node 24 con node scripts/medir-hojas.js 3. Para la base 8232434 se empleó el script actualizado sobre el código de esa revisión. Cada versión generó, midió y liberó 101 ejemplares a edad 7, LOD 1, semilla 742 y variante 0. Medianas de cinco rondas después de una ronda de calentamiento. El tiempo de CPU suma usuario y sistema con process.cpuUsage y puede superar al tiempo transcurrido.

| Mediciones del grupo completo | 8232434 | 7f076c8 con perfiles | 00aeb85 optimizado |
|---|---:|---:|---:|
| CPU en ms | 2 087 | 1 878 | 1 868 |
| Tiempo transcurrido en ms | 1 947 | 1 655 | 1 612 |
| Geometría en bytes | 50 477 664 | 50 405 388 | 50 405 388 |
| Triángulos | 1 695 026 | 1 580 484 | 1 580 484 |
| Llamadas de dibujo | 202 | 202 | 202 |

En la primera medición la CPU bajó un 10,5 % frente a 8232434 y la geometría perdió un 6,8 % de triángulos. El recuento de bytes no incluye texturas ni memoria temporal. Hay dispersión entre ejecuciones.

Se repitió la comparación en un único proceso, rotando la versión que empezaba cada ronda. En ocho rondas después de una de calentamiento, las medianas de CPU fueron 1 767,5 ms, 1 760 ms y 1 530,5 ms respectivamente. El ahorro de CPU en generación fue del 13,4 % frente a la base y del 13,0 % frente a los perfiles antes de optimizar. Los tiempos transcurridos fueron 1 464,5 ms, 1 433 ms y 1 365 ms. Estos resultados corresponden a generar una vez cada planta, no al uso continuo del equipo.

La prueba de brisa comparó 7f076c8 y 00aeb85. Las articulaciones, pivotes, giros y residuos de las 101 plantas coincidieron tras 45 pasos. Con viento activo, 11 rondas alternas de 240 pasos a 60 Hz dieron medianas de 0,51 y 0,55 ms de CPU por paso para el conjunto. No se observó ahorro en el paso de movimiento activo.

### WebGL por software

Medición en Linux con Chromium y SwiftShader, antialias y readPixels, 16 vistas de 200 × 200. Se eligieron los números 203, 210, 216, 223, 230, 236, 243, 250, 256, 263, 270, 276, 283, 290, 296 y 303. Dos cuadros de calentamiento y 11 cuadros alternos por versión, con una segunda ejecución que invirtió el orden de carga.

| Mediana de ms por cuadro | 8232434 | 00aeb85 |
|---|---:|---:|
| Primera ejecución | 925 | 1 924 |
| Orden inverso | 786 | 1 045 |
| Conjunto de 22 cuadros por versión | 923,5 | 1 507,5 |

En esta muestra el renderizado por software sigue siendo más costoso (+63,2 %). La mediana incluye el bloqueo de lectura de píxeles de 16 escenas sincronizadas. No se midió una GPU física de Windows o Android. Reducir la anisotropía de 4 a 1 dio 1 181 frente a 990 ms en otra comparación. Eliminar también las microsombras dio 919 frente a 1 001 ms, una diferencia pequeña frente a la dispersión observada. Se conservó el acabado del HTML para la lupa y el recorrido.

El HTML final mide 33 905 358 bytes y está por debajo del máximo de 80 MiB del launcher. Para otra revisión, tomar como base el HEAD publicado en main. El catálogo se completó hasta F102. Los puntos pendientes de medición son el renderizado en GPU física y el coste de escenas densas en dispositivos de gama baja.

## Contacto del follaje y nacimiento de la lechuga

Base c22b47d. Rama desarrollo/contacto-hojas. El commit 887f67b añade contacto general y 362ccc9 modifica el nacimiento de Lactuca sativa F001. El launcher usa el HTML publicado en GitHub. No hay migración de partidas.

### Decisiones para continuar

- El sistema general usa las filas del limbo real, el grosor del perfil de Hojas 2.0 y la pose tras crecimiento, estrés, poda y brisa. El canal libre de flexibilidad identifica hasta 63 láminas por ejemplar. Las elipses siguen el contorno por secciones y se descartan pares distantes antes de comprobar la separación. La deformación se aplica en el programa de vértices y en sombras. Las manos tienen coordenadas independientes.
- El cálculo general se concentra cerca de la cámara. Se detiene en reposo, aplica correcciones de viento a 15 Hz y suaviza la restitución por fotograma. Se excluye la epidermis de los cactus. Al generar el catálogo adulto de recorrido con semilla 742, 270 especies tenían limbos simulados y X061–X093 quedaron sin limbos móviles. Las hojas pequeñas de las copas muy densas pueden quedar fuera del límite.
- En la lechuga se separan los dos cotiledones. El tallo reserva cada inserción antes del brote, con pasos de 0,68 a 1,30 mm en el modelo. Se mantiene el orden en espiral. La apertura angular, la pendiente por nudo y el rizado acotado conservan espacio entre estratos. Revisar src/estudio/especies.js y src/estudio/hojas.js antes de cambiar el perfil.
- F001 tiene una excepción geométrica en src/vivero/roseta.js. El viento inclina la roseta de forma conjunta, con mayor recorrido a mayor altura. Las lechugas vecinas se comprimen en la dirección de contacto. La primera fila de roces guarda la matriz en XZ. Esta transformación común conserva la separación interna y se actualiza también a distancia. La envolvente incluye ambas poses del crecimiento. Con macetas extremadamente juntas se aprecia un estrechamiento.
- La separación estricta se ensayó en F001. El método general es aproximado, especialmente en rosetas densas, hojas sin articulación y parejas de especies distintas. Un caso pendiente para la siguiente revisión es X001.

### Validación reproducible

- `node --test tests/vivero/{brisa,contacto,lechuga}.test.js` pasó 21 pruebas. La prueba geométrica de F001 exige más de 0,04 mm entre triángulos de hojas distintas en las escenas medidas. Incluye 13 edades, tres semillas, dos niveles de detalle, interpolación de cinco intervalos, dos macetas con brisa a siete distancias, lupa, cortes e hipoxia. El barrido adicional de 256 estados de estrés en dos niveles de detalle pasó las 512 vistas.
- `node scripts/medir-contactos.js` cuenta pares de triángulos que se cruzan con dos ejemplares de la misma especie a edad 7, semillas 741 y 743, con centros desplazados el 30 % del ancho de cada copa. Con la geometría original, F001 tenía 2.454 cruces, de los cuales 151 eran entre ejemplares. Con el nuevo nacimiento quedan 0 internos y 90 entre ejemplares antes del ajuste de vecindad, y 0 en total tras aplicarlo. En los 12 pares del ensayo, los cruces entre ejemplares pasaron de 2.488 en la versión original a 990 en la actual. Es un recuento de caras de los limbos seleccionados, no de píxeles visibles.
- `node scripts/medir-contactos.js --cpu` en Node 24, mediana de cinco rondas con pasos de 1/60 s. CPU del hilo principal en ms por fotograma, sin renderizado ni generación inicial. Con 12 lechugas pasó de 0,0008 a 0,0040 en reposo y de 0,0356 a 0,0477 con brisa. Con las 12 primeras especies juntas pasó de 0,0008 a 0,0044 en reposo y de 0,0886 a 2,9407 con brisa. El coste cambia según la densidad y el equipo.
- Comparación visual en Chromium y WebGL con renderizado por software, misma semilla a edades 3,8, 5,85 y 7, además de parejas de lechugas, suculentas y hortalizas. No se ejecutaron clientes nativos Windows o Android.
- Validación final de la rama con `npm test`, 761 pruebas superadas, cero fallos. Compilaciones de producción y de prueba correctas. Prueba de navegador equivalente a tests/browser.js con las páginas servidas desde archivos locales en Chromium, recorrido, colocación, recarga de la partida y arranque de producción superados. dist/index.html, jugar/Invernadero.html y la copia local dist/Invernadero.html coinciden byte a byte.

## Hojas 3.0 · geometría por especie

Base f66ed6d. Rama desarrollo/hojas-3-geometria. Orden de src/vivero/catalogo.js, 15 bloques de 20 y cierre de 3. Continuar desde el último bloque publicado, contrastando el registro con formasHojas.js y origin/main.

Referencia común de los bloques. Archivo MHT de Textures.com entregado por el usuario, Creating Realistic 3D Plant 3, Shaping The Leaves, pasos 7–24 y 28–30. Se adaptan las curvas principal y laterales, torsión parcial y distribución de influencias según zona, sin incorporar las fotografías ni los recursos de Blender. La anatomía, superficies y semillas proceden del catálogo y los perfiles existentes.

Los controles de formasHojas.js se expresan en milésimas de ancho o radio. Los limbos abiertos reciben deformaciones locales durante la generación, antes de calcular las normales. Las caras de una hoja de espesor real comparten el desplazamiento. Los órganos cerrados varían por sección. Se conservan índices, atributos, poda y transición de crecimiento. La lechuga conserva su disposición en capas y usa amplitudes reducidas. Las cuatro pruebas específicas de separación pasaron en el primer bloque.

Prueba de bloque con Node 24 y scripts/validar-formas.js, indicando el primer número y la ruta de una copia de f66ed6d. Se comprueba que cambia la geometría adulta de cada especie, que se reproduce con la misma semilla, que los atributos de recorrido y lupa son finitos y que las referencias de los índices son válidas. También se construye una fase juvenil y se prepara la brisa. Cada fila registra el bloque aprobado y lo que falta.

**1–20** · Validado. Quedan 283 especies. F001 Lechuga de hoja, O001 Tagete francés, F019 Papa TPS, F030 Tomate cherry compacto, X001 Echeveria elegans, O021 Lavanda inglesa, O002 Girasol, F013 Zanahoria, F014 Rabanito, F015 Chirivía, F016 Salsifí, F003 Betarraga, F005 Nabo, F002 Espinaca, F004 Repollo, F006 Rúcula, F011 Radicchio, F012 Escarola, F007 Cilantro, F008 Perejil.

**21–40** · Validado. Quedan 263 especies. F009 Apio, F038 Albahaca, F010 Cebollín, F017 Cebolla, F018 Puerro, F031 Ají cristal, F032 Ají amarillo, F033 Rocoto, F034 Berenjena, F049 Poroto, F050 Arveja, F051 Haba, F054 Soya, O003 Caléndula, O004 Zinnia, O005 Cosmos, O006 Petunia, O007 Pensamiento, O008 Boca de dragón, O009 Capuchina.

**41–60** · Validado. Quedan 243 especies. O010 Alhelí, O011 Clavel, O012 Clavel chino, O013 Amapola común, O014 Dedal de oro, O015 Alyssum, O016 Aciano, O017 Guisante de olor, O018 Celosía, O019 Estátice, O020 Siempreviva de papel, O022 Geranio zonal, O023 Geranio hiedra, X002 Echeveria negra, X003 Echeveria pintada, X004 Echeveria peluda, X005 Echeveria agavoide, X006 Rosa fantasma, X007 Piedra lunar, X008 Siempreviva mayor.

**61–80** · Validado. Quedan 223 especies. X009 Siempreviva telaraña, X010 Aeonium arbóreo, X011 Aeonium de Haworth, X012 Rosa de montaña, X013 Orostachys, X014 Árbol de jade, X015 Jade plateado, X016 Collar de botones, X017 Cordón de San José, X018 Planta hélice, X019 Monedita, X020 Cola de burro, X021 Dedos rojos, X061 Asiento de suegra, X062 Bonete de obispo, X063 Cactus estrella, X064 Cactus erizo, X065 Cactus de Pascua boliviano, X066 Mammillaria alargada, X067 Mammillaria plumosa.

**81–100** · Validado. Quedan 203 especies. X068 Mammillaria anciana, X069 Cactus mentón, X070 Ferocactus, X071 Parodia dorada, X072 Rebutia, X073 Copiapoa ceniza, X074 Copiapoa humilde, X075 Copiapoa de Coquimbo, X076 Copiapoa de Paposo, X077 Quisquito rosado, X078 Quisquito curvo, X079 Quisco chileno, X080 Quisco costero, F035 Tomatillo, F036 Uchuva, F037 Okra, F039 Maíz dulce, F040 Quínoa, F041 Amaranto, F042 Pepino.

**101–120** · Validado. Quedan 183 especies. F043 Melón, F044 Sandía, F045 Zapallo italiano, F046 Zapallo camote, F047 Zapallo butternut, F048 Calabaza de peregrino, F052 Garbanzo, F053 Lenteja, F055 Orégano, F056 Tomillo, F057 Romero, F058 Salvia culinaria, F059 Menta verde, F020 Oca, F021 Olluco, F022 Mashua, F023 Topinambur, F024 Camote, F025 Yacón, F026 Ajo.

**121–140** · Validado. Quedan 163 especies. F027 Jengibre, F028 Cúrcuma, F029 Malanga, F061 Frutilla, F062 Frutilla chilena, F063 Espárrago, F064 Alcachofa, F065 Ruibarbo, F066 Frambuesa, F067 Zarzamora, F068 Grosellero rojo, F069 Cassis, F070 Grosella espinosa, F071 Arándano, F072 Murta o murtilla, F073 Limonero, F074 Limón sutil, F075 Naranjo dulce, F076 Mandarino, F077 Pomelo.

**141–160** · Validado. Quedan 143 especies. F078 Kumquat, F079 Manzano, F080 Peral, F081 Membrillero, F082 Duraznero, F083 Damasco, F084 Cerezo, F085 Guindo, F086 Ciruelo europeo, F087 Almendro, F088 Nogal, F089 Avellano europeo, F090 Castaño, O024 Verbena de jardín, O025 Lantana, O026 Hibisco o rosa china, O027 Bugambilia, O028 Margarita del Cabo, O029 Gazania, O030 Margarita arbustiva.

**161–180** · Validado. Quedan 123 especies. O031 Crisantemo, O032 Rosal de China, O033 Jazmín común, O034 Jazmín estrella, O035 Glicina, O036 Madreselva, O037 Alegría del hogar, O038 Hortensia, O039 Chilco, O040 Camelia, O041 Azalea, O042 Gardenia, O043 Rododendro, O044 Tulipán, O045 Narciso, O046 Jacinto, O047 Azucena, O048 Gladiolo, O049 Fresia, O050 Crocus.

**181–200** · Validado. Quedan 103 especies. O051 Agapanto, O052 Lirio barbado, O053 Dalia, O054 Hemerocallis, O055 Peonía, O056 Achira, O057 Ave del paraíso, O058 Alstroemeria o lirio del campo, O059 Añañuca roja, O060 Copihue, O061 Arrayán, O062 Canelo, O063 Notro, O076 Monstera o costilla de Adán, O077 Ficus benjamina, O078 Ficus lyrata, O079 Gomero, O080 Espatifilo o cuna de Moisés, O081 Anturio, O082 Potus.

**201–220** · Validado. Quedan 83 especies. O083 Filodendro corazón, O084 Calatea orbifolia, O085 Maranta, O086 Peperomia, O087 Cinta o mala madre, O088 Drácena, O089 Cheflera, O090 Palma de salón, O091 Areca, O092 Begonia rex, O093 Violeta africana, O094 Coleo, O095 Tradescantia, X022 Sedum dorado, X023 Sedum acre, X024 Sedum vistoso, X025 Kalanchoe florido, X026 Planta panda, X027 Madre de miles, X028 Oreja de cerdo.

**221–240** · Validado. Quedan 63 especies. X029 Garra de oso, X030 Doca, X031 Rayito de sol, X032 Rocío, X033 Verdolaga de flor, X034 Aloe vera, X035 Aloe candelabro, X036 Aloe tigre, X037 Aloe encaje, X038 Agave azul, X039 Agave americano, X040 Agave cuello de cisne, X041 Agave reina Victoria, F060 Melisa, F091 Caqui, F092 Higuera, F093 Granado, F094 Olivo, F095 Vid, F096 Palto.

**241–260** · Validado. Quedan 43 especies. F097 Chirimoyo, F098 Níspero, F099 Mango, F100 Kiwi, O064 Avellano chileno, O065 Maqui, O066 Coigüe, O067 Quillay, O068 Boldo, O069 Peumo, O070 Palma chilena, O071 Belloto del norte, O072 Litre, O073 Espino, O074 Pata de guanaco, O075 Chagual, O096 Helecho espada, O097 Culantrillo, O098 Orquídea Phalaenopsis, O099 Orquídea bailarina.

**261–280** · Validado. Quedan 23 especies. O100 Orquídea de caña, O101 Pasiflora azul, X042 Yuca gigante, X043 Sansevieria o lengua de suegra, X044 Sansevieria cilíndrica, X045 Haworthia cebra, X046 Haworthia ventana, X047 Haworthia truncada, X048 Gasteria, X049 Zamioculca, X050 Collar de perlas, X051 Collar de bananas, X052 Collar de corazones, X053 Flor de cera, X054 Hoya corazón, X055 Piedra viva, X056 Lithops mármol, X057 Lithops amarillo, X058 Conofito, X059 Piedra partida.

**281–300** · Validado. Quedan 3 especies. X060 Dientes de tigre, X094 Bromelia escarlata, X095 Bromelia plateada, X096 Clavel del aire, X097 Venus atrapamoscas, X098 Rocío del Cabo, X099 Sarracenia púrpura, X100 Nepenthes alada, X081 Copao, X082 Cactus candelabro chileno, X083 Cactus San Pedro, X084 Viejito, X085 Antorcha plateada, X086 Cactus azul, X087 Tuna, X088 Orejas de conejo, X089 Cactus de Navidad, X090 Cactus de Pascua, X091 Cactus muérdago, X092 Reina de la noche.

**301–303** · Validado. Quedan 0 especies. X093 Pitahaya, F101 Acelga, F102 Mizuna.

### Ajustes tras revisar los 16 bloques

Los 303 perfiles se publicaron en la rama desde c7d1fc1 hasta 9d9328b. Al repetir una validación se usa el orden del catálogo de f66ed6d. Para las pruebas de geometría de los bloques retocados se repitió `node scripts/validar-formas.js N /ruta/a/f66ed6d` con N igual a 1, 21 y 261. La copia de referencia necesita las dependencias del proyecto.

- En modeladoFoliar.js la semilla visual y el identificador estable del limbo fijan el giro y la asimetría. Las curvas se calculan por fila al construir la geometría. La frecuencia se limita según las filas disponibles. El LOD 2 conserva la representación económica. No se añade un paso por fotograma ni cambia el guardado.
- En cactus100.js las espinas, areolas y piel usan el mismo radio. En piedras300.js la trampa conserva su bisagra y la posición de los dientes. En las hojas carnosas y tubulares la deformación ocurre antes de montar la malla. La flor de cera y el collar de corazones también tienen parámetros de lámina abierta para sus versiones suspendidas.
- El espatifilo y la calatea combinan tres ondas amplias con 13 y 9 pliegues finos respectivamente. El sombreado atenúa los pliegues cuando faltan píxeles para resolverlos. Así se evita intentar representar 13 ciclos en 18 segmentos de recorrido. Se reutilizan los mapas y materiales de Hojas 2.0.
- La revisión en Chromium con SwiftShader incluyó las 303 especies a edad 7, semilla 742, y una comparación en la lupa de F001, F038, F031, O080, O084, X061, O009, X001 y X097 con f66ed6d. Se volvió a renderizar F018, F015, F016 y F006 tras ajustar su curvatura y se revisaron cinco ejemplares colgantes. Sin errores de WebGL en estas vistas. Las pruebas de hojas3.test.js también abarcan las nueve especies colgantes en ambos niveles de detalle.

### Separación y limitaciones

El barrido de F001 con 256 combinaciones de edad, semilla y estado, vistas de cerca y a distancia, pasó las 512 comprobaciones con un margen de 0,04 mm. La prueba independiente comprueba los triángulos de hojas distintas. Las pruebas de lechuga.test.js incluyen crecimiento, brisa y macetas próximas.

Tras ajustar chirivía, puerro, salsifí y rúcula, `node scripts/medir-contactos.js` dio los siguientes resultados con el contacto aplicado a 12 parejas de plantas. Se cuentan pares de triángulos y pares de limbos, no la superficie visible.

| Medida | f66ed6d | Hojas 3.0 |
| --- | ---: | ---: |
| Cruces de triángulos entre plantas | 990 | 942 |
| Cruces de triángulos totales, incluidos los internos | 63 655 | 63 621 |
| Pares de limbos con cruce | 1 009 | 1 003 |
| Cruces de lechuga | 0 | 0 |

El contacto general sigue siendo aproximado. De los 942 cruces entre plantas, X001 Echeveria elegans aporta 924. La mejora agregada no garantiza separación para todas las posturas ni para todas las especies. Se mantiene como caso de trabajo futuro.

### Trepadoras en celosía

La primera ejecución completa detectó que un borde de hoja entraba en el margen del panel Viña. En las jardineras el nervio es un tallo independiente, de modo que ahora se conserva la curva central original y se limita sólo el desplazamiento hacia el plano del marco, reservando 1,7 mm sobre su espesor cuando hay espacio. La orientación se calcula respecto del cepellón. La restricción se aplica una vez al construir la guía y conserva el movimiento hacia fuera. Pasaron las nueve pruebas de `node --test tests/jardineras/camino.test.js tests/vivero/hojas3.test.js`, sin modificar la prueba original del panel.

### Espacio para el tomate cherry

El perfil nuevo de F030 redujo el espacio libre en la hoja compuesta h3. En un barrido inicial de 128 semillas, un vértice entraba 0,006 mm en la esfera del segundo fruto de la primera tanda de tomates, con semilla 9. Se ajustó el azimut de nacimiento de h3 de 2,56 a 2,62 radianes desde el brote, sin desplazar el racimo ni cambiar el tamaño del fruto. Con la prueba de distancia de tests/vivero/racimos.test.js extendida localmente a las semillas 1–256, pose 7 y LOD 1, ningún vértice de las zonas de poda quedó a menos de 2 mm de las esferas de los frutos. Se repitió la comprobación del bloque 1–20.

### Verificación de entrega

Las 765 pruebas de `npm test` pasaron, sin omisiones. Se recompilaron producción y pruebas con `npm run build` y `node build.js --test`. Se ejecutaron las comprobaciones de tests/browser.js en Chromium con SwiftShader sobre una ruta HTTP local simulada, sin red. Se comprobó el recorrido, la manipulación de macetas, la instalación de agua, la recuperación de la partida al reabrir y la apertura de producción. Las lecturas de píxeles en software emitieron avisos de rendimiento. Queda pendiente comprobar FPS y consumo en equipos físicos Windows y Android.

Los archivos dist/index.html y jugar/Invernadero.html son idénticos, de 33 923 238 bytes cada uno, 8 430 bytes más que en f66ed6d. El launcher toma la versión de GitHub. No se genera ZIP.

### Coste de generación

Node 24.22.3, pose 7, semilla 742, LOD 1, variante 0. Una ronda de calentamiento y mediana de cinco rondas. Se genera, mide y libera cada ejemplar. Los dos códigos acumularon 4 607 473 triángulos, 148 821 480 bytes de geometría y 591 llamadas de dibujo para todo el catálogo. Estos totales se calculan sumando los 303 modelos por separado.

La primera medición sin otras suites alternó catálogos enteros con `node scripts/medir-hojas.js todas /ruta/a/f66ed6d`. El tiempo de CPU del proceso subió de 6 944 a 7 985 ms (+15,0 %) y el del hilo principal de 6 146 a 7 387 ms. Las rondas individuales del hilo variaron entre 4,46 y 8,39 segundos. Para reducir el efecto de las oscilaciones de la máquina se repitió con la opción `--pares`, alternando la revisión inicial cada cinco especies.

| Medianas por catálogo al alternar cada cinco especies | f66ed6d | Hojas 3.0 |
| --- | ---: | ---: |
| Tiempo transcurrido | 5 081 ms | 5 605 ms |
| CPU del proceso | 6 949 ms | 7 561 ms |
| CPU del hilo principal | 5 042 ms | 5 538 ms |

El aumento de la mediana de CPU del proceso fue del 8,8 % en esta segunda medición. La variabilidad entre rondas impide asignar un porcentaje exacto al cambio en un dispositivo concreto. El coste de las curvas se paga al crear o reconstruir la planta. Estas pruebas de generación no miden FPS. El sombreado adicional de los pliegues depende de la resolución de la hoja en pantalla.

Estado de cierre del catálogo a partir de 213e15a. Se verificaron las 303 especies, las correcciones de las macetas colgantes, la celosía y el tomate. Los archivos de distribución se publican con este registro.
