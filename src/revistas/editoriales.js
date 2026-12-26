import {porClave} from '../vivero/catalogo.js'

// El orden son tres parejas de invitaciones, separadas por tres jornadas.
export const cabeceras=[
 {id:'corola',nombre:'Corola',linea:'Arte floral',firma:'Inés Vial',cargo:'Directora de arte',
  tinta:'#661d36',papel:'#ffe5e4',fuente:'Bodoni',inicio:43,pago:18500,tipo:'planta',familia:'O',preferidas:['O001','O002','O044','O003'],
  asunto:'Una sola flor para abrir el número',
  carta:'Una lectora nos recomendó tu florería. Queremos abrir el próximo número con el retrato de una sola flor. Acércate hasta que se vean los pliegues de los pétalos y deja aire arriba para el título.',
  gracias:'¡Tuvimos que parar la reunión para ver tu foto en grande! La dejamos a página completa. A veces una sola flor dice todo lo que queríamos contar.'},
 {id:'patio',nombre:'Casa Patio',linea:'Interiores y jardín',firma:'Simón Ríos',cargo:'Editor de espacios',
  tinta:'#173e38',papel:'#e7eed7',fuente:'Jost',inicio:128,pago:22000,tipo:'escena',
  asunto:'¿Nos abres la puerta de tu florería?',
  carta:'En las reseñas todos hablan de quedarse un rato más. Nos gustaría mostrar el salón tal como lo preparas antes de abrir. Busca una vista amplia desde la entrada o desde el mesón.',
  gracias:'¡Ya tenemos portada! Mirando tu foto terminamos imaginando dónde iría cada maceta en nuestra propia casa. Qué ganas de cruzar esa puerta.'},
 {id:'huerta',nombre:'La Huerta',linea:'Cultivo comestible',firma:'Paz Molina',cargo:'Editora de temporada',
  tinta:'#923814',papel:'#ffedaf',fuente:'Fraunces',inicio:87,pago:16500,tipo:'planta',familia:'F',preferidas:['F030','F001','F038','F061'],
  asunto:'Del bancal a nuestra portada',
  carta:'Una clienta llegó con tu nombre anotado en una boleta. Buscamos una foto de un cultivo vivo, antes de cosechar. Prueba a bajar el encuadre hasta dejar un poco de tierra a la vista.',
  gracias:'¡Esta foto se ganó el primer plano! Ya circula entre quienes escriben las recetas y quienes siembran en el balcón. Vamos a imprimirla con el nombre de tu tienda.'},
 {id:'follaje',nombre:'Follaje',linea:'Diseño de jardines',firma:'Teo Marín',cargo:'Editor visual',
  tinta:'#183d27',papel:'#d9f691',fuente:'Bebas',inicio:24,pago:26000,tipo:'conjunto',
  asunto:'Un jardín en una sola repisa',
  carta:'Nos contaron que eliges con cuidado qué plantas van juntas. Esta vez queremos verlas conversar. Reúne al menos dos en el encuadre y juega con las alturas. ¿Te animas?',
  gracias:'¡Esa combinación se queda! Pasamos la mañana discutiendo cuál mirar primero. Es justo lo que buscábamos para nuestro especial de jardines pequeños.'},
 {id:'savia',nombre:'Savia',linea:'Cuadernos botánicos',firma:'Laura Cea',cargo:'Editora botánica',
  tinta:'#19475b',papel:'#dcecf1',fuente:'Lora',inicio:16,pago:21000,tipo:'planta',familia:'X',preferidas:['X001','X002','X020','X096'],
  asunto:'Un retrato para el archivo botánico',
  carta:'Las reseñas nos trajeron hasta tu colección. Queremos documentar la forma de un ejemplar. Busca un fondo sencillo y usa luz lateral para que se distinga el borde de cada hoja.',
  gracias:'¡Qué buen retrato! Hicimos una prueba en papel y el ejemplar parece salir de la página. Guardamos la primera copia para tu florería.'},
 {id:'ramillete',nombre:'Ramillete',linea:'Flores y decoración',firma:'Violeta Soto',cargo:'Estilista floral',
  tinta:'#5b3967',papel:'#f2e4fa',fuente:'Caveat',inicio:62,pago:19500,tipo:'planta',familia:'O',preferidas:['O021','O003','O060','O002'],
  asunto:'Flores para una mesa de domingo',
  carta:'En el barrio nos hablaron de tus flores. Estamos armando un especial para recibir gente en casa. Muéstranos una de esas plantas que pondrías al centro de la mesa.',
  gracias:'¡Nos encantó! La foto quedó sobre la mesa de la redacción y todas las visitas preguntaron de dónde venía. Ahora ya lo pueden leer en portada.'}
]
export const revistas=new Map(cabeceras.map(r=>[r.id,r]))
export const efectos=['Natural','Ámbar','Herbario','Porcelana','Cine','Plata']
export const tema=o=>o.clave?porClave.get(o.clave).nombre:o.revista==='patio'?'Salón de la florería':'Dos o más plantas'
export const enfoque=o=>({planta:'Una planta',escena:'Escena',conjunto:'Grupo'})[revistas.get(o.revista).tipo]
export const activa=p=>p?.ofertas.find(o=>o.id===p.activa)
export function coincide(o,f){
 if(!o||!f?.vertical)return false
 if(o.clave)return f.clave===o.clave
 return o.revista==='patio'?f.tipo==='escena'&&f.salon===true:f.tipo==='conjunto'&&f.cantidad>=2
}
export const candidatas=(e,o)=>e.album?.filter(f=>f.original&&coincide(o,f)&&!e.prensa.publicadas.some(v=>v.original===f.original)).reverse()||[]
