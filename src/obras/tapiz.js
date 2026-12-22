export function tapiz(b,w,h,color,id,r){
 const rgb=parseInt(color.slice(1),16)
 const claro=((rgb>>16)*.3+(rgb>>8&255)*.59+(rgb&255)*.11)>148
 const tinta=claro?'#213b36a3':'#fff3d7be',oro=claro?'#ac632cca':'#efbc71df'
 const velo=claro?'#273a342f':'#fff9eb34'
 b.save()
 b.strokeStyle=b.fillStyle=tinta;b.lineWidth=1.35
 function oval(x,y,a,d,g=0,c=tinta){
  b.fillStyle=c;b.beginPath();b.ellipse(x,y,a,d,g,0,2*Math.PI);b.fill()
 }
 function linea(...pts){
  b.beginPath();b.moveTo(pts[0],pts[1])
  for(let i=2;i<pts.length;i+=2)b.lineTo(pts[i],pts[i+1])
  b.stroke()
 }
 if(id===7){
  b.fillStyle=velo
  for(let x=0;x<w;x+=32)b.fillRect(x,0,16,h)
  for(let y=0;y<h;y+=32)b.fillRect(0,y,w,16)
 }else if(id===11){
  for(let i=0;i<w*h/145;i++){
   b.save();b.translate(r()*w,r()*h);b.rotate(r()*6.28);b.scale(1+r(),1+r())
   b.fillStyle=[tinta,oro,velo,'#fff5e596'][i%4]
   b.beginPath();b.moveTo(-2,-2);b.lineTo(2,-1);b.lineTo(1,2);b.lineTo(-1,1);b.fill();b.restore()
  }
 }else for(let j=-1;j<h/24+2;j++)for(let i=-1;i<w/48+2;i++){
  b.save();b.translate(i*48+(id===5?0:(j%2)*24),j*(id===4||id===9?42:24))
  if(id===4||id===9){
   const n=id===4?5:10
   if(id===4){
    linea(0,0,9,14,9,22);oval(13,14,3,7,.84);oval(5,19,2.6,6,-1)
   }
   for(let k=0;k<n;k++){
    b.rotate(2*Math.PI/n)
    oval(0,-7,id===4?4:2,6,0,id===4?'#fff7e5de':tinta)
   }
   oval(0,0,3,3,0,oro)
  }else if(id===5){
   linea(0,0,24,14,48,0);b.strokeStyle=velo;linea(0,5,24,19,48,5)
  }else if(id===8){
   linea(-24,0,0,-24,24,0);oval(0,0,3,3,0,oro)
  }else{
   for(const rad of id===6?[23,18,13]:[22]){
    b.beginPath();b.arc(0,0,rad,Math.PI,2*Math.PI);b.stroke()
   }
   if(id===10)for(let k=-3;k<=3;k++)linea(0,0,20*Math.sin(k*.42),-20*Math.cos(k*.42))
   oval(0,0,2,2,0,oro)
  }
  b.restore()
 }
 b.restore()
}
