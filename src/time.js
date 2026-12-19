export function clocks(){
 return {natural:8,preview:null,playing:false,
  get hour(){return this.preview??this.natural},
  step(seconds){
   this.natural=(this.natural+seconds/120)%24
   if(this.preview!==null&&this.playing)this.preview=(this.preview+seconds*.4)%24
  },
  key(code,repeat=false){
   if(code==='KeyT'&&!repeat){this.preview=this.preview===null?this.natural:null;this.playing=false}
   else if(this.preview!==null){
    if(code==='KeyY'&&!repeat)this.playing=!this.playing
    if(/^Digit[1-5]$/.test(code)){this.preview=[6.5,9,13.5,18,22][+code[5]-1];this.playing=false}
    if(['ArrowRight','ArrowLeft'].includes(code))this.preview=(this.preview+24+(code==='ArrowRight'?.25:-.25))%24
   }
  }}
}
export function solar(h){
 const u=Math.min(1,Math.max(0,(h-6)/15)),el=Math.PI/3*Math.sin(u*Math.PI),az=Math.PI*(.5-u)
 return [Math.cos(el)*Math.sin(az),Math.sin(el),-Math.cos(el)*Math.cos(az)]
}
