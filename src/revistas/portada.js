import {traducir} from '../idioma/texto.js'
import {fecha,meses} from '../agenda/fechas.js'
import {porClave} from '../vivero/catalogo.js'
import {revistas,tema} from './editoriales.js'
import {tipografia} from './tipos.js'

// Mismo arte para la prueba, el ejemplar de archivo y la descarga. Trabajar
// sobre el original 3:4 sin recortar la toma ni hornear texto en el álbum.
export function componer(o,imagen,ancho=1440){
 const lona=document.createElement('canvas')
 lona.width=ancho;lona.height=Math.round(ancho*4/3)
 const b=lona.getContext('2d',{alpha:false})
 b.scale(ancho/720,ancho/720)
 b.imageSmoothingQuality='high'
 const r=revistas.get(o.revista),f=porClave.get(o.clave),titulo=tema(o)
 const {mes,ano}=fecha(o.dia),mesAno=meses[mes].toUpperCase()+' '+ano
 const num='Nº '+String(o.numero).padStart(2,'0')
 const firma=o.tienda,crema='#fff7e8',blanco='#ffffff'
 function caja(x,y,w,h,c){b.fillStyle=c;b.fillRect(x,y,w,h)}
 function foto(x=0,y=0,w=720){b.drawImage(imagen,x,y,w,w*4/3)}
 function letra(t,x,y,tam,familia,c,w,alinear='left',espacio=0){
  b.save()
  b.translate(x,y);b.textBaseline='alphabetic';b.textAlign=alinear
  b.fillStyle=c;b.font=tipografia(familia,tam)
  if(t!==firma)t=traducir(t)
  b.letterSpacing=espacio+'px'
  const ajuste=Math.min(1,w/Math.max(1,b.measureText(t).width))
  b.scale(ajuste,ajuste);b.fillText(t,0,0)
  b.restore()
 }
 const dato=(t,x,y,n,c,w,a,e=1.8)=>letra(t,x,y,n,'Jost',c,w,a,e)
 function velo(inicio,fin,c){
  const g=b.createLinearGradient(0,inicio,0,fin)
  g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00')
  caja(0,0,720,960,g)
 }
 function marco(x,y,w,h,c,g=1){
  b.strokeStyle=c;b.lineWidth=g;b.strokeRect(x,y,w,h)
 }
 function flor(x,y,radio,c,n=8){
  b.save();b.translate(x,y);b.fillStyle=c
  for(let i=0;i<n;i++){
   b.rotate(Math.PI*2/n);b.beginPath()
   b.ellipse(0,radio*.51,radio*.19,radio*.47,0,0,Math.PI*2);b.fill()
  }
  b.restore()
 }
 function codigo(x,y,c,papel){
  caja(x,y,100,52,papel)
  let cursor=x+6
  const serie=String(470000+o.numero)
  for(let i=0;cursor<x+92;i++){
   const n=Number(serie[i%serie.length])
   const w=1+(n+i*7)%3
   caja(cursor,y+5,w,28,c);cursor+=w+1+(i+n)%2
  }
  dato('7  '+serie+'  03',x+50,y+46,10,c,91,'center',1)
 }
 if(r.id==='corola'){
  const rosa='#ffcecf'
  foto();velo(0,338,'#260e1bea');velo(960,577,'#200612f9')
  marco(20,20,680,920,'#fff2e696')
  dato('ARTE FLORAL',41,49,15,crema,250,'left',4)
  dato(mesAno+'    /    '+num,679,49,15,crema,335,'right')
  letra('Corola',354,224,201,'Bodoni',crema,660,'center',-9)
  flor(656,102,19,rosa)
  letra(f.formas?.[o.variante??0]||'La forma del color',44,755,40,'Lora',rosa,615)
  letra(titulo,40,833,78,'Bodoni',crema,638,'left',-2)
  caja(44,862,626,1,rosa)
  dato('FOTOGRAFÍA',45,911,15,rosa,159)
  letra(firma,675,911,34,'Lora',crema,440,'right')
 }
 if(r.id==='patio'){
  const verde='#153e35',papel='#f3efdd'
  caja(0,0,720,960,papel)
  dato('INTERIORES    /    JARDÍN',34,39,15,verde,350)
  dato(num+'    •    '+mesAno,686,39,15,verde,290,'right')
  letra('Casa Patio',28,159,150,'Jost',verde,663,'left',-8)
  // Una ventana vertical y una franja de pie de página. El retrato
  // conserva sus cuatro bordes, con el lomo reservado al índice.
  foto(134,188,552)
  b.save();b.translate(83,923);b.rotate(-Math.PI/2)
  letra('Puertas abiertas',0,0,62,'Lora',verde,548)
  b.restore()
  caja(35,190,64,3,verde);caja(35,202,64,3,verde)
  letra(String(o.numero),32,265,53,'Jost',verde,71)
  b.save();b.beginPath();b.rect(134,188,552,736);b.clip();velo(941,625,'#0b251fed');b.restore()
  dato('VISITA DE AUTOR',164,795,16,crema,458)
  letra(firma,160,860,64,'Jost',crema,486,'left',-2)
  letra('Una florería por dentro',164,895,25,'Lora',crema,465)
 }
 if(r.id==='huerta'){
  const amarillo='#ffdf50',rojo='#bd3021',verde='#123d29'
  foto();velo(960,583,'#102a15f7');velo(184,364,'#102a1588')
  caja(0,0,720,185,'#fff8d9')
  caja(0,0,720,41,verde)
  dato('CULTIVAR EN CASA',29,28,15,amarillo,312)
  dato(mesAno+'   /   '+num,689,28,15,crema,300,'right')
  letra('La Huerta',350,159,147,'Fraunces',verde,655,'center',-6)
  caja(29,165,314,48,rojo)
  dato('GUÍA DE TEMPORADA',186,197,18,blanco,294,'center')
  b.save();b.translate(609,292);b.rotate(.11)
  b.fillStyle=amarillo;b.beginPath();b.arc(0,0,78,0,Math.PI*2);b.fill()
  letra('5',0,3,75,'Fraunces',rojo,96,'center')
  dato('IDEAS PARA',0,27,14,verde,116,'center',1)
  dato('TU HUERTO',0,45,14,verde,123,'center',1);b.restore()
  letra('Del bancal',29,753,72,'Fraunces',amarillo,629,'left',-2)
  letra('a la mesa',29,825,80,'Fraunces',crema,520,'left',-2)
  codigo(584,788,verde,blanco)
  dato(titulo.toUpperCase(),32,875,25,crema,648)
  caja(0,899,720,61,rojo)
  dato('EN PORTADA',31,938,17,'#ffeb9f',177)
  letra(firma,685,941,34,'Fraunces',blanco,459,'right')
 }
 if(r.id==='follaje'){
  const lima='#d5ff52',gris='#192c22'
  foto();velo(0,480,'#091b15f6');velo(960,599,'#081a13f6')
  dato('DISEÑO DE JARDINES',29,46,16,lima,368,'left',3)
  dato(mesAno+'     /     '+num,692,46,16,lima,290,'right')
  caja(31,60,659,2,lima)
  letra('FOLLAJE',353,258,259,'Bebas',lima,679,'center',-3)
  b.save();b.translate(21,622);b.rotate(-Math.PI/2)
  caja(0,0,298,33,lima);dato('JARDINES EN MINIATURA',149,23,15,gris,278,'center')
  b.restore()
  letra('JUNTAS',28,802,127,'Bebas',blanco,309)
  letra('CRECEN MEJOR',29,879,96,'Bebas',lima,488)
  const cant=String(o.cantidad||2).padStart(2,'0')
  letra(cant,682,826,124,'Bebas',lima,144,'right')
  dato('PLANTAS',680,854,16,blanco,126,'right',3)
  caja(32,894,652,2,lima)
  dato('EN EL JARDÍN DE',33,931,16,blanco,188)
  dato(firma.toUpperCase(),686,931,20,lima,437,'right')
 }
 if(r.id==='savia'){
  const tinta='#143e46',azul='#1f5461',hueso='#ebeae1'
  caja(0,0,720,960,hueso)
  caja(31,26,658,3,tinta)
  dato('CUADERNOS BOTÁNICOS',34,58,15,tinta,408,'left',3)
  dato(mesAno,685,58,15,tinta,224,'right')
  letra('Savia',28,198,158,'Lora',tinta,508,'left',-6)
  flor(604,132,52,azul,13)
  dato('VOL.  '+o.numero,604,213,15,tinta,152,'center')
  // Lámina de herbario, con marcas de registro y un índice de especie.
  foto(148,229,426)
  for(const x of [137,585])for(const y of [218,808]){
   caja(x-6,y,13,1,azul);caja(x,y-6,1,13,azul)
  }
  b.save();b.translate(71,797);b.rotate(-Math.PI/2)
  dato('ARCHIVO VIVO    /    '+o.clave,0,0,17,azul,543,'left',4)
  b.restore()
  b.save();b.translate(646,227);b.rotate(Math.PI/2)
  letra(f.latin||titulo,0,0,26,'Lora',tinta,564)
  b.restore()
  letra(titulo,360,869,44,'Lora',tinta,651,'center')
  caja(31,892,658,1,tinta)
  dato('COLECCIÓN',33,929,16,tinta,160)
  dato(firma.toUpperCase(),686,929,19,azul,477,'right')
 }
 if(r.id==='ramillete'){
  const rosa='#ffdae8'
  foto();velo(0,349,'#221528de');velo(960,561,'#2e1434fc')
  marco(23,22,674,916,'#fff4edc9',1.3)
  dato('FLORES    •    CASA    •    OFICIO',360,64,15,crema,594,'center',3)
  b.save();b.translate(355,208);b.rotate(-.052)
  letra('Ramillete',0,0,176,'Caveat',crema,643,'center',-4)
  b.strokeStyle=rosa;b.lineWidth=3;b.beginPath();b.moveTo(-204,28)
  b.quadraticCurveTo(-31,4,221,24);b.stroke()
  b.restore()
  flor(637,222,24,rosa,6)
  dato('MESA DE DOMINGO',47,729,16,rosa,529,'left',3)
  letra(titulo,40,819,92,'Caveat',crema,589,'left',-2)
  letra(firma,46,878,31,'Lora',rosa,482)
  letra(String(o.numero),672,879,72,'Bodoni',crema,124,'right')
  caja(47,895,626,1,rosa)
  dato('FOTOGRAFÍA DE PORTADA',46,922,13,crema,358)
  dato(mesAno,672,922,13,crema,233,'right')
 }
 return lona
}
