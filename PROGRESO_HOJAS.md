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
