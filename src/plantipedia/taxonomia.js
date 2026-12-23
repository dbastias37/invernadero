// Parentescos botánicos por género. El campo «familia» del vivero identifica
// colecciones gráficas y puede reunir especies de órdenes distintos.
// Angiospermas según APG IV (https://doi.org/10.1111/boj.12385), cotejadas
// con https://powo.science.kew.org/. Helechos según PPG I
// (https://doi.org/10.1111/jse.12229). Se conserva la nomenclatura del catálogo.
const ordenes={
 Alismatales:{
  Araceae:'Anthurium Colocasia Epipremnum Monstera Philodendron Spathiphyllum Zamioculcas'
 },
 Apiales:{
  Apiaceae:'Apium Coriandrum Daucus Pastinaca Petroselinum',
  Araliaceae:'Heptapleurum'
 },
 Arecales:{Arecaceae:'Chamaedorea Chrysalidocarpus Jubaea'},
 Asparagales:{
  Amaryllidaceae:'Agapanthus Allium Narcissus Phycella',
  Asparagaceae:'Agave Asparagus Chlorophytum Dracaena Hyacinthus Yucca',
  Asphodelaceae:'Aloe Aristaloe Gasteria Gonialoe Haworthia Haworthiopsis Hemerocallis',
  Iridaceae:'Crocus Freesia Gladiolus Iris',
  Orchidaceae:'Dendrobium Oncidium Phalaenopsis'
 },
 Asterales:{
  Asteraceae:'Argyranthemum Calendula Centaurea Chrysanthemum Cichorium Cosmos Curio Cynara Dahlia Gazania Helianthus Lactuca Osteospermum Smallanthus Tagetes Tragopogon Xerochrysum Zinnia'
 },
 Brassicales:{
  Brassicaceae:'Brassica Eruca Lobularia Matthiola Raphanus',
  Tropaeolaceae:'Tropaeolum'
 },
 Canellales:{Winteraceae:'Drimys'},
 Caryophyllales:{
  Aizoaceae:'Carpobrotus Conophytum Faucaria Lampranthus Lithops Mesembryanthemum Pleiospilos',
  Amaranthaceae:'Amaranthus Beta Celosia Chenopodium Spinacia',
  Basellaceae:'Ullucus',
  Cactaceae:'Astrophytum Browningia Cephalocereus Cleistocactus Copiapoa Echinopsis Epiphyllum Eriosyce Eulychnia Ferocactus Gymnocalycium Kroenleinia Leucostele Mammillaria Opuntia Parodia Pilosocereus Rebutia Rhipsalidopsis Rhipsalis Schlumbergera Selenicereus',
  Caryophyllaceae:'Dianthus',
  Didiereaceae:'Portulacaria',
  Droseraceae:'Dionaea Drosera',
  Montiaceae:'Cistanthe',
  Nepenthaceae:'Nepenthes',
  Nyctaginaceae:'Bougainvillea',
  Plumbaginaceae:'Limonium',
  Polygonaceae:'Rheum',
  Portulacaceae:'Portulaca'
 },
 Commelinales:{Commelinaceae:'Tradescantia'},
 Cornales:{Hydrangeaceae:'Hydrangea'},
 Cucurbitales:{
  Begoniaceae:'Begonia',
  Cucurbitaceae:'Citrullus Cucumis Cucurbita Lagenaria'
 },
 Dipsacales:{Caprifoliaceae:'Lonicera'},
 Ericales:{
  Actinidiaceae:'Actinidia',
  Balsaminaceae:'Impatiens',
  Ebenaceae:'Diospyros',
  Ericaceae:'Rhododendron Vaccinium',
  Sarraceniaceae:'Sarracenia',
  Theaceae:'Camellia'
 },
 Fabales:{
  Fabaceae:'Cicer Glycine Lathyrus Lens Phaseolus Pisum Vachellia Vicia Wisteria',
  Quillajaceae:'Quillaja'
 },
 Fagales:{
  Betulaceae:'Corylus',
  Fagaceae:'Castanea',
  Juglandaceae:'Juglans',
  Nothofagaceae:'Nothofagus'
 },
 Gentianales:{
  Apocynaceae:'Ceropegia Hoya Trachelospermum',
  Rubiaceae:'Gardenia'
 },
 Geraniales:{Geraniaceae:'Pelargonium'},
 Lamiales:{
  Gesneriaceae:'Streptocarpus',
  Lamiaceae:'Coleus Lavandula Melissa Mentha Ocimum Origanum Salvia Thymus',
  Oleaceae:'Jasminum Olea',
  Plantaginaceae:'Antirrhinum',
  Verbenaceae:'Glandularia Lantana'
 },
 Laurales:{
  Lauraceae:'Beilschmiedia Cryptocarya Persea',
  Monimiaceae:'Peumus'
 },
 Liliales:{
  Alstroemeriaceae:'Alstroemeria',
  Liliaceae:'Lilium Tulipa',
  Philesiaceae:'Lapageria'
 },
 Magnoliales:{Annonaceae:'Annona'},
 Malpighiales:{
  Passifloraceae:'Passiflora',
  Violaceae:'Viola'
 },
 Malvales:{Malvaceae:'Abelmoschus Hibiscus'},
 Myrtales:{
  Lythraceae:'Punica',
  Myrtaceae:'Luma Ugni',
  Onagraceae:'Fuchsia'
 },
 Oxalidales:{
  Elaeocarpaceae:'Aristotelia',
  Oxalidaceae:'Oxalis'
 },
 Piperales:{Piperaceae:'Peperomia'},
 Poales:{
  Bromeliaceae:'Aechmea Guzmania Puya Tillandsia',
  Poaceae:'Zea'
 },
 Polypodiales:{
  Nephrolepidaceae:'Nephrolepis',
  Pteridaceae:'Adiantum'
 },
 Proteales:{Proteaceae:'Embothrium Gevuina'},
 Ranunculales:{Papaveraceae:'Eschscholzia Papaver'},
 Rosales:{
  Moraceae:'Ficus',
  Rosaceae:'Cydonia Eriobotrya Fragaria Malus Prunus Pyrus Rosa Rubus'
 },
 Sapindales:{
  Anacardiaceae:'Lithraea Mangifera',
  Rutaceae:'Citrus'
 },
 Saxifragales:{
  Crassulaceae:'Aeonium Cotyledon Crassula Echeveria Graptopetalum Hylotelephium Kalanchoe Orostachys Pachyphytum Sedum Sempervivum',
  Grossulariaceae:'Ribes',
  Paeoniaceae:'Paeonia'
 },
 Solanales:{
  Convolvulaceae:'Ipomoea',
  Solanaceae:'Capsicum Petunia Physalis Solanum'
 },
 Vitales:{Vitaceae:'Vitis'},
 Zingiberales:{
  Cannaceae:'Canna',
  Marantaceae:'Goeppertia Maranta',
  Strelitziaceae:'Strelitzia',
  Zingiberaceae:'Curcuma Zingiber'
 }
}

const porGenero=new Map()
for(const [orden,familias] of Object.entries(ordenes)){
 for(const [familia,generos] of Object.entries(familias)){
  for(const genero of generos.split(' '))porGenero.set(genero,{orden,familia})
 }
}

// La acelga y la betarraga comparten especie, igual que la mizuna y el nabo.
// La ficha original retiene el grupo, la variedad o la subespecie. En híbridos
// con nombre propio, el signo × es parte del nombre que se muestra y se busca.
export function taxonomia(f){
 const especie=f.latin.split(/\s+(?:·|var\.|subsp\.)\s+/)[0]
 const genero=especie.split(' ')[0]
 return {...porGenero.get(genero),genero,especie}
}
