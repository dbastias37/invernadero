// Orden del catálogo. Los cuatro primeros controles son milésimas del ancho
// de la lámina. En órganos cerrados el último controla el radio de la sección.
function forma(arco,copa,giro,rizo,volumen=0){
 return {arco:arco/1000,copa:copa/1000,giro:giro/1000,rizo:rizo/1000,volumen:volumen/1000}
}
export const formas={
 F001:forma(3,4,5,7), // Lechuga de hoja
 O001:forma(24,13,28,15), // Tagete francés
 F019:forma(34,21,25,31), // Papa TPS
 F030:forma(36,19,31,34), // Tomate cherry compacto
 X001:forma(12,12,6,3), // Echeveria elegans
 O021:forma(19,14,22,6), // Lavanda inglesa
 O002:forma(38,32,30,33), // Girasol
 F013:forma(23,16,31,15), // Zanahoria
 F014:forma(27,26,24,36), // Rabanito
 F015:forma(9,8,10,10), // Chirivía
 F016:forma(26,26,38,8), // Salsifí
 F003:forma(36,37,33,47), // Betarraga
 F005:forma(33,27,24,43), // Nabo
 F002:forma(38,31,21,27), // Espinaca
 F004:forma(26,42,14,25), // Repollo
 F006:forma(21,11,23,16), // Rúcula
 F011:forma(26,37,22,26), // Radicchio
 F012:forma(29,28,27,51), // Escarola
 F007:forma(27,18,24,31), // Cilantro
 F008:forma(29,20,30,39), // Perejil
 F009:forma(30,21,32,27), // Apio
 F038:forma(39,34,25,30), // Albahaca
 F010:forma(0,0,0,0,45), // Cebollín
 F017:forma(0,0,0,0,27), // Cebolla
 F018:forma(4,10,27,9), // Puerro
 F031:forma(38,18,42,14), // Ají cristal
 F032:forma(32,22,39,15), // Ají amarillo
 F033:forma(31,26,28,22), // Rocoto
 F034:forma(35,29,24,36), // Berenjena
 F049:forma(36,25,27,18), // Poroto
 F050:forma(27,16,28,11), // Arveja
 F051:forma(29,25,19,12), // Haba
 F054:forma(32,18,31,22), // Soya
 O003:forma(31,22,19,28), // Caléndula
 O004:forma(29,26,20,24), // Zinnia
 O005:forma(0,0,0,0,70), // Cosmos
 O006:forma(26,20,26,19), // Petunia
 O007:forma(20,22,17,27), // Pensamiento
 O008:forma(26,21,27,12), // Boca de dragón
 O009:forma(42,39,26,17), // Capuchina
 O010:forma(35,21,18,18), // Alhelí
 O011:forma(29,29,37,6), // Clavel
 O012:forma(33,25,41,7), // Clavel chino
 O013:forma(36,17,37,38), // Amapola común
 O014:forma(0,0,0,0,64), // Dedal de oro
 O015:forma(23,17,21,10), // Alyssum
 O016:forma(24,22,34,16), // Aciano
 O017:forma(28,20,25,14), // Guisante de olor
 O018:forma(35,23,28,21), // Celosía
 O019:forma(27,22,26,31), // Estátice
 O020:forma(31,27,25,17), // Siempreviva de papel
 O022:forma(40,36,32,26), // Geranio zonal
 O023:forma(32,25,26,21), // Geranio hiedra
 X002:forma(0,0,0,0,34), // Echeveria negra
 X003:forma(0,0,0,0,26), // Echeveria pintada
 X004:forma(0,0,0,0,29), // Echeveria peluda
 X005:forma(0,0,0,0,32), // Echeveria agavoide
 X006:forma(0,0,0,0,43), // Rosa fantasma
 X007:forma(0,0,0,0,27), // Piedra lunar
 X008:forma(0,0,0,0,20), // Siempreviva mayor
 X009:forma(0,0,0,0,24), // Siempreviva telaraña
 X010:forma(0,0,0,0,33), // Aeonium arbóreo
 X011:forma(0,0,0,0,36), // Aeonium de Haworth
 X012:forma(0,0,0,0,28), // Rosa de montaña
 X013:forma(0,0,0,0,23), // Orostachys
 X014:forma(0,0,0,0,42), // Árbol de jade
 X015:forma(0,0,0,0,46), // Jade plateado
 X016:forma(0,0,0,0,26), // Collar de botones
 X017:forma(0,0,0,0,15), // Cordón de San José
 X018:forma(0,0,0,0,29), // Planta hélice
 X019:forma(0,0,0,0,33), // Monedita
 X020:forma(0,0,0,0,54), // Cola de burro
 X021:forma(0,0,0,0,47), // Dedos rojos
 X061:forma(0,0,0,0,14), // Asiento de suegra
 X062:forma(0,0,0,0,9), // Bonete de obispo
 X063:forma(0,0,0,0,12), // Cactus estrella
 X064:forma(0,0,0,0,17), // Cactus erizo
 X065:forma(0,0,0,0,13), // Cactus de Pascua boliviano
 X066:forma(0,0,0,0,10), // Mammillaria alargada
 X067:forma(0,0,0,0,11), // Mammillaria plumosa
 X068:forma(0,0,0,0,13), // Mammillaria anciana
 X069:forma(0,0,0,0,19), // Cactus mentón
 X070:forma(0,0,0,0,16), // Ferocactus
 X071:forma(0,0,0,0,14), // Parodia dorada
 X072:forma(0,0,0,0,17), // Rebutia
 X073:forma(0,0,0,0,11), // Copiapoa ceniza
 X074:forma(0,0,0,0,12), // Copiapoa humilde
 X075:forma(0,0,0,0,9), // Copiapoa de Coquimbo
 X076:forma(0,0,0,0,13), // Copiapoa de Paposo
 X077:forma(0,0,0,0,15), // Quisquito rosado
 X078:forma(0,0,0,0,16), // Quisquito curvo
 X079:forma(0,0,0,0,10), // Quisco chileno
 X080:forma(0,0,0,0,11), // Quisco costero
 F035:forma(32,27,24,27), // Tomatillo
 F036:forma(36,28,27,25), // Uchuva
 F037:forma(48,32,27,28), // Okra
 F039:forma(56,43,61,12), // Maíz dulce
 F040:forma(33,22,31,20), // Quínoa
 F041:forma(37,24,41,18), // Amaranto
 F042:forma(41,28,31,34), // Pepino
 F043:forma(39,33,32,27), // Melón
 F044:forma(44,27,40,37), // Sandía
 F045:forma(47,34,29,36), // Zapallo italiano
 F046:forma(49,31,27,34), // Zapallo camote
 F047:forma(52,37,32,35), // Zapallo butternut
 F048:forma(43,36,25,29), // Calabaza de peregrino
 F052:forma(24,15,19,18), // Garbanzo
 F053:forma(22,11,15,9), // Lenteja
 F055:forma(25,23,19,17), // Orégano
 F056:forma(24,16,20,7), // Tomillo
 F057:forma(33,28,36,5), // Romero
 F058:forma(34,28,24,31), // Salvia culinaria
 F059:forma(28,25,20,29), // Menta verde
 F020:forma(31,18,22,11), // Oca
 F021:forma(24,27,18,12), // Olluco
 F022:forma(38,26,31,22), // Mashua
 F023:forma(37,29,30,35), // Topinambur
 F024:forma(39,25,32,24), // Camote
 F025:forma(43,26,28,29), // Yacón
 F026:forma(47,39,53,10), // Ajo
 F027:forma(40,28,41,15), // Jengibre
 F028:forma(45,31,34,23), // Cúrcuma
 F029:forma(48,43,27,24), // Malanga
 F061:forma(27,21,22,30), // Frutilla
 F062:forma(31,25,25,33), // Frutilla chilena
 F063:forma(0,0,0,0,41), // Espárrago
 F064:forma(26,32,22,43), // Alcachofa
 F065:forma(42,37,28,48), // Ruibarbo
 F066:forma(27,18,26,32), // Frambuesa
 F067:forma(31,19,29,36), // Zarzamora
 F068:forma(29,27,23,28), // Grosellero rojo
 F069:forma(32,28,24,30), // Cassis
 F070:forma(30,22,26,28), // Grosella espinosa
 F071:forma(25,19,23,10), // Arándano
 F072:forma(20,17,22,7), // Murta o murtilla
 F073:forma(25,20,31,15), // Limonero
 F074:forma(28,22,32,13), // Limón sutil
 F075:forma(31,24,28,14), // Naranjo dulce
 F076:forma(23,20,34,12), // Mandarino
 F077:forma(34,27,33,18), // Pomelo
 F078:forma(26,16,24,9), // Kumquat
 F079:forma(31,24,28,22), // Manzano
 F080:forma(29,25,23,17), // Peral
 F081:forma(35,19,25,17), // Membrillero
 F082:forma(41,15,46,21), // Duraznero
 F083:forma(35,25,23,24), // Damasco
 F084:forma(34,20,32,27), // Cerezo
 F085:forma(32,21,30,24), // Guindo
 F086:forma(28,23,26,19), // Ciruelo europeo
 F087:forma(39,19,41,17), // Almendro
 F088:forma(38,24,34,18), // Nogal
 F089:forma(34,30,25,30), // Avellano europeo
 F090:forma(42,26,39,28), // Castaño
 O024:forma(27,18,31,26), // Verbena de jardín
 O025:forma(31,26,23,37), // Lantana
 O026:forma(37,26,33,25), // Hibisco o rosa china
 O027:forma(30,22,25,12), // Bugambilia
 O028:forma(25,18,32,28), // Margarita del Cabo
 O029:forma(30,24,39,16), // Gazania
 O030:forma(34,23,31,22), // Margarita arbustiva
 O031:forma(29,22,32,34), // Crisantemo
 O032:forma(29,21,27,22), // Rosal de China
 O033:forma(26,20,29,13), // Jazmín común
 O034:forma(28,22,31,14), // Jazmín estrella
 O035:forma(32,21,33,15), // Glicina
 O036:forma(26,24,25,19), // Madreselva
 O037:forma(33,25,33,28), // Alegría del hogar
 O038:forma(38,31,25,31), // Hortensia
 O039:forma(33,16,32,16), // Chilco
 O040:forma(21,22,19,7), // Camelia
 O041:forma(25,22,26,14), // Azalea
 O042:forma(28,27,23,12), // Gardenia
 O043:forma(32,27,30,14), // Rododendro
 O044:forma(36,48,35,19), // Tulipán
 O045:forma(49,46,51,7), // Narciso
 O046:forma(38,42,41,8), // Jacinto
 O047:forma(39,29,32,16), // Azucena
 O048:forma(34,35,36,6), // Gladiolo
 O049:forma(42,37,43,9), // Fresia
 O050:forma(31,39,38,6), // Crocus
 O051:forma(54,38,57,9), // Agapanto
 O052:forma(38,43,36,6), // Lirio barbado
 O053:forma(32,26,27,31), // Dalia
 O054:forma(51,39,54,14), // Hemerocallis
 O055:forma(34,24,30,25), // Peonía
 O056:forma(46,44,37,29), // Achira
 O057:forma(44,42,29,23), // Ave del paraíso
 O058:forma(37,21,41,14), // Alstroemeria o lirio del campo
 O059:forma(43,36,49,12), // Añañuca roja
 O060:forma(27,21,33,18), // Copihue
 O061:forma(20,16,19,8), // Arrayán
 O062:forma(36,27,28,12), // Canelo
 O063:forma(31,21,30,18), // Notro
 O076:forma(27,22,26,20), // Monstera o costilla de Adán
 O077:forma(24,22,26,12), // Ficus benjamina
 O078:forma(39,28,35,41), // Ficus lyrata
 O079:forma(25,23,19,9), // Gomero
 O080:forma(54,46,56,36), // Espatifilo o cuna de Moisés
 O081:forma(32,28,22,16), // Anturio
 O082:forma(39,30,33,23), // Potus
 O083:forma(40,32,28,19), // Filodendro corazón
 O084:forma(43,36,44,31), // Calatea orbifolia
 O085:forma(36,37,32,27), // Maranta
 O086:forma(21,23,16,10), // Peperomia
 O087:forma(65,42,61,12), // Cinta o mala madre
 O088:forma(44,41,37,11), // Drácena
 O089:forma(36,23,28,13), // Cheflera
 O090:forma(42,25,52,10), // Palma de salón
 O091:forma(54,29,65,13), // Areca
 O092:forma(35,28,48,44), // Begonia rex
 O093:forma(21,27,19,22), // Violeta africana
 O094:forma(29,23,29,39), // Coleo
 O095:forma(35,28,34,17), // Tradescantia
 X022:forma(0,0,0,0,41), // Sedum dorado
 X023:forma(0,0,0,0,36), // Sedum acre
 X024:forma(0,0,0,0,28), // Sedum vistoso
 X025:forma(0,0,0,0,32), // Kalanchoe florido
 X026:forma(0,0,0,0,24), // Planta panda
 X027:forma(0,0,0,0,19), // Madre de miles
 X028:forma(0,0,0,0,34), // Oreja de cerdo
 X029:forma(0,0,0,0,38), // Garra de oso
 X030:forma(0,0,0,0,21), // Doca
 X031:forma(0,0,0,0,23), // Rayito de sol
 X032:forma(0,0,0,0,33), // Rocío
 X033:forma(0,0,0,0,42), // Verdolaga de flor
 X034:forma(0,0,0,0,20), // Aloe vera
 X035:forma(0,0,0,0,22), // Aloe candelabro
 X036:forma(0,0,0,0,17), // Aloe tigre
 X037:forma(0,0,0,0,18), // Aloe encaje
 X038:forma(0,0,0,0,13), // Agave azul
 X039:forma(0,0,0,0,16), // Agave americano
 X040:forma(0,0,0,0,14), // Agave cuello de cisne
 X041:forma(0,0,0,0,15), // Agave reina Victoria
 F060:forma(32,27,25,36), // Melisa
 F091:forma(31,23,23,15), // Caqui
 F092:forma(44,34,33,28), // Higuera
 F093:forma(25,17,28,12), // Granado
 F094:forma(29,17,32,9), // Olivo
 F095:forma(44,30,36,37), // Vid
 F096:forma(38,24,39,12), // Palto
 F097:forma(38,30,33,15), // Chirimoyo
 F098:forma(36,35,26,31), // Níspero
 F099:forma(48,27,47,23), // Mango
 F100:forma(39,28,29,33), // Kiwi
 O064:forma(26,22,21,19), // Avellano chileno
 O065:forma(30,23,22,26), // Maqui
 O066:forma(27,17,24,16), // Coigüe
 O067:forma(24,21,22,18), // Quillay
 O068:forma(19,22,18,21), // Boldo
 O069:forma(27,24,21,13), // Peumo
 O070:forma(42,32,50,9), // Palma chilena
 O071:forma(28,23,22,15), // Belloto del norte
 O072:forma(25,24,23,17), // Litre
 O073:forma(22,17,20,8), // Espino
 O074:forma(23,21,25,12), // Pata de guanaco
 O075:forma(36,43,31,11), // Chagual
 O096:forma(39,24,37,21), // Helecho espada
 O097:forma(32,18,33,25), // Culantrillo
 O098:forma(24,24,22,13), // Orquídea Phalaenopsis
 O099:forma(28,26,23,15), // Orquídea bailarina
 O100:forma(26,27,24,11), // Orquídea de caña
 O101:forma(36,25,35,32), // Pasiflora azul
 X042:forma(0,0,0,0,16), // Yuca gigante
 X043:forma(0,0,0,0,18), // Sansevieria o lengua de suegra
 X044:forma(0,0,0,0,26), // Sansevieria cilíndrica
 X045:forma(0,0,0,0,19), // Haworthia cebra
 X046:forma(0,0,0,0,21), // Haworthia ventana
 X047:forma(0,0,0,0,15), // Haworthia truncada
 X048:forma(0,0,0,0,22), // Gasteria
 X049:forma(0,0,0,0,26), // Zamioculca
 X050:forma(0,0,0,0,47), // Collar de perlas
 X051:forma(0,0,0,0,41), // Collar de bananas
 X052:forma(23,17,24,14,45), // Collar de corazones
 X053:forma(26,23,19,10,28), // Flor de cera
 X054:forma(0,0,0,0,23), // Hoya corazón
 X055:forma(0,0,0,0,13), // Piedra viva
 X056:forma(0,0,0,0,12), // Lithops mármol
 X057:forma(0,0,0,0,14), // Lithops amarillo
 X058:forma(0,0,0,0,18), // Conofito
 X059:forma(0,0,0,0,13), // Piedra partida
 X060:forma(0,0,0,0,14), // Dientes de tigre
 X094:forma(0,0,0,0,26), // Bromelia escarlata
 X095:forma(0,0,0,0,25), // Bromelia plateada
 X096:forma(0,0,0,0,34), // Clavel del aire
 X097:forma(12,22,13,16,19), // Venus atrapamoscas
 X098:forma(0,0,0,0,28), // Rocío del Cabo
 X099:forma(0,0,0,0,16), // Sarracenia púrpura
 X100:forma(0,0,0,0,21), // Nepenthes alada
 X081:forma(0,0,0,0,13), // Copao
 X082:forma(0,0,0,0,12), // Cactus candelabro chileno
 X083:forma(0,0,0,0,19), // Cactus San Pedro
 X084:forma(0,0,0,0,17), // Viejito
 X085:forma(0,0,0,0,15), // Antorcha plateada
 X086:forma(0,0,0,0,14), // Cactus azul
 X087:forma(0,0,0,0,26), // Tuna
 X088:forma(0,0,0,0,22), // Orejas de conejo
 X089:forma(0,0,0,0,34), // Cactus de Navidad
 X090:forma(0,0,0,0,29), // Cactus de Pascua
 X091:forma(0,0,0,0,32), // Cactus muérdago
 X092:forma(0,0,0,0,39), // Reina de la noche
 X093:forma(0,0,0,0,24), // Pitahaya
 F101:forma(45,38,39,52), // Acelga
 F102:forma(35,21,36,34), // Mizuna
}
