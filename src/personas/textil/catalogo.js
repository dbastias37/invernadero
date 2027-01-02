// Calibraciones visuales para esta retícula. No son mediciones de las fotos.
// g/m², espesor de contacto en mm, distensibilidades de arista en m/N,
// pérdida interna en s⁻¹ y resistencia superficial del aire en kg/(m²·s).
function tela(nombre,gramaje,mm,ancho,largo,sesgo,flexion,perdida,aire,rugosidad){
 return Object.freeze({nombre,gramaje,mm,ancho,largo,sesgo,flexion,perdida,aire,rugosidad})
}
export const tejidos=Object.freeze({
 punto:   tela('Punto grueso',420,4.2,.009,.0038,.025,.095,4.2,.68,.95),
 crochet: tela('Croché modular',510,5.1,.006,.0032,.018,.042,5.1,.46,.99),
 polar:   tela('Polar de pelo corto',310,4,.0048,.002,.012,.031,7,.91,1),
 felpa:   tela('Felpa de polerón',350,2.3,.004,.0016,.012,.05,5.5,.73,.93),
 popelina:tela('Algodón liviano',135,.45,.00065,.00045,.009,.24,2,.59,.86),
 sarga:   tela('Sarga estructurada',260,1.1,.001,.0006,.006,.022,3.8,.52,.84),
 jersey:  tela('Punto fino',185,.8,.008,.0022,.02,.19,2.6,.55,.89)
})

function molde(nombre,zona,tejido,detalle,observar){
 return Object.freeze({nombre,zona,tejido,detalle,observar})
}
export const patrones=Object.freeze({
 sueter:molde('Suéter de franjas','superior','punto','Cuello y puños acanalados, manga globo y bajo recogido.','Al abrir los brazos, mira cuánto cae la tela bajo el antebrazo.'),
 cardigan:molde('Cárdigan de cuadros','superior','crochet','Dos delanteros libres, espalda continua y tapeta de punto.','Al girar, cada borde de la abertura sigue un recorrido propio.'),
 polar:molde('Chaqueta frutilla','superior','polar','Cuello alto, canesú verde, cierre central y puños cortos.','El cierre limita el movimiento en el centro del pecho.'),
 poleron:molde('Polerón retro','superior','felpa','Paños diagonales, hombro caído, puños y pretina.','Al doblar el codo, los pliegues se juntan en la cara interior.'),
 barril:molde('Pantalón barril','inferior','sarga','Cintura alta, amplitud en la rodilla y bajo entallado.','Al dar un paso, cada pernera se mueve por separado.'),
 falda:molde('Falda con vuelo','inferior','jersey','Cintura fruncida, paño continuo y dobladillo ancho.','Al frenar un giro, el ruedo sigue avanzando y luego se asienta.')
})

// El número identifica el orden de las referencias, no una variante de campaña.
// La primera opción es la aproximación disponible. Las diferencias son tareas de arte.
const fichas=[
 ['sueter','punto','Franjas con zigzag. Manga abombada antes del puño y cuello redondo.'],
 ['cardigan','crochet','Bloques pastel y botones florales. Frente abierto, largo hasta cadera.'],
 ['cardigan','crochet','Versión corta en salvia y crema. Hombro caído y borde continuo.'],
 ['sueter','crochet','Módulos celestes con uniones rojas. Reservar ancho para las costuras.'],
 ['sueter','crochet','Dorso turquesa. Rombos alineados entre espalda y mangas amplias.'],
 ['sueter','crochet','Frente del conjunto anterior. Cuello alto, cintura recogida y pantalón vichy.'],
 ['cardigan','punto','Damero verde. Comparar el brazo elevado, axila y dos bajos libres.'],
 ['sueter','punto','Hongos sobre celeste, camisa interior y pantalón globo rojo con tobillo recogido.'],
 ['polar','polar','Chaqueta cerrada con canesú de hojas, cuello erguido y volumen mate.'],
 ['polar','polar','Chaqueta abierta. Separar tapetas desde el cuello y dejar ver la primera capa.'],
 ['barril','sarga','Tartán burdeos. Pernera ancha corta, pliegue profundo y tobillo despejado.'],
 ['barril','popelina','Vichy pequeño. Frunces de cintura y costura curva hacia el bajo.'],
 ['barril','sarga','Verde liso. Paneles delantero y trasero, bolsillos y pinzas de bajo.'],
 ['barril','felpa','Conjunto gris. Tiro amplio, rodilla blanda y bajo corto sin puño.'],
 ['poleron','felpa','Burdeos. Mangas voluminosas, capucha de doble capa y ajuste con cordón.'],
 ['poleron','felpa','Bloques retro. Cortes diagonales y canalé a contraste en los tres remates.'],
 ['poleron','felpa','Cierre y cuello envolvente. Bajo en A, manga recogida y pernera con recortes.'],
 ['barril','popelina','Cuadro negro. Comparar holgura del tiro delantero y trasero, bajo con vuelta.'],
 ['falda','jersey','Conjunto deportivo gris. Pretina elástica, franjas laterales y ondas largas.'],
 ['falda','sarga','Camuflaje. Paños de gran vuelo, pliegues anchos y bolsillos laterales.']
]
export const referencias=Object.freeze(fichas.map(([molde,tejido,nota],i)=>
 Object.freeze({id:i+1,molde,tejido,nota})))
