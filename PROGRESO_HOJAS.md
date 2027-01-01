# Hojas 2.0 · primera tanda

Base 307dff3, rama desarrollo/hojas-realistas-2. Orden estable de src/vivero/catalogo.js. Alcance 1–101 de 303. Dejar 102–202 y 203–303 sin activar hasta autorización. Continuar desde la última fila validada y comparar con origin/main antes de integrar.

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
