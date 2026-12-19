// Fotos del cuaderno de Segunda Hoja. La visita y el pedido no alteran la identidad.
const nombres = [
  'Paula Mella', 'Matías Herrera', 'Teresa Muñoz', 'Álvaro Ponce',
  'Florencia Baeza', 'Rodrigo Nahuel', 'Inés Castro', 'Benjamín Oyarzún',
  'Natalia González', 'Arturo Leiva', 'Ema Soto', 'Ricardo Gálvez',
  'Isidora Arias', 'Guillermo Castro', 'Mónica Huerta', 'Tomás Fuentes',
  'Rocío Millán', 'Rafael Pavez', 'Elena Carrasco', 'Raúl Quinteros',
  'Catalina Torres', 'Agustín Silva', 'Lucía Reyes', 'Cristóbal Urzúa',
  'Javiera Cea', 'Pablo Sanhueza', 'Carmen Araya', 'Diego Neira',
  'Beatriz Solís', 'Gonzalo Jara', 'Amparo Mora', 'Bruno San Martín',
  'Trinidad Robles', 'Óscar Vera', 'María José Peña', 'Gabriel López',
  'Fernanda Oliva', 'Sebastián Saavedra', 'Sara Cáceres', 'Luis Martínez',
  'Tamara Cid', 'José Miguel Céspedes', 'Liliana Ramírez', 'Pedro Contreras',
  'Daniela Valdés', 'Camilo Zapata', 'Margarita Vidal', 'Felipe Bustos',
  'Antonia Ávila', 'Nicolás Gatica', 'Alicia Vega', 'Ignacio Miranda',
  'Pilar Morales', 'Jaime Hernández', 'Vanessa Palma', 'Patricio Ruiz',
  'Claudia Pino', 'Mauricio Parra', 'Martina Chávez', 'Andrés Valenzuela',
  'Andrea Sandoval', 'Juan Carlos Yáñez', 'Olga Quintana', 'Renato Salas',
  'Francisca Godoy', 'Esteban Tapia', 'Marisol Lagos', 'Simón Espinoza',
  'Carolina Medina', 'Vicente Álvarez', 'Violeta Marín', 'Marcelo Jerez',
  'Josefina Vergara', 'Javier Rojas', 'Ana Luisa Jorquera', 'Sergio Méndez',
  'Belén Carvajal', 'Héctor Vidal', 'Renata Ruiz', 'Hugo Maldonado',
  'Paloma Bravo', 'Manuel Reyes', 'Soledad Moreno', 'Francisco Sepúlveda',
  'Noelia Riquelme', 'Leonardo Silva', 'Luz Toledo', 'Emilio González',
  'Macarena Silva', 'Fernando Flores', 'Gloria Aguilar', 'Alexis Quiroz',
  'Valentina Cruz', 'Claudio Hidalgo', 'Viviana Díaz', 'Samuel Campos'
]

function nombreDe(id) {
  if (!Number.isInteger(id) || id < 0 || id >= nombres.length) throw new RangeError('Vecino fuera del barrio')
  return nombres[id]
}

