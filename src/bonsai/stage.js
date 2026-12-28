import * as T from 'three'
import {makeTree, rng, sizeFactor} from './tree.js'
import {makePot,pots} from './pots.js'
import {paintScenery} from './scenery.js'
const V=(...a)=>new T.Vector3(...a)
export function destroy(group){
 if(!group)return
 group.removeFromParent()
 const materials=new Set()
 group.traverse(m=>{m.geometry?.dispose(); if(m.material)materials.add(m.material)})
 materials.forEach(m=>{if(m.map&&!m.map.userData.keep)m.map.dispose();m.dispose()})
}
function shade(w,d,opacity,x,y,z){
 let tex=document.createElement('canvas');tex.width=tex.height=256;let a=tex.getContext('2d',{willReadFrequently:true}),g=a.createRadialGradient(128,128,8,128,128,128)
 g.addColorStop(0,'#251806');g.addColorStop(.53,'#2b2017ba');g.addColorStop(.78,'#24161540');g.addColorStop(1,'#291d0e00')
 a.fillStyle=g;a.fillRect(0,0,256,256)
 let s=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false,opacity}));s.rotation.x=-Math.PI/2;s.position.set(x,y,z);return s
}
function stand(){
 const g=new T.Group(),r=rng(6571),c=document.createElement('canvas');c.width=1024;c.height=512
 let ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#603928';ctx.fillRect(0,0,1024,512)
 for(let i=0;i<6100;i++){
 let x=r()*1024,y=r()*512,len=r()*265+25
 ctx.lineWidth=.2+r()*2.2;ctx.strokeStyle=r()<.5?'rgba(32,15,5,'+r()*.24+')':'rgba(249,189,119,'+r()*.27+')'
 ctx.beginPath();for(let j=0;j<12;j++){let u=x+len*j/12;ctx.lineTo(u,y+Math.sin(u/86)*4+Math.sin((y+u)/31)*2+r()*1)}ctx.stroke()
 }
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 let mat=new T.MeshStandardMaterial({map:tex,roughness:.54,color:0xc7aba1});
 let ring=new T.Mesh(new T.LatheGeometry([[1.7,-.183],[1.78,-.18],[1.85,-.144],[1.85,-.119],[1.81,-.108],[1.81,-.098],[1.95,-.087],[1.99,-.073],[2.005,-.044],[2,-.018],[1.97,-.004],[1.92,0]].map(([x,y])=>new T.Vector2(x,y)),128),mat)
 g.add(ring)
 let plate=new T.Mesh(new T.CircleGeometry(1.927,128),mat);plate.rotation.x=-Math.PI/2;plate.receiveShadow=true;g.add(plate)
 for(let [rad,h,size,col] of [[1.993,-.066,.005,0xb99665],[1.85,-.142,.009,0x271a10],[1.902,.0001,.009,0xa7814e],[1.86,.0003,.004,0xc19e6b]]){
 let m=new T.Mesh(new T.TorusGeometry(rad,size,6,128),new T.MeshStandardMaterial({color:col,roughness:.46,metalness:.32}));m.rotation.x=Math.PI/2;m.position.y=h;g.add(m)
 }
 g.add(shade(4.07,3.18,.81,0,.004,0),shade(5.83,5.5,.6,.032,-.194,0),shade(8.8,5.89,.19,.65,-.195,0))
 return g
}
export class Studio{
 constructor(canvas,bg){
 this.canvas=canvas;this.bg=bg
 this.renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;this.renderer.shadowMap.autoUpdate=false
 this.scene=new T.Scene()
 this.scene.add(stand(),new T.HemisphereLight(0xfff9ea,0xffe5cd,1.54))
 const key=new T.DirectionalLight(0xfff8e5,2.48);key.position.set(-3.7,7,4.2);key.castShadow=true;
 Object.assign(key.shadow.camera,{near:.1,far:18,left:-4,right:4,top:5,bottom:-3})
 key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.008;key.shadow.bias=-.00034;
 const rim=new T.DirectionalLight(0xffe4bd,1.76);rim.position.set(2,4,-4)
 this.scene.add(key,rim);this.cam=new T.OrthographicCamera(-1,1,1,-1,.06,60)
 this.home();this.resize()
 }
 home(){this.theta=.107;this.pitch=.198;this.zoom=1;this.dx=0;this.dy=0;this.invalidate()}
 resize(){
 const {clientWidth:w,clientHeight:h}=this.canvas
 if(!w||!h)return
 this.w=w;this.h=h
 this.renderer.setPixelRatio(Math.min(2,Math.max(1,Math.min(2200/w,devicePixelRatio*1.1))));this.renderer.setSize(w,h,false)
 const W=Math.round(w*Math.min(1.55,devicePixelRatio)),H=Math.round(h*Math.min(1.55,devicePixelRatio))
 if(this.bg.width!==W||this.bg.height!==H){this.bg.width=W;this.bg.height=H;paintScenery(this.bg)}
 this.invalidate()
 }
 invalidate(shadow=false){
 if(this.renderer&&shadow)this.renderer.shadowMap.needsUpdate=true
 if(!this.dirty){this.dirty=requestAnimationFrame(()=>{this.dirty=0;this.render()})}
 }
 render(){
 const {cam,w,h,theta:A,pitch:B,scene,renderer}=this
 let H=Math.max(this.height||6.86,(this.width||6.43)*h/w)/this.zoom,W=H*w/h
 if(this.exhibit){H*=.924;W*=.924}
 const tall=w/h<.92, shift=this.exhibit?-.002:tall?.016:-.028
 cam.left=-W*.5;cam.right=W*.5;cam.top=H*(.5+shift);cam.bottom=H*(-.5+shift);cam.updateProjectionMatrix()
 let goal=V(-this.dx*Math.cos(A),this.center+this.dy,this.dx*Math.sin(A))
 cam.position.copy(goal).add(V(Math.sin(A)*Math.cos(B),Math.sin(B),Math.cos(A)*Math.cos(B)).multiplyScalar(18));cam.lookAt(goal);cam.updateMatrixWorld();this.unit=H/h
 renderer.render(scene,cam)
 this.onDraw?.()
 }
 project(p){const a=p.clone().add(V(0,this.tree.position.y,0)).project(this.cam);return [(a.x+1)*.5*this.w,(1-a.y)*.5*this.h]}
 setTop(on){
 if(!this.tree)return
 this.tree.traverse(m=>{
 if(!m.isMesh)return
 if(m.userData.trunkEnd)m.geometry.setDrawRange(0,on?m.userData.trunkEnd:Infinity)
 else m.visible=!on
 })
 this.invalidate(true)
 }
 focus(i){
 const target=this.nodes[i]?.cv.getPoint(.46);if(!target)return
 let A=this.theta,B=this.pitch;this.dx=-target.x*Math.cos(A)+target.z*Math.sin(A);
 this.dy=target.y+this.tree.position.y-this.center-(target.x*Math.sin(A)+target.z*Math.cos(A))*Math.tan(B)
 this.zoom=2.15;this.invalidate()
 }
 bend(S,ghost,idx){
 if(this.editing!==idx){
 destroy(this.tree)
 const other=makeTree(S,ghost,-1,idx);this.nodes=other.nodes;this.tree=other.root
 this.tree.position.y=pots[S.pot].h;this.scene.add(this.tree)
 this.editing=idx;this.limb=null
 }
 destroy(this.limb)
 const part=makeTree(S,ghost,idx)
 this.limb=part.root;this.tree.add(this.limb);this.nodes[idx]=part.nodes[idx]
 this.highlight(idx,-1,0,true);this.invalidate(true)
 }
 set(S,ghost,only='all'){
 if(!this.tree||only!=='pot'){
 destroy(this.tree)
 this.editing=-1;this.limb=null;const {root,nodes}=makeTree(S,ghost)
 this.tree=root;this.nodes=nodes;this.scene.add(root)
 }
 if(!this.pot||only!=='tree'){
 destroy(this.pot)
 this.pot=makePot(S.pot,{moss:S.moss,stone:S.stone,stoneX:S.x,stoneZ:S.z,wet:S.water/100,mix:S.mix});this.scene.add(this.pot)
 }
 this.tree.position.y=pots[S.pot].h+(S.lift?.67:0)
 if(this.overhead)this.setTop(true)
 let extra=pots[S.pot].h-.50+(S.lift?.67:0)-(1-sizeFactor(S))*2.38
 this.center=1.90+extra*.5
 this.height=6.86+extra*1.31+(S.style===1?.25:0)
 this.width=Math.max(4.8,6.43*sizeFactor(S))+(S.style===2?.45:0)+(S.cut.some(q=>q.sac&&q.len>1.24)?.86:0)
 this.highlight();this.invalidate(true)
 }
 highlight(index,fork=-1,where=0,subtle=false){
 destroy(this.line);this.line=null
 this.invalidate();const cv=fork<0?this.nodes[index]?.cv:this.nodes[index]?.forks?.[fork]?.cv;if(!cv)return
 let line=new T.Group(),main=new T.Mesh(new T.TubeGeometry(cv,52,.012,7,false),new T.MeshBasicMaterial({color:0xffe496,transparent:true,depthTest:false,opacity:subtle?.15:.95}))
 main.renderOrder=5;line.add(main)
 if(where){
 let m=new T.Mesh(new T.TorusGeometry(Math.max(.068,this.nodes[index].rad(where)+.022),.012,7,28),new T.MeshBasicMaterial({color:0xef663c,transparent:true,depthTest:false}));m.position.copy(cv.getPoint(where));m.quaternion.setFromUnitVectors(V(0,0,1),cv.getTangent(where));m.renderOrder=6;line.add(m)
 }
 line.position.y=this.tree.position.y;this.scene.add(line);this.line=line;this.invalidate()
 }
}
