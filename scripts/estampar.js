// Crea en CPU las ilustraciones de imprenta a partir de las mallas del catálogo.
// Rasterizado ortográfico con búfer de profundidad y luz de estudio. No usa fotos.
import {spawnSync} from 'node:child_process'
import {writeFileSync,readFileSync} from 'node:fs'
import {bancoCompleto as cien} from '../src/estudio/catalogo100.js'
import {Malla,azar,v} from '../src/estudio/malla.js'
let modelar
function tejer(e,t,variante,lod){const b={m:new Malla(lod),parte:new Malla(lod),e,t,variante,r:k=>azar(7481+e.i*199,k),estres:0,base:v(),ancla:v(),color:variante?e.otro:e.color};modelar(b);return b}
const file='src/estudio/estampas.json',atlas=JSON.parse(readFileSync(file))
const N=840,M=N*N,d=new Float32Array(M),rgb=Buffer.alloc(M*3)
const {max,min,sin,cos,sqrt,pow}=Math
function grabado(e,V){
 let t=[6,6.55,6,7,7,7,6.36,6.2,6.65,+e.clave.slice(1)>=38?4.55:6.3][e.familia]
 const n=+e.clave.slice(1)
 if(e.familia>=10)t=[7,n===67||n===73?5.95:n>=74?6.3:7,6.55,n>=45&&n<=48?4.55:6.34,6.5,6,7][e.familia-10]
 if(e.familia===15&&[81,87,91,93].includes(n))t=7
 let {m,parte}=tejer(e,t,V,0),arr=[m,parte]
 let el=[.63,.72,.45,.39,.33,.28,.46,.39,.58,.71][e.familia],a=.36
 if(e.familia>=10)el=[.33,n>=74?.43:.35,.27,n>=45&&n<=48?.65:.34,n<=60?.65:.39,.31,.55][e.familia-10]
 if(e.familia===15)el=n>=89&&n<=92?.43:.27
 if(e.clave==='O101')a=.28
 if(e.familia===1&&+e.clave.slice(1)<14)el=.98
 if(e.familia===2&&+e.clave.slice(1)>78)el=.26
 let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity
 for(let {pos:p} of arr)for(let i=0;i<p.length;i+=3){
  const [x,y,z]=[p[i],p[i+1],p[i+2]],u=x*cos(a)-z*sin(a),w=z*cos(a)+x*sin(a),v=w*sin(el)-y*cos(el)
  p[i]=u;p[i+1]=v;p[i+2]=w*cos(el)+y*sin(el)
  xmin=min(xmin,u);xmax=max(xmax,u);ymin=min(ymin,v);ymax=max(ymax,v)
 }
 const zoom=N*(e.familia===0?.94:.96)/max(xmax-xmin,ymax-ymin)
 d.fill(-1e7)
 const palette=[[252,224,160],[213,231,196],[249,211,145],[197,217,153],[255,216,164],[225,231,177],[254,212,167],[249,231,193],[213,235,207],[251,215,176],[227,233,188],[242,218,164],[245,220,196],[243,216,159],[227,232,185],[238,213,162],[246,224,169]][e.familia]
 for(let k=0;k<M;k++){
  let x=(k%N)/N-.44,y=(k/N|0)/N-.39,q=1.04-.43*(x*x+y*y)
  if(Math.floor(Math.atan2(x,y)*6.37)&1)q-=.027
  if(x*x+y*y>.212)q-=.046
  for(let j=0;j<3;j++)rgb[k*3+j]=min(255,palette[j]*q)
 }
 for(let {pos:p,col:c,ind:ii} of arr){
  for(let i=0;i<p.length;i+=3){
   p[i]=N*.5+zoom*(p[i]-(xmin+xmax)/2)
   p[i+1]=N*.5+zoom*(p[i+1]-(ymin+ymax)/2)
   p[i+2]*=zoom
  }
  for(let k=0;k<ii.length;k+=3){
   let i=ii[k]*3,j=ii[k+1]*3,l=ii[k+2]*3
   const x=p[i],y=p[i+1],z=p[i+2],ux=p[j]-x,uy=p[j+1]-y,uz=p[j+2]-z,vx=p[l]-x,vy=p[l+1]-y,vz=p[l+2]-z
   const det=ux*vy-uy*vx
   if(Math.abs(det)<1e-7)continue
   let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz
   let shade=.74+.65*max(-.62,(-.43*nx-.66*ny+.59*det)*Math.sign(det)/Math.hypot(nx,ny,det))
   const x1=max(0,Math.ceil(x+min(0,ux,vx))),x2=min(N-1,x+max(0,ux,vx)),y1=max(0,Math.ceil(y+min(0,uy,vy))),y2=min(N-1,y+max(0,uy,vy))
   for(let Y=y1;Y<=y2;Y++)for(let X=x1;X<=x2;X++){
    const u=((X-x)*vy-(Y-y)*vx)/det,v=((Y-y)*ux-(X-x)*uy)/det
    if(u<0||v<0||u+v>1)continue
    let Z=z+uz*u+vz*v,h=Y*N+X
    if(Z<d[h])continue
    d[h]=Z
    for(let m=0;m<3;m++){
     const val=(c[i+m]*(1-u-v)+c[j+m]*u+c[l+m]*v)*shade
     rgb[h*3+m]=min(255,8+251*pow(max(0,val),.46))
    }
   }
  }
 }
 for(let k=N+1;k<M-N;k++)if(d[k]>-1e6&&(d[k]-d[k-1]>13||d[k]-d[k-N]>13||d[k]-d[k+1]>27||d[k]-d[k+N]>27)){
  for(let i=0;i<3;i++)rgb[k*3+i]*=.57
 }
 const b=spawnSync('convert',['-size',N+'x'+N,'-depth','8','rgb:-','-resize',process.env.IMPRENTA_HD?'448x448':'368x368','-quality',process.env.IMPRENTA_HD?'86':'82','webp:-'],{input:rgb})
 if(b.status!==0)throw Error(b.stderr)
 return 'data:image/webp;base64,'+b.stdout.toString('base64')
}
for(const e of cien){
 if(process.argv[2]&&!process.argv.slice(2).includes(e.clave)&&!process.argv.slice(2).includes(String(e.familia)))continue
 modelar=(await import('../src/estudio/'+['flores','crasas','cactus','huerta','reservas','frutales','jardin','bulbos','interior','espirales','fruta','chile','passiflora','sucus','piedras','cactaceas','hoja'][e.familia]+(e.familia<5?'100.js':e.familia<10?'200.js':'300.js'))).modelar
 atlas[e.clave]=[grabado(e,0),grabado(e,1)]
 console.log(e.clave,atlas[e.clave][0].length)
}
writeFileSync(file,JSON.stringify(atlas))
