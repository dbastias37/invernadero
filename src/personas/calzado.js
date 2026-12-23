import {form,group,cord,ball,box,sin,cos,TAU,sp} from '../qx/forma.js'
import {tejer} from './telas.js'

const modelos=[
 ['Botín','#9a5335','#51342d','#e6ad74',.078],
 ['Bota de lluvia','#397360','#243e35','#e6a956',.196],
 ['Zapatilla','#cb684d','#764638','#fff1d1',.051],
 ['Zueco','#d6963b','#51392c','#b56a30',.04],
 ['Bota de trabajo','#b27c48','#343038','#784329',.126]
]
export const cana=p=>modelos[p.apariencia.zapatos||0][4]
export function zapato(g,d,b,p){
 const id=p.apariencia.zapatos||0
 const [nombre,cuero,suela,borde,h]=modelos[id]
 const lluvia=id===1,lona=id===2,zueco=id===3
 const pie=group(g,nombre)
 if(b)pie.scale.set(1.065,1,1.065)
 const curvar=(x,y,z)=>[x*(.98+.051*sin((z+.049)*19)),y+Math.max(0,z-.113)**2*2.64,z]
 const pieza=(t,filas)=>form(pie,t,filas,32,3,.79,curvar)
 pieza(suela,[[-.096,.001,.001,.044],[-.096,.071,.134,.044],[-.093,.08,.149,.044],[-.075,.083,.151,.045]])
 pieza(borde,[[-.077,.083,.151,.045],[-.072,.085,.153,.045],[-.059,.084,.152,.045],[-.056,.081,.148,.045]])
 const caña=lluvia?.092:.079
 const pala=pieza(cuero,[[-.058,.083,.15,.045],[-.029,.082,.148,.045],[-.012,.08,.13,.031],
  [.014,.075,.098,.003],[.035,.072,.084,-.004],[h*.82,caña,.087,-.005],[h,caña,.086,-.004]])
 if(lona)tejer(pala,'lona',(x,y,z)=>[z,y])
 pieza(zueco?suela:borde,[[h-.022,caña+.001,.087,-.004],[h-.014,caña+.004,.089,-.004],[h,caña+.003,.088,-.004],[h+.004,.048,.051]])
 const hilo=lona?'#fff6dc':lluvia?'#f6d68d':'#ecc995'
 if(!lluvia){
  for(let j=0;j<40;j++){
   const pts=[.08,.42,.76].map(t=>{
    const a=TAU*(j+t)/40
    return curvar(.085*sp(sin(a),.79),-.065,.045+.153*sp(cos(a),.79))
   })
   cord(pie,hilo,pts,.0017,5,1)
  }
 }
 if(zueco){
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
   const x=.021*i,z=.127+j*.024
   ball(pie,suela,x,-.002-j*.006-i*i*.0018,z,.006,.004,.007,10)
  }
  cord(pie,suela,[[-.075,.015,.039],[-.077,.023,-.04],[0,.048,-.092],[.077,.023,-.04],[.075,.015,.039]],.009)
  ball(pie,hilo,d*.078,.015,.039,.005,.012,.012)
 }else{
  cord(pie,borde,[[0,h-.045,-.09],[0,h+.019,-.103],[0,h+.021,-.084],[0,h-.009,-.073]],.008)
  if(lluvia){
   pieza(suela,[[-.057,.084,.151,.045],[-.043,.084,.15,.045],[-.029,.081,.145,.045]])
   box(pie,hilo,.092*d,h-.048,-.012,.007,.029,.049,.003)
   ball(pie,cuero,.096*d,h-.048,-.012,.004,.011,.011)
  }else{
   const guia=[[.133,.001],[.115,.012],[.097,.021],[.081,.035],[.076,.054],[.078,.078],[.078,.101]]
   const filas=lona?4:id===4?7:5
   for(let i=0;i<filas;i++)for(const s of [-1,1]){
    const [z,y]=guia[i]
    ball(pie,suela,s*.036,y,z,.009,.006,.008,10)
    if(i){
     const [a,b]=guia[i-1]
     cord(pie,hilo,[[s*.036,y+.002,z],[0,.5*(y+b)+.011,.5*(z+a)+.009+s*.003],[-s*.036,b+.002,a]],.0037,7,3)
    }
   }
   for(const s of [-1,1])cord(pie,borde,[[.076*s,.025,-.023],[.081*s,-.006,.042],[.084*s,-.038,.09]],.004)
   if(lona||id===4)ball(pie,lona?hilo:suela,0,-.037,.152,.076,.029,.049,22)
  }
 }
 if(!lona)for(let j=0;j<6;j++)box(pie,suela,0,-.09,-.048+j*.034,.143,.012,.018,.003)
}
