import * as T from 'three'

// Pelos guía en el contorno. Se crean una sola vez y comparten la paleta
// de matrices de la piel. La capa de detalle se retira a media distancia.
export function pelaje(m){
 const g=m.geometry,{position,normal,color,skinIndex,skinWeight}=g.attributes
 const pos=[],tono=[],nor=[],huesos=[],pesos=[]
 const v=new T.Vector3(),n=new T.Vector3(),b=new T.Vector3(),dir=new T.Vector3()
 let semilla=7349
 const azar=()=>((semilla=Math.imul(semilla,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<position.count;i++){
  v.fromBufferAttribute(position,i)
  const {x,y,z}=v,oreja=y>32.1&&Math.abs(x)>3.1&&z>16,cara=y>22&&z>14
  if(y<4||z< -20||z>27.36||!cara&&azar()>.34)continue
  if(z>23&&Math.hypot(Math.abs(x)-3.16,y-28.72)<2.12)continue
  n.fromBufferAttribute(normal,i)
  const mechon=oreja&&z>19.2&&y<37.76&&n.z>.17
  if(mechon)dir.set(-.46*Math.sign(x),.91,.27)
  else if(oreja)dir.set(.28*Math.sign(x),1,-.42)
  else if(cara){
   const mejilla=y<28.2&&Math.abs(x)>2.64
   dir.set(x*.17,mejilla?-.27:(y-28.52)*.34,-.81)
  }
  else dir.set(.1*n.x,-.73,-1)
  dir.addScaledVector(n,-dir.dot(n)).normalize()
  b.crossVectors(n,dir).normalize()
  const veces=mechon?5:cara?3:1
  for(let k=0;k<veces;k++){
   const u=(azar()-.5)*.39,a=azar()*.25,ancho=.011+azar()*.022
   const largo=(.53+.56*azar())*(mechon?.64:oreja?.224:cara?(z>24.5?.225:y<28.2?.48:.325):.55)
   const levanta=largo*(mechon?.67:.18+.23*azar())
   const brillo=(mechon?1.47:1)*(.66+azar()*.97)
   const sesgo=(azar()-.5)*.34
   for(let j=0;j<3;j++){
    const l=j===2?largo:0,h=j===2?levanta:-.032
    const w=u+(j===2?sesgo*largo:(j?ancho:-ancho))
    pos.push(x+n.x*h+b.x*w+dir.x*(l-a),y+n.y*h+b.y*w+dir.y*(l-a),z+n.z*h+b.z*w+dir.z*(l-a))
    nor.push(n.x,n.y,n.z)
    const f=brillo*(j===2?1.35:.85)
    tono.push(color.getX(i)*f,color.getY(i)*f,color.getZ(i)*f)
    for(let m=0;m<4;m++){
     huesos.push(skinIndex.array[i*4+m]);pesos.push(skinWeight.array[i*4+m])
    }
   }
  }
 }
 const pelo=new T.BufferGeometry()
 for(const [k,data,d] of [['position',pos,3],['normal',nor,3],['color',tono,3],['skinWeight',pesos,4]])
  pelo.setAttribute(k,new T.Float32BufferAttribute(data,d))
 pelo.setAttribute('skinIndex',new T.Uint8BufferAttribute(huesos,4))
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))
 }
 const o=new T.SkinnedMesh(pelo,material)
 o.name='Subpelo y puntas'
 o.boundingSphere=m.boundingSphere
 o.bind(m.skeleton,m.bindMatrix)
 o.receiveShadow=true
 return o
}
