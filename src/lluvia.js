import {T,glass,group,ring,ball} from './art.js'
import {testero,touches,footprint} from './physics.js'
import {house} from './level.js'
import {clima,azarClima} from './meteorologia.js'

// Tanto el testero móvil como los faldones usan coordenadas de mundo. Una
// ampliación no estira las gotas ni deja una ventana de lluvia en mitad del local.
export function precipitacion(scene,objects,clock){
 const semilla=String(Math.random())
 const raiz=group(scene),fuga=group(raiz)
 fuga.name='Gotera temporal'
 const reflejo=new T.MeshPhongMaterial({color:0xb2e2f2,specular:0xffffff,shininess:95,transparent:true,depthWrite:false})
 const halo=ring(fuga,reflejo,0,.006,0,.16,.006)
 const gota=ball(fuga,reflejo,0,0,0,.006,.014,.006)
 const agua=new T.MeshPhongMaterial({color:0x83c7d6,specular:0xc7f1f7,shininess:68,transparent:true,depthWrite:false})
 const charco=ball(fuga,agua,0,.002,0,.24,.003,.18,22)
 const n=1050,p=new Float32Array(6*n),datos=[]
 for(let j=0;j<n;j++){
  const a=Math.random(),b=Math.random()
  datos.push([a,b,Math.random(),.75+Math.random()*.5])
 }
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',attr)
 const trazos=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc8edfc,transparent:true,depthWrite:false}))
 trazos.frustumCulled=false;trazos.name='Precipitación exterior';raiz.add(trazos)
 let t=0,ultimo='',fondo=0,alto=0,ancho=0,tiempo=0,ciclo=0
 const libre=(x,z)=>![...objects.values()].some(o=>!o.parent&&o.node.visible&&touches(footprint(o),x,z,.3))
 function situar(s){
  fondo=testero
  for(let i=0;i<26;i++){
   const x=house.x+.72+azarClima(s,i,'x')*(fondo-house.x-1.44)
   const z=.7+azarClima(s,i,'z')*(house.fondoZ-1.4)
   if(!libre(x,z))continue
   fuga.position.set(x,0,z)
   alto=house.cumbreraY-.1-Math.abs(z-house.cumbreraZ)*(house.cumbreraY-house.alero)/house.cumbreraZ
   return
  }
  alto=0
 }
 function paso(e,dt,portada=false){
  raiz.visible=!portada
  if(portada){glass.uniforms.lluvia.value=0;return null}
  const id=e?.id||semilla,dia=e?.dia||1,h=clock.hour
  const c=clima(id,dia,h,clock.ensayoClima)
  clock.clima=c
  t+=dt;glass.uniforms.tiempo.value=t;glass.uniforms.lluvia.value=c.agua
  trazos.visible=c.agua>.001
  if(trazos.visible){
   const cant=Math.ceil(n*c.agua),v=c.tormenta?1.25:.85
   trazos.material.opacity=.17+.24*c.agua
   geo.setDrawRange(0,cant*2)
   for(let i=0;i<cant;i++){
    const [a,b,f,r]=datos[i]
    const y=8*(1-((f+t*r*v)%1)),x=-9+a*(testero+17),z=-6+b*21
    // No dibujar líneas bajo el techo ni dentro del salón.
    const dentro=x>-.13&&x<testero+.14&&z>-.18&&z<9.78
    const base=dentro?5.05:0
    const j=i*6
    p[j]=x;p[j+1]=base+y;p[j+2]=z
    p[j+3]=x+.024*c.agua;p[j+4]=base+y+r*(.055+.14*c.agua);p[j+5]=z+.02
   }
   attr.needsUpdate=true
  }
  if(c.gotea){
   if(!ultimo||fondo!==testero||Math.floor(t)!==Math.floor(t-dt)&&!libre(fuga.position.x,fuga.position.z)){
    ultimo=id+'/'+dia+'/'+Math.floor(h)
    situar(ultimo);tiempo=0;ciclo=0
   }
   tiempo+=dt*(c.tormenta?1.28:.95)
   if(tiempo>=1){tiempo%=1;ciclo++}
  }else ultimo=''
  ancho=T.MathUtils.clamp(ancho+dt*(c.gotea?.38:-.44),0,1)
  fuga.visible=alto>0&&ancho>0
  if(fuga.visible){
   const u=tiempo
   const espera=.14+.13*Math.sin(ciclo*5.13)
   const caida=Math.max(0,u-espera)/(1-espera)
   gota.visible=halo.visible=c.gotea
   gota.position.y=alto*(1-caida*caida)
   gota.scale.y=.008+.014*caida
   halo.scale.setScalar(.06+u)
   reflejo.opacity=(.88-u*.52)*ancho
   agua.opacity=.44*ancho;charco.scale.set(.24*ancho,.003,.18*ancho)
  }
  return c
 }
 return {paso,fuga,trazos}
}
