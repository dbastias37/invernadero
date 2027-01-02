import {Vector3} from 'three'

// Una pierna rápida puede cruzar una falda entre dos poses. Para cada meridiano
// elegir de antemano el lado exterior y sostener el paño sobre las dos piernas.
// El plano tangente evita que el frente se enganche por detrás de la rodilla.
export function apoyoFalda(n,m){
 const planos=new Float64Array(n*(m+1)*4)
 const X=new Vector3(),Z=new Vector3(),normal=new Vector3()
 const secciones=Array.from({length:4},()=>({x:0,z:0,r:0}))
 function actualizar(c,meta,mundo,capsulas){
  X.copy(c.base).transformDirection(mundo)
  X.y=0;X.normalize()
  Z.set(-X.z,0,X.x)
  for(let j=0;j<=m;j++){
   const y=meta[3*j*n+1]
   for(let l=0;l<capsulas.length;l++){
    const {a,b,radio}=capsulas[l],s=secciones[l]
    const dy=b.y-a.y
    const t=Math.abs(dy)<1e-5?.5:Math.min(1,Math.max(0,(y-a.y)/dy))
    s.x=a.x+t*(b.x-a.x);s.z=a.z+t*(b.z-a.z)
    const h=Math.abs(y-a.y-t*dy)
    s.r=h<radio?Math.sqrt(radio*radio-h*h)+.018:-Infinity
   }
   for(let i=0;i<n;i++){
    const k=4*(j*n+i),a=2*Math.PI*(i/n-.5)
    normal.copy(X).multiplyScalar(Math.sin(a)).addScaledVector(Z,Math.cos(a))
    normal.toArray(planos,k)
    let d=-Infinity
    for(const s of secciones)d=Math.max(d,s.x*normal.x+s.z*normal.z+s.r)
    planos[k+3]=d
   }
  }
 }
 return {planos,actualizar}
}