// Las gamas se ordenan desde la base hasta la sombra y el reflejo.
const pieles = [
  ['#f9c597','#df8f6a','#ffe1b4'], ['#efad79','#ca7759','#ffd69e'],
  ['#d68b60','#ad5544','#f4b778'], ['#b8714f','#8c4439','#e29b66'],
  ['#8d503c','#642f2c','#c07c53'], ['#ffceae','#ed9981','#ffe5bc']
]
const pelos = [
  ['#383039','#251f2b','#64505a'], ['#653f38','#422833','#9b5e48'],
  ['#253541','#1c222b','#445562'], ['#ae5134','#783338','#df8045'],
  ['#d89850','#9f5940','#ffce74'], ['#452d2e','#2b2229','#804734'],
  ['#a19793','#645964','#d8cbc0'], ['#e6ded4','#a58f90','#fff8ea']
]
const telas = [
  ['#1c776e','#184c4d','#73b79c'], ['#b04c41','#762f3c','#ed9367'],
  ['#d58c2f','#995032','#ffda77'], ['#426695','#293e62','#8cb4c4'],
  ['#4f7857','#2a4e40','#9db776'], ['#90516e','#5d3755','#e59291'],
  ['#de8661','#954651','#ffc38c'], ['#465166','#28293e','#8898a6']
]
const fondos = ['#efdba9','#c5dbca','#eac1a7','#c9d9df','#d9dfb5','#f3cf93','#e8c9ca','#b4d5cd']
const tinta = '#39272e', crema = '#fff1d6'
const trazo = (b,w) => b ? ` stroke="${b}" stroke-width="${w}"` : ''
const p = (d,c='none',b,w=2) => `<path d="${d}" fill="${c}"${trazo(b,w)}/>`
const l = (d,c=tinta,w=2) => p(d,'none',c,w)
const e = (x,y,rx,ry,c,b,w=2) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${trazo(b,w)}/>`
const g = (t,arte) => `<g transform="${t}">${arte}</g>`

function ropa(tipo,[t,s,h],contraste,ancho,piel,sombra) {
  const hombros = 'M13 260Q19 206 48 198L95 180H146L193 197Q222 206 231 260Z'
  const cuello = p('M99 148Q103 181 90 187Q114 222 153 186Q137 181 143 148Z',piel,tinta)
    +p('M100 157L141 158L141 173Q131 193 98 189L95 185Q102 178 100 157Z',sombra)
  const pliegues = l('M47 226L53 249M195 221L187 250',s,3)
  const flor = p('M0 0Q-16 -3 -10 -10Q-5 -12 0 0Q-1 -14 5 -13Q11 -9 0 0Q13 -8 13 0Q13 7 0 0Q11 8 4 12Q-1 13 0 0Q-6 15 -11 8Q-14 3 0 0Z',crema)+e(0,0,4,4,'#edac42')
  const base = p(hombros,t,tinta,2.5)+p('M150 181L193 198Q219 205 227 250H185Q189 228 174 214Z',s)
    +p('M33 215Q42 197 91 185L92 195Q52 201 33 215',h)+pliegues+cuello
  const prendas = [
    // Cárdigan con ramito bordado.
    p('M85 181L122 222L153 181L160 184L129 230V260H115V230L77 185Z',s)
    +l('M81 184L121 226L157 184M121 226V250',h)+e(121,236,3,3,crema)
    +l('M71 242Q68 233 75 219',crema)+p('M71 236Q60 234 61 225Q68 226 71 236M72 230Q85 222 87 226Q85 232 72 230',crema)
    +g('translate(76 217) scale(.67)',flor),
    // Chaqueta abierta.
    p('M87 184L120 202L151 183L135 251H101Z',crema)+l('M100 215H142M101 226H141M106 237H136',contraste,4)
    +p('M91 176L65 193L81 205L67 210L98 251H110ZM151 176L176 193L164 204L179 209L143 251H134Z',t,s,2.5)
    +l('M71 193L87 184M157 183L169 193',h,3)+e(88,214,3,3,crema),
    // Chal.
    p('M89 175Q76 181 69 199Q92 222 160 206L170 186L150 174Q141 196 89 175Z',contraste,tinta)
    +p('M81 179Q80 199 153 206L147 222Q98 227 68 202Q71 187 81 179Z',contraste,tinta)
    +p('M163 183Q187 190 163 212L169 250L143 255L137 213Q163 206 163 183Z',contraste,tinta)
    +l('M86 203Q111 215 135 213M98 190L122 194M147 222L151 243',crema,2.6),
    // Camisa con puntas.
    p('M96 177L120 204L143 177L159 184L149 217L120 204L91 217L81 185Z',crema,s)
    +l('M120 208V252',s)+e(126,220,2.5,2.5,crema)+e(126,235,2.5,2.5,crema)
    +p('M56 224H92L88 232H61Z',h,s,1.5),
    // Polerón.
    p('M74 197Q57 162 96 174L120 203L146 174Q189 165 174 202Q145 204 131 215H112Q94 201 74 197Z',t,s,2.5)
    +l('M74 183Q81 197 108 202M170 186Q161 200 140 203',h,3)
    +l('M100 210L97 238M141 211L146 235',crema,3)+e(100,210,3,3,crema)+e(141,211,3,3,crema),
    // Tejido con greca.
    p('M86 181Q111 215 153 180L161 184Q118 239 76 184Z',s)
    +l('M82 183Q117 225 156 183',h,4)
    +l('M42 210Q115 254 198 208',crema,3)
    +l('M50 224L57 234L70 230L79 241L93 236L105 246L120 239L135 246L146 236L160 241L169 229L182 234L189 223',h,5)
  ]
  return g(`translate(120 0) scale(${ancho} 1) translate(-120 0)`,base+prendas[tipo])
}

function ojos(modo,forma,mayor,cejas,iris) {
  const duda=modo==='duda', feliz=modo==='feliz'
  return [0,1].map(i=>{
    const ceja=duda ? (i?'M-12 -13Q-5 -13 11 -22':'M-13 -20Q1 -27 11 -23')
      : forma%2?'M-12 -16Q-3 -23 10 -17':'M-12 -18Q-6 -21 11 -18'
    const mirada = feliz ? l('M-10 2Q-1 -10 10 1',tinta,3.4)
      :e(0,0,10,7.4,crema)+e(1,0,7.7,8.1,tinta)+e(1,1,6.2,6.7,iris)+e(1,-1,5.4,5.5,tinta)
       +e(-1,-3,2.6,2.6,'#fffdf4')+l('M-11 -3Q0 -13 11 -3',tinta,2.8)
       +(forma===1?l('M-8 -4L-13 -8',tinta,2):'')
    return g(`translate(${i?137:88} 112) scale(${i?-1:1} ${forma===2?.79:1})`,
      l(ceja,cejas,forma===0?5:3.6)+mirada+(mayor?l('M-15 4L-20 6M-12 8L-16 12M-8 11Q-4 14 0 13','#87483f',1.45):''))
  }).join('')
}

function lentes(tipo,c) {
  if(!tipo)return ''
  const aro=tipo===1 ? 'M-17 -3C-17 -21 17 -21 17 -3C17 21 -17 21 -17 -3Z'
    :'M-18 -9Q0 -14 17 -10Q20 -9 17 5Q16 13 4 13H-3Q-17 13 -18 -9Z'
  const marco=l(aro,c,3.1)+l('M-10 -6L-13 -1',crema,2)
  return l('M59 109L70 110M104 111Q113 106 121 111M155 110L176 104',c,3)
    +g('translate(87 113)',marco)+g('translate(138 113)',marco)
}

function boca(modo,forma,barba,pelo,sombra) {
  const labio=modo==='feliz'?p('M97 145Q114 151 132 143Q129 160 116 160Q103 160 97 145Z','#6b3034',tinta,2)
    +p('M100 147Q114 151 129 145L126 150Q116 155 103 151Z',crema)+p('M108 157Q116 152 124 156Q117 161 108 157','#f0897f')
    :modo==='duda'?l('M104 151Q110 146 123 149',tinta,2.5)
    :[l('M103 147Q114 154 128 145',tinta,2.7),l('M103 147Q118 151 124 146',tinta,2.6),l('M99 145Q112 158 130 144',tinta,2.8)][forma]
  const vello=[
    '',p('M107 137Q98 137 91 148Q101 149 113 143Q126 149 138 146Q126 136 119 137Z',pelo),
    p('M67 118Q83 150 99 154Q97 166 115 165Q139 165 132 153Q156 148 173 116Q166 176 120 181Q71 178 67 118Z',pelo)
    +l('M98 163L104 169M107 172L111 175M149 153L147 159',sombra,2),
    l('M87 152L89 156M92 158L94 162M98 162L100 166M105 166L106 169M114 167V171M122 166V170M130 164L129 168M139 160L137 165M146 155L144 160M151 149L149 153',pelo,1.6)
  ]
  return vello[barba]+labio
}

function peinado(tipo,[c,s,h],acento,gorro) {
  let fondo = p('M60 125C22 20 131 1 175 53Q200 78 177 134Z',s,tinta,2.5)
  let frente = ''
  if([0,2,4].includes(tipo)) {
    fondo+=p(tipo===2
      ?'M58 75Q32 118 34 167Q126 196 201 166L179 75Z'
      :'M51 80Q48 124 32 149Q23 178 42 198Q58 211 89 195L138 174L168 214Q207 215 210 184Q215 170 202 149Q192 132 189 81Z',s,tinta,2)
    fondo+=l('M51 121Q49 143 43 159M187 112Q189 148 198 159',c,5)
  }
  if(tipo===1) fondo=p('M124 51C100 -1 194 1 179 37Q184 67 140 63Z',c,tinta,2.5)
    +l('M128 30Q142 10 165 21M172 29Q173 42 162 46',h,3)+fondo
  if(tipo===3||tipo===6) {
    const melena=tipo===3
    if(melena) fondo+=p('M53 68Q14 90 32 118Q5 161 52 164Q69 181 92 164H156Q195 188 214 152Q234 125 211 110Q228 76 180 65Z',s,tinta,2.5)
    frente=p('M64 117Q62 79 80 76Q92 87 110 74Q141 90 150 67Q175 82 172 114Q198 80 180 51L143 31L76 40Q44 62 64 117Z',c)
    const rizos=melena
      ?[[50,83,26],[65,56,28],[91,40,26],[118,37,22],[146,45,25],[177,61,26],[191,85,22]]
      :[[64,69,16],[75,53,18],[96,39,20],[116,39,18],[135,40,21],[158,51,21],[175,68,15]]
    for (const [x,y,r] of rizos) frente+=e(x,y,r,r,c,tinta,2)
    for (const [x,y,r] of rizos) frente+=e(x,y,r-.7,r-.7,c)
    for (const [x,y] of rizos) frente+=g(`translate(${x} ${y})`,l('M-9 -3Q-7 -13 4 -11',h,3))
    frente+=l('M78 66Q88 83 103 67M120 61Q134 75 146 60',s,2.4)
  } else if(tipo===7) {
    fondo=''
    frente=p('M65 115Q44 110 48 80Q47 58 75 57Q56 83 65 115M171 117Q176 77 160 60Q197 61 188 100Q177 99 171 117',c,tinta)
      +l('M54 81L62 68M180 82L174 69',h,3)
  } else if(tipo===2) {
    frente=p('M52 145Q33 73 60 45C97 5 200 21 191 99L181 149L167 148L161 76L129 77L121 67L120 77L77 75L66 146Z',c,tinta,2.5)
      +l('M66 72Q67 54 87 46M75 65L83 56M143 46Q154 50 157 65M178 89V115',h,4)
  } else if(tipo===5) {
    frente=p('M63 110Q60 84 80 69C58 79 43 63 48 47Q61 53 72 41C103 6 165 21 169 48Q196 54 178 102L170 113Q172 78 151 62Q116 90 86 77L95 69Q61 76 63 110Z',c,tinta,2.5)
      +l('M68 58Q100 56 114 38M98 63Q129 60 142 40M164 59Q178 62 178 78',h,4)
      +l('M90 44Q105 29 122 32',h,3)
  } else {
    frente=p('M62 116Q36 102 49 66C52 35 104 12 131 35C163 17 207 67 178 104L171 111Q167 79 134 58Q110 87 78 83Q60 95 62 116Z',c,tinta,2.5)
      +l('M58 83Q63 44 110 41M71 72Q78 54 100 51M144 43Q167 44 177 76',h,4)
      +l('M117 50Q105 69 85 72M140 48Q156 54 158 63',s,2)
    if(tipo===0) frente+=p('M71 85Q61 133 82 159Q95 190 69 209Q79 191 62 171Q34 138 49 97',c,tinta,2)
      +l('M56 121Q55 144 66 161',h,3)
    if(tipo===4) frente+=l('M47 78Q84 -9 175 56',gorro,8)
    if(tipo===8) frente+=p('M49 77C35 3 190 -5 193 81Q123 42 49 77Z',gorro,tinta,2.5)
      +l('M79 43Q89 28 102 22M119 23L118 43M146 28L156 45',acento,3)
      +p('M48 61Q120 23 195 60L194 84Q121 48 47 84Z',gorro,tinta,2)
      +l('M56 70Q117 41 186 70',acento,4)
  }
  return [fondo,frente]
}

// Cada combinación conserva el mismo dibujo entre visitas, aunque cambie el gesto.
function rasgos(id) {
  const nombre=nombreDe(id)
  let semilla=(id+1)*374761393
  function elegir(n) {
    semilla=Math.imul(semilla^(semilla>>>15), 2246822507)
    return (semilla>>>0)%n
  }
  const mayor=[2,9,18,26,35,38,43,46,50,57,62,69,70,73,79,82,86,93].includes(id)
  const peinados=id%2 ? [5,6,8,5,6,7,1,8,5,6,0,7] : [1,0,2,3,4,8,0,1,3,2,5,4]
  const tipo=peinados[(Math.floor(id/2)+5*Math.floor(id/24))%12]
  const [piel,sombra,luz]=pieles[elegir(pieles.length)]
  const pelo=pelos[mayor ? 6+elegir(2) : [0,1,2,3,4,0,5,2,1][elegir(9)]]
  const fondo=fondos[elegir(fondos.length)]
  const tela=elegir(telas.length), otra=telas[(tela+2+elegir(4))%telas.length]
  const prenda=elegir(6), hombros=(91+elegir(22))/100
  const forma=elegir(3), iris=['#8e613c','#54817c','#73654e','#6b7994'][elegir(4)]
  const barba=id%2 ? elegir(4) : 0
  const gafas=elegir(10)<(mayor?7:3) ? 1+elegir(2) : 0
  return {id,nombre,mayor,tipo,piel,sombra,luz,pelo,fondo,tela:telas[tela],otra,prenda,hombros,forma,iris,barba,gafas,elegir}
}

// El mismo vecino usa la misma ropa, tonos y accesorios en 3D y en el cuaderno.
export function vecino(id) {
  const {nombre,mayor,tipo,piel,pelo,tela,otra,prenda,hombros,iris,barba,gafas}=rasgos(id)
  return {id,nombre,mayor,tipo,piel,pelo:pelo[0],tela:tela[0],acento:otra[0],prenda,hombros,iris,barba,gafas}
}

export function retrato(id,emocion='neutral') {
  const {nombre,mayor,tipo,piel,sombra,luz,pelo,fondo,tela,otra,prenda,hombros,forma,iris,barba,gafas,elegir}=rasgos(id)
  const [detras,delante]=peinado(tipo,pelo,otra[2],otra[0])
  const ropaActual=ropa(prenda,tela,otra[0],hombros,piel,sombra)
  const contorno=[
    'M62 105Q60 36 116 35Q178 31 176 106Q178 144 152 165Q121 190 87 167Q62 152 62 105Z',
    'M62 105Q55 32 122 35Q180 37 175 105Q174 147 138 171Q117 187 94 172Q65 149 62 105Z',
    'M62 105Q61 33 121 34Q181 37 175 112L165 149Q161 170 133 176Q119 179 100 175Q76 170 68 148Z'
  ][elegir(3)]
  const oreja=e(60,117,13,16,piel,tinta,2)+l('M53 114Q55 108 62 119L57 121',sombra,3)
  const cara=oreja+g('translate(238 0) scale(-1 1)',oreja)
    +p(contorno,piel,tinta,2.4)
    +(tipo===7
      ? p('M138 45Q169 68 158 121Q153 149 134 166Q177 144 171 101Q171 59 138 45Z',sombra)
        +l('M81 69Q95 49 115 50',luz,5)+e(79,77,2.4,2.4,luz)
      : p('M74 91Q115 92 134 67Q155 82 159 104Q165 138 134 166Q177 144 171 101L165 56L128 49L77 66Z',sombra))
    +e(82,132,12,6,sombra)+e(144,132,13,6,sombra)
    +l('M69 106Q68 94 77 91',luz,3.5)
    +(elegir(3)===1 ? p('M76 127h1M82 131h1M89 126h1M95 130h1M131 129h1M137 126h1M143 131h1M149 126h1','none','#854236',2.4) : '')
    +p('M111 113Q116 130 118 131L111 135Q98 133 106 127Z',sombra)
    +l('M109 124Q99 132 112 134','#7f3e36',1.9)+e(106,128,2,1.7,luz)
    +ojos(emocion,forma,mayor,mayor?pelo[1]:pelo[0],iris)
    +boca(emocion,forma,barba,pelo[0],pelo[2])
    +lentes(gafas,elegir(2)?'#313143':'#813d32')
  const aros=(!(id%2)&&elegir(4)) ? e(56,132,4.7,4.7,'#f8c248',tinta,1.5)+e(181,132,4.7,4.7,'#f8c248',tinta,1.5)
    +(id%4 ? e(181,141,4.5,6,crema,tinta,1.5) : '') : ''
  const angulo=elegir(9)-4+(emocion==='duda'?5:0)
  const ancho=.91+elegir(17)/100
  const giro=`translate(120 151) rotate(${angulo}) scale(${ancho} 1) translate(-120 -151)`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${nombre}" stroke-linecap="round" stroke-linejoin="round"><rect width="240" height="240" fill="${fondo}"/>${g(elegir(2)?'translate(240 0) scale(-1 1)':'translate(0 0)',g(giro,detras)+ropaActual+g(giro,cara+aros+delante))}</svg>`
}
