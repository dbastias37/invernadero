import * as T from 'three';
const {sin,cos,pow,PI,sqrt,abs,max,min}=Math, tau=PI*2;
const V=(...a)=>new T.Vector3(...a), C=a=>new T.Color(a), up=V(0,1,0), clamp=(a,b=0,c=1)=>max(b,min(a,c));
export function rng(n){return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}}
// indexed batches keep the small twigs, bark and leaves in a few draw calls
class Batch{
 constructor(){this.v=[];this.f=[];this.co=[];this.uv=[]}
 p(p,c,u,v){this.v.push(p.x,p.y,p.z);this.co.push(c.r,c.g,c.b);if(u!==undefined)this.uv.push(u,v);return this.v.length/3-1}
 geo(){
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(this.v,3));
 g.setAttribute('color',new T.Float32BufferAttribute(this.co,3));
 if(this.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
 g.setIndex(this.f);g.computeVertexNormals();return g
 }
 add(group,mat,shad=true){
 if(!this.v.length)return;let m=new T.Mesh(this.geo(),mat);m.castShadow=shad;m.receiveShadow=true;group.add(m);return m
 }
}
let barktex;
function bark(){
 if(barktex)return barktex;
 const cvs=document.createElement('canvas');cvs.width=512;cvs.height=1024;
 const ctx=cvs.getContext('2d',{willReadFrequently:true}),r=rng(647562);
 ctx.fillStyle='#ccc4b9';ctx.fillRect(0,0,512,1024)
 for(let i=0;i<7300;i++){
 const x=r()*512,y=r()*1024,l=5+r()**3*108,dx=r()*12-6;
 ctx.lineWidth=.35+r()**4*5;ctx.strokeStyle=r()>.51?'rgba(50,38,28,'+r()*.49+')':'rgba(255,250,241,'+r()*.65+')';
 ctx.beginPath();ctx.moveTo(x,y);
 for(let j=1;j<=6;j++)ctx.lineTo(x+dx*j/6+1.9*sin(j*.75+y)+r()*1.6,y+l*j/6);
 ctx.stroke();
 }
 for(let i=0;i<88000;i++){let x=r()*512,y=r()*1024;ctx.fillStyle=r()<.5?'#37261b41':'#fffdf348';ctx.fillRect(x,y,r()*2+1,3*r())}
 barktex=new T.CanvasTexture(cvs);barktex.colorSpace=T.SRGBColorSpace;barktex.wrapS=barktex.wrapT=T.RepeatWrapping;barktex.anisotropy=4;barktex.userData.compartido=barktex.userData.keep=true;return barktex;
}
function line(points){return new T.CatmullRomCurve3(points)}
function frame(t,n){
 if(!n)n=abs(t.y)>.8?V(1,0,0):V(0,1,0)
 let b=t.clone().cross(n).normalize()
 return [b.clone().cross(t).normalize(),b]
}
function stem(batch,cv,rad,steps,N,color,rug=1,cut=false){
 let a,b,l=0,prev;
 for(let i=0;i<=steps;i++){
 let t=i/steps,p=cv.getPoint(t),vec=cv.getTangent(t),rr=rad(t);
 if(prev)l+=prev.distanceTo(p);
 ;[a,b]=frame(vec,a);prev=p;
 for(let j=0;j<=N;j++){
 let h=j*tau/N, f=h*7+t*3+sin(t*6+h)*.9,rough=1+rug*(.048*sin(f)+.04*sin(3*h-t*8)+.024*sin(15*h+t*6+sin(7*t)));
 let c=color.clone().multiplyScalar((.95+rug*(.13*sin(f)+.085*sin(11*h+t*6)+.09*sin(3*h+t*31)))*(.73+.27*min(1,t*8)));
 let k=batch.p(p.clone().addScaledVector(a,rr*rough*cos(h)).addScaledVector(b,rr*rough*sin(h)),c,j/N*(N>12?2:1),l*(N>12?.85:2));
 if(i&&j)batch.f.push(k-N-2,k-N-1,k-1,k-N-1,k,k-1)
 }
 }
 if(cut){
 let p=cv.getPoint(1),idx=batch.p(p.clone().addScaledVector(cv.getTangent(1),.003),C(0xe9b583),0,0)
 for(let j=0;j<N;j++)batch.f.push(idx,idx-N-1+j,idx-N+j)
 }
}
function wire(g,cv,rad,spec,mark,tr,trR,baseT){
 const shade=mark?0x493227:spec.color;
 let a,b,prev,pts=[],h=0,wireR=mark?.006:.0050*spec.mm, len=cv.getLength(),steps=max(50,Math.ceil(len*170));
 let end=mark?.77:.92;
 // Anchor the first winding to the trunk immediately below the branch collar.
 const branchDir=cv.getTangent(.03)
 if(baseT<1){
 for(let j=0;j<=80;j++){
 let t=baseT-(1-j/80)*.069-.008,axis=tr.getTangent(t),pt=tr.getPoint(t),[n,z]=frame(axis,branchDir),angle=(j/80-1)*tau*1.65,rr=trR(t)*1.07+wireR
 pts.push(pt.addScaledVector(n,rr*cos(angle)).addScaledVector(z,rr*sin(angle)))
 }
 }
 let from=baseT<1?min(.33,trR(baseT)/len*.92):0;
 for(let k=0;k<=steps;k++){
 let t=from+k/steps*(end-from),p=cv.getPoint(t),dir=cv.getTangent(t),r=rad(t)+wireR*.89;
 ;[a,b]=frame(dir,a);
 if(prev)h+=prev.distanceTo(p)/max(.021,r)*1.12;
 prev=p; pts.push(p.clone().addScaledVector(a,cos(h)*r).addScaledVector(b,sin(h)*r));
 }
 let geo=new T.TubeGeometry(line(pts),steps+110,wireR,8,false),m=new T.Mesh(geo,new T.MeshStandardMaterial({color:shade,roughness:mark?.9:.265,metalness:mark?0:.2}))
 m.castShadow=m.receiveShadow=true;g.add(m);
}
const palettes=[
 [0x731524,0xd5291e,0xf95935],[0x143629,0x3e6a3f,0x809649],[0x104237,0x36724f,0x829d58],
 [0x28542b,0x68943a,0xabc852],[0x18482a,0x568336,0xacc647],[0x18402d,0x467b36,0x86ab45],[0x314f39,0x73905b,0xb7c784],[0x315128,0x679d38,0xbada53]
]
const barkColors=[0x79634f,0x594635,0x85573b,0x927663,0x938471,0x715944,0x978875,0x745445];
const TRUNKS=[
 [[-.17,-.056,0],[-.12,.22,-.02],[.14,.53,0],[.18,.78,.04],[-.04,1,.10],[-.24,1.27,.08],[-.1,1.54,-.04],[.26,1.8,-.09],[.32,2.02,0],[.14,2.19,.06],[-.13,2.37,.11],[-.16,2.58,.05],[.04,2.8,-.03],[.08,3.02,0]],
 [[-.17,-.056,0],[-.16,.22,.02],[-.14,.49,.08],[-.1,.72,.07],[-.07,.97,.01],[-.11,1.21,-.04],[-.06,1.52,0],[-.04,1.75,.03],[-.02,1.97,.06],[.01,2.21,.08],[.03,2.44,.07],[-.01,2.64,.03],[-.01,2.86,0],[.02,3.15,0]],
 [[-.17,-.056,0],[-.28,.2,0],[-.27,.44,-.02],[-.04,.71,.02],[.29,.92,.08],[.37,1.24,.12],[.57,1.43,.16],[.83,1.58,.02],[.97,1.79,-.05],[.87,1.95,-.08],[.69,2.16,-.03],[.74,2.45,.02],[.99,2.59,.06],[1.16,2.82,.1]]
];
// trunk junction, x extension, rise, depth, initial rise
const LAYOUT=[[3,1.94,.16,.43,.23],[5,-1.68,.25,.11,.22],[6,-.46,.34,-1.36,.07],[8,1.21,.10,-.25,.21],[9,-1.38,.19,-.01,.19],[10,.46,.16,.94,.16],[11,.87,.21,-.40,.22],[11,-.46,.27,-.7,.19],[12,-.62,.19,.32,.14],[13,.21,.28,.02,.08]];
export const titles=['Base derecha','Base izquierda','Rama trasera','Piso derecho','Piso izquierdo','Frente','Copa derecha','Copa trasera','Copa izquierda','Ápice'];
export function sizeFactor(S){return .42+.58*min(1,S.growth/9)}
export function branchRadius(S,i){return (.098-.0054*i)*(.38+.62*min(1.35,S.mass/9))*(S.cut[i].sac?1.25:1)}
export function branchLen(S,i){let q=S.cut[i];return q.gone?.04:Math.min(1.62,q.len)}
export function active(S,i){return S.growth>=([0,0,4.5,1.8,0,5.8,2.9,5,3.4,0][i])&&!S.cut[i].gone}
export function makeTree(S,ghost=false,only=-1,skip=-1,compact=false){
 const sp=S.sp,style=S.style,month=(S.time+(S.start??9))%12,sz=sizeFactor(S),maturity=min(1,S.mass/9),thick=.32+.68*min(1.4,S.mass/9),bare=[0,3,7].includes(sp)&&month>=5&&month<=7;
 const autumn=month>=2&&month<=4,spring=month>=8&&month<=10,cone=sp===1||sp===2,flower=(sp===5&&month===10)||(sp===7&&month===8);
 let colors=(sp===0&&spring?palettes[0]:[0,3,7].includes(sp)&&autumn?(sp===3?[0x82601d,0xfbb52d,0xffdb54]:[0x991d12,0xe64516,0xffae29]):sp===0?palettes[3]:palettes[sp]).map(C);
 let root=new T.Group(),nodes=[],wood=new Batch(),leaf=new Batch(),bloss=new Batch(),twig=new Batch();
 let barkCol=C(barkColors[sp]),woodCol=barkCol.clone().multiplyScalar(1.48);
 let r=rng(43771+sp*81+style*53)
 let base=TRUNKS[style].map(([x,y,z],i)=>V(-.17+(x+.17)*(sz*(.4+.6*maturity))+(i>1?(r()-.5)*.08:0),y*sz,z*sz));
 let tr=line(base),trR=t=>thick*(.023+.204*pow(1-t,1.03)+.126*pow(1-t,25)+.013*sin(29*t)*(1-t));
 if(only===-1){
 stem(wood,tr,trR,92,35,woodCol,sp===1||sp===6?2.0:1.55,true)
 for(let i=0;i<12;i++){
 let a=tau*i/12+r()*.24, R=(.44+r()*.37)*(.5+thick*.5),y=.17+.16*r(),rd=(.058+r()*.08)*thick;
 let pt=(ratio,h,b=0)=>V(-.17+R*ratio*cos(a+b),h*thick,R*ratio*sin(a+b));
 let path=line([pt(.07,y),pt(.33,.119,.11),pt(.59,.047,-.08),pt(.84,.028),pt(1,-.03,.19)])
 stem(wood,path,t=>.004+rd*pow(1-t,1.5),14,9,woodCol,1.6)
 for(let b of [-1,1])stem(wood,line([path.getPoint(.43),pt(.72,.027,b*.22),pt(.98,-.02,b*.26)]),t=>.003+rd*.29*(1-t),7,6,woodCol,1.12)
 }
 // small exposed rootlets during inspection
 if(S.lift){
 for(let i=0;i<96;i++){
 let a=tau*r(),off=.18+.56*r(),depth=(.22+.29*r())*(1-(S.trim||0)/100),f=V(cos(a),0,sin(a))
 let start=base[0].clone().addScaledVector(f,.2*r()),end=start.clone().addScaledVector(f,off).add(V(0,-depth,0));
 let path=line([start,start.clone().addScaledVector(f,off*.58).add(V(0,-.075,0)),end.clone().add(V(.07,.12,-.05)),end,end.clone().add(V(.11,-.014,.05))])
 stem(wood,path,t=>.002+.023*(1-t),12,5,C(0xb39368))
 }
 }
 }
 const trunkEnd=wood.f.length
 // Every leaf has its own azimuth, fold and light falloff; flowers are built petal by petal
 function foliage(p,rr,shade,forceFlower=false){
 const phi=r()*tau, ang=(r()-.45)*1.55,ss=sin(ang),cc=cos(ang),dy=cc;
 let D=V(cos(phi)*cc,ss,sin(phi)*cc),W=V(-sin(phi),0,cos(phi)),U=V(-cos(phi)*ss,dy,-sin(phi)*ss);
 let scale=(.81+r()*.42)*rr*min(1,.7+sz*.3),k=clamp(shade+r()*.44-.25),c=colors[0].clone().lerp(colors[1],clamp(k*1.7)).lerp(colors[2],clamp((k-.56)*1.88));
 c.multiplyScalar(.7+.5*r());
 if(S.vigor<44)c.lerp(C(0x90692e),.65)
 if(forceFlower){
 let col=C(sp===5?(r()>.26?0xf3547b:0xff97ad):r()>.4?0xffc5d0:0xfff0ed),center=bloss.p(p,col.clone().multiplyScalar(.55));
 const scale2=scale*(sp===5?.94:.72);
 for(let i=0;i<5;i++){
 let a=tau*i/5,ang=phi+a,fi=V(cos(ang),.65*sin(ang),.76*sin(ang)),bi=V(-sin(ang),.65*cos(ang),.76*cos(ang)),im=p.clone().addScaledVector(fi,scale2*.71).add(V(0,.34*scale2,.16*scale2));
 let x=bloss.p(im.clone().addScaledVector(bi,scale2*.48),col),y=bloss.p(im.clone().addScaledVector(fi,.4*scale2),col.clone().lerp(C(0xffffff),.47));
 bloss.p(im.clone().addScaledVector(bi,-scale2*.48),col);bloss.f.push(center,x,y,center,y,y+1)
 }
 let pc=p.clone().add(V(0,.012,.014)),c1=C(0xffbf23)
 let n=bloss.p(pc.clone().addScaledVector(W,scale2*.23),c1);bloss.p(pc.clone().addScaledVector(W,-scale2*.23),c1);bloss.p(pc.addScaledVector(U,scale2*.45),c1);bloss.f.push(n,n+1,n+2)
 return
 }
 if(cone){
 let n=compact?4:sp===1?9:7;
 for(let i=0;i<n;i++){
 let theta=r()*tau,l=scale*(.56+r()*.93),v=V(cos(theta),r()*1.9-.12,sin(theta)).normalize(),d=v.clone().cross(W).normalize().multiplyScalar(sp===1?.005:.0125),end=p.clone().addScaledVector(v,l),m=p.clone().lerp(end,.27)
 let idx=leaf.p(m.clone().sub(d),c);leaf.p(m.clone().add(d),c);leaf.p(end,c.clone().multiplyScalar(1.36));leaf.p(p,c.clone().multiplyScalar(.43));leaf.f.push(idx,idx+1,idx+2,idx,idx+3,idx+1)
 }
 return
 }
 let center=leaf.p(p,c.clone().multiplyScalar(.68)),lt=c.clone().multiplyScalar(1.22);
 if(sp===0){
 for(let i=-2;i<=2;i++){
 let a=i*.67, L=scale*(1-.105*abs(i)),v=D.clone().multiplyScalar(cos(a)).addScaledVector(W,sin(a)),b=W.clone().multiplyScalar(cos(a)).addScaledVector(D,-sin(a)),m=p.clone().addScaledVector(v,L*.49).addScaledVector(U,L*.073);
 let j=leaf.p(m.clone().addScaledVector(b,L*.185),c);
 leaf.p(p.clone().addScaledVector(v,L).addScaledVector(U,-.18*L),lt);leaf.p(m.clone().addScaledVector(b,-L*.185),c);
 leaf.f.push(center,j,j+1,center,j+1,j+2)
 }
 }else{
 let w=(sp===6?.146:.31)*scale,m=p.clone().addScaledVector(D,.51*scale),n=leaf.p(m.clone().addScaledVector(W,w),c)
 leaf.p(m.clone().addScaledVector(U,w*.55),c);leaf.p(m.clone().addScaledVector(W,-w),c);leaf.p(p.clone().addScaledVector(D,scale).addScaledVector(U,-.16*scale),lt)
 leaf.f.push(center,n,n+1,center,n+1,n+2,n,n+3,n+1,n+1,n+3,n+2)
 }
 }
 function tuft(tip,dir,rad,sun,q){

 let n=compact?3:5+Math.floor(r()*4),shade=sun*.38+.14;
 for(let j=0;j<n;j++){
 let a=tau*j/n,b=rad*(.43+.6*r()),off=V(cos(a)*b,(.1+.97*r())*rad,sin(a)*b),end=tip.clone().add(off).addScaledVector(dir,.032);
 let m=tip.clone().lerp(end,.52).add(V(.027,-.034,.008));
 stem(twig,line([tip,m,end]),t=>.005*(1-.65*t),3,3,barkCol,0)
 let count=compact?3:cone?4:6;
 for(let l=0;l<count;l++){
 let t=.13+l*(compact?.39:.17),at=m.clone().lerp(end,t),v=a+l*2.4,b2=(.032+r()*.052)*sz;at.add(V(cos(v)*b2,.036*r(),sin(v)*b2))
 let seed=r()*10000,threshold=r(),old=r;
 if(!cone&&!bare){
 let atStem=m.clone().lerp(end,min(1,t)),pi=twig.p(atStem,barkCol,0,0);
 twig.p(atStem.clone().add(V(.002,-.003,.001)),barkCol,0,0);twig.p(at,barkCol,0,0);twig.f.push(pi,pi+1,pi+2)
 }
 r=rng(Math.round(seed))
 if(!bare&&threshold<min(1,S.vigor/56)*(month===4&&[0,3,7].includes(sp)?.56:1)){
 let f=flower&&(!q.noBloom||S.time>=q.noBloom)&&(sp===7?.63:.3)>r()
 if(f||!(sp===7&&month===8))foliage(at,[.116,.128,.093,.129,.161,.126,.152,.135][sp]*(compact?1.55:1)*(q.pinched?.88:1),shade+.25*(off.y/rad)+.17*t,f)
 }
 r=old
 }
 }
 }
 for(let i=0;i<10;i++){
 if(i===skip||(only!==-1&&only!==i))continue;let q=S.cut[i];if(!active(S,i)&&!q.gone)continue
 r=rng(5399+i*3671+sp*72+style*841)
 let [idx,dx,dy,dz,sweep]=LAYOUT[i],origin=base[idx].clone(),side=dx>=0?1:-1;
 // Different habits emerge from the same three traditional trunk lines.
 const habit=[[1,1,0],[1,.86,-.03],[1.13,.68,-.04],[.85,1.57,.39],[1.05,1,.15],[1.01,.8,.025],[.9,1.05,.18],[.92,1.29,.21]][sp]
 dx*=habit[0];dy*=habit[1];if(i<7)dy+=habit[2]*(i%2?.7:1);
 if(style===2){dx*=side===1?.77:1.19;dy+=side*.13}
 if(style===1){dy+=i===0?.32:0;dx*=.92}
 let D=V(dx,0,dz).normalize(),B=D.clone().cross(up),travel=sqrt(dx*dx+dz*dz),length=branchLen(S,i),R=branchRadius(S,i),sc=sz*(.72+.28*maturity);
 let angle=(q.bend||0)*PI/180,turn=(q.turn||0)*PI/180,tipAngle=(q.tip||0)*PI/180
 let pts=[origin],kinks=[.08,-.075,-.046,.062,-.04,.035,-.044,-.01,.08,.012,-.04,.016];
 for(let j=1;j<=12;j++){
 let t=j/7, f=t*travel,arm=D.clone().applyAxisAngle(up,turn*t*.88),bend=min(t*1.08,1.25)*angle+tipAngle*pow(clamp((t-.55)/.55),1.7)*.54,vertical=(dy+(i===9?.04:.25*(1-maturity)))*t+sweep*sin(t*PI*1.7)*.76;
 let p=origin.clone().addScaledVector(arm,(cos(bend)*f-vertical*sin(bend))*sc).addScaledVector(B,sc*(kinks[j-1]+.035*sin(i+j)*r()))
 p.y+=sc*(vertical*cos(bend)+sin(bend)*f+(.031*sin(j*3+i)+.043*(r()-.5)));
 p.y=max(.18*sz+.056*t,p.y);pts.push(p)
 }
 let full=line(pts), cv=new T.Curve()
 cv.getPoint=(t,target)=>full.getPoint(t*length*7/12,target)
 let rad=t=>R*(1-.92*pow(t,1.05)*min(length,1))+.0025;
 if(q.gone){
 cv=line([origin,origin.clone().addScaledVector(D,trR(idx/13)*1.05+.014)])
 stem(wood,cv,t=>R*(.95-.2*t),4,12,woodCol,1,true);continue
 }
 nodes[i]={cv,rad,end:cv.getPoint(.88),start:origin};
 stem(wood,cv,rad,compact?13:27,compact?7:11,woodCol,1.15,!!q.scar)
 if(q.wire||q.mark)wire(root,cv,rad,q.wire,!q.wire,tr,trR,idx/13)
 let forks=i===9?8:6,sub=compact||sz<.75?2:4;
 for(let j=0;j<forks+4;j++){
 let loc=(.32+j*.67/(forks-1)),t=loc/length;
 // Keep each surviving lateral fixed when another one is pruned or grows.
 let renewal=j===forks+3&&q.newbuds>=.15&&length<.94
 if(renewal)t=.97
 if(t>1||(j>=forks&&length<loc+.018&&!renewal))continue
 if(j>0)r=rng(4831+i*7231+j*181+sp*973+style*71);
 if(q.trimmed&&q.trimmed[j])continue;
 let a=cv.getPoint(t),splay=(j%2===0?1:-1),f=V(0,0,0);
 let out=D.clone().applyAxisAngle(up,(i===9?j*2.399:splay*(.6+r()*.98)+turn*loc));
 let size=sc*(.42+r()*.21)*(i===9?.88:1)*(renewal?.6:1);
 let e=a.clone().addScaledVector(out,size*.71).addScaledVector(up,size*(.34+.41*r()));
 let b=a.clone().lerp(e,.28).addScaledVector(up,size*.18).addScaledVector(B,.077*splay*sc),c=a.clone().lerp(e,.71).addScaledVector(up,-.055*sc).addScaledVector(B,-.06*splay*sc)
 let cv2=line([a,b,c,e]),rad2=t2=>rad(t)*.46*(1-t2)+.005;
 stem(wood,cv2,rad2,compact?5:10,compact?4:6,woodCol,.8,!!q.pinched)
 ;(nodes[i].forks??=[])[j]={cv:cv2,end:e};
 for(let m=0;m<sub;m++){
 let u=.36+m*.64/(sub-1),start=cv2.getPoint(u),d=out.clone().applyAxisAngle(up,(m%2?1:-1)*(.62+r()*.91)),ext=(.141+.22*r())*sc*(q.pinched?.65:1)*(renewal?.68:1)
 let tip=start.clone().addScaledVector(d,ext).addScaledVector(up,sc*(.038+r()*.158)),mid=start.clone().lerp(tip,.48).addScaledVector(up,-.057*sc).addScaledVector(B,.035*sc)
 stem(twig,line([start,mid,tip]),t=>.010*sz*(1-.55*t),4,4,barkCol,0)
 tuft(tip,d,(.19+r()*.092)*sz*(q.pinched?.8:1)*(renewal?.73:1),.12+.55*t+.45*min(1,tip.y/3.3),q)
 }
 }
 }
 let wm=new T.MeshStandardMaterial({map:bark(),vertexColors:true,roughness:.96,bumpMap:bark(),bumpScale:.039,side:T.DoubleSide});
 const timber=wood.add(root,wm);if(timber&&trunkEnd)timber.userData.trunkEnd=trunkEnd;twig.add(root,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),false);
 for(let bat of [leaf,bloss]){
 let m=bat.add(root,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,transparent:ghost,depthWrite:!ghost,opacity:ghost?.044:1}),!ghost);
 if(m)m.userData.foliage=true
 }
 return {root,nodes}
}
