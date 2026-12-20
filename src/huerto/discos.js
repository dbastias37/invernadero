import {T,box,cyl,ring,group,batch,pine,ivory,sign,writing} from '../art.js'

// El blíster va con la repisa. Al mover el mueble se conservan tanto
// el blanco de la mira como la altura a la que se retira el disco.
function pastilla(g,x,y,z){
 cyl(g,0x78412b,x,y,z,.024,.012,.024,28)
 ring(g,0xdbcaa6,x,y+.003,z,.024,.0018)
 ring(g,0x513124,x,y+.006,z,.009,.0015)
}
export function prepararTurba(repisa){
 const caja=group(repisa.node,0,repisa.shelves[2].y,.14)
 const mano=new T.Group()
 box(caja,pine,0,.052,0,.352,.098,.229,.008)
 box(caja,ivory,0,.102,0,.331,.009,.21)
 sign(caja,0,.056,.116,.32,.061,0,writing('Turba   /   42 mm'))
 const unidades=Array.from({length:12},(_,i)=>{
  const g=group(caja,(i%4-1.5)*.079,.114,(Math.floor(i/4)-1)*.063)
  pastilla(g,0,0,0);return batch(g)
 })
 for(let i=0;i<4;i++)pastilla(mano,0,i*.012,0)
 mano.position.set(.143,-.098,-.396);mano.rotation.set(.31,0,-.25);batch(mano)
 caja.visible=false
 return {mano,
  ver(n){caja.visible=n>0;unidades.forEach((g,i)=>g.visible=i<n)},
  apunta(h){
   if(!caja.visible||h.o!==repisa||!h.hit||h.hit.distance>2.85)return false
   for(let a=h.hit.object;a;a=a.parent)if(a===caja)return true
   return false
  }}
}

// La malla conserva su diámetro al rehidratarse. La altura corresponde
// al agua realmente aportada, incluso después de guardar a mitad de riego.
export function turbaVacia(x){
 const raiz=group(x.o.node,x.x,.009,x.z)
 const cuerpo=cyl(raiz,new T.MeshStandardMaterial({color:0x975738}),0,.5,0,.026,1,.025,28)
 const bandas=[]
 for(let i=0;i<5;i++)bandas.push(ring(raiz,0xd2bc98,0,0,0,.026,.0012))
 const hueco=cyl(raiz,0x513421,0,0,0,.006,.002)
 return {raiz,pintar(t){
  const alto=(x.y-.009)*t.ml/100
  cuerpo.scale.y=alto;cuerpo.position.y=alto*.5
  cuerpo.material.color.set(0x975738).lerp(new T.Color(0x49301e),t.agua/80)
  bandas.forEach((a,i)=>a.position.y=alto*(.08+i*.204))
  hueco.position.y=alto
 }}
}
