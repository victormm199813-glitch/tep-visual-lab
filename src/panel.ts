import type {View,create} from './engine'
import type {describe,Reserve} from './model'
type Response=ReturnType<typeof describe>
export interface Settings extends Omit<View,'impaired'|'intermediate'> {flow:boolean; paused:boolean; compare:boolean}
const detail=`<svg viewBox="0 0 174 44" aria-hidden="true">
 <path d="M4 13 H100 Q115 13 130 6 L168 1 M4 31 H100 Q115 31 130 38 L168 43 M168 15 L135 19 Q119 22 135 25 L168 29" fill="none" stroke="#88adc7" stroke-width="3"/>
 <path d="M4 14 H100 Q115 14 130 7 L168 2 V14 L135 18 Q119 22 135 26 L168 30 V42 L130 37 Q115 30 100 30 H4" fill="#365772"/>
 <path class="moving" d="M6 24 H95 Q116 24 136 30 L164 36" fill="none" stroke="#ffa28b" stroke-width="5"/>
 <path class="moving upper" d="M13 18 H95 Q116 18 136 12 L164 8" fill="none" stroke="#ffa28b" stroke-width="4"/>
 <path class="embolus" d="M87 14 C95 9 104 16 114 11 S145 4 141 14 Q127 20 119 23 C106 20 96 24 87 19Z" fill="#ffb751" stroke="#ffd799"/>
 </svg>`
export class Panel {
 private canvas=document.createElement('canvas')
 private win=document.createElement('div')
 private branches=document.createElement('div')
 private tag=document.createElement('div')
 private markers=document.createElement('div')
 private images=['S04','S05','BASE','S06','medio'].map(f=>{const im=new Image();im.src='./'+f+'.webp';im.alt='';im.className='anatomy';return im})
 private beats=['S04','S05'].map(f=>{
  const atlas=new Image()
  atlas.src='./'+f+'-ciclo.webp'
  const canvas=document.createElement('canvas')
  canvas.className='anatomy'
  canvas.width=canvas.height=660
  const ctx=canvas.getContext('2d')!
  return {atlas,canvas,ctx}
 })
 private current=0
 private draw?:Awaited<ReturnType<typeof create>>
 private view?:View
 private frame=0
 private progress=0
 status='pending'
 constructor(public host:HTMLElement,ready:()=>void,drag:(x:number,y:number)=>void){
  this.win.className='window'
  this.markers.className='markers'
  this.tag.className='tag'
  this.branches.className='branches'
  this.branches.innerHTML=detail+'<span></span>'
  this.win.append(...this.images,...this.beats.map(b=>b.canvas),this.canvas,this.markers)
  host.append(this.win,this.branches,this.tag)
  host.setAttribute('role','img')
  let last:number[]|null=null
  host.onpointerdown=e=>{
   if(this.status!=='ready'||e.button!==0)return
   host.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY]
  }
  host.onlostpointercapture=()=>last=null
  host.onpointermove=e=>{
   if(!last||!host.hasPointerCapture(e.pointerId))return
   drag((e.clientX-last[0])*.012,(e.clientY-last[1])*.009)
   last=[e.clientX,e.clientY]
  }
  Promise.all(this.beats.map(b=>b.atlas.decode())).then(ready).catch(()=>{})
  const fallback=()=>{this.status='flat';this.draw=undefined;ready()}
  this.canvas.className='gl'
  this.canvas.addEventListener('webglcontextlost',fallback)
  import('./engine').then(m=>m.create(this.canvas)).then(draw=>{
   if(this.status==='flat')return
   this.draw=draw;this.status='ready';ready()
  }).catch(fallback)
  // Frames are genuine Cycles renders. Keep both sides in the same cardiac phase.
  setInterval(()=>{
   if(this.host.hidden||this.host.classList.contains('still')||document.hidden)return
   const frame=Math.floor(performance.now()/56)%18
   this.current=frame
   this.paint()
  },56)
  new ResizeObserver(()=>this.render()).observe(this.win)
 }
 private paint(){
  const f=this.current
  for(const {canvas,atlas,ctx} of this.beats){
   if(canvas.hidden||canvas.style.opacity==='0'||!atlas.naturalWidth)continue
   ctx.clearRect(0,0,660,660)
   ctx.drawImage(atlas,f%6*660,Math.floor(f/6)*660,660,660,0,0,660,660)
  }
 }
 private render(){
  if(this.view&&!this.canvas.hidden)this.draw?.(this.view,this.progress)
 }
 update(settings:Settings,data:Response,reserve:Reserve){
  const {impaired,burden,crisis,intermediate}=data
  const enlarged=impaired||intermediate
  const {yaw,pitch,zoom,heart,vessels,slice,paused,compare,flow}=settings
  const rotated=!!(yaw||pitch)
  const interactive=this.status==='ready'&&(rotated||(!slice&&heart!==vessels))
  this.view={...settings,impaired,intermediate}
  this.canvas.hidden=!interactive
  this.host.classList.toggle('still',paused)
  this.host.setAttribute('aria-label',[
   'Reserva '+reserve,slice?'Corte ventricular':'Vista anterior del corazón',
   impaired?'VD dilatado y menor llenado izquierdo':intermediate?'VD dilatado con flujo mantenido':'Geometría de referencia',
   burden?'Émbolo en rama pulmonar':'Rama permeable','Flujo '+data.values[2].toLowerCase()
  ].join('. '))
  const cine=!interactive&&heart&&!slice&&this.beats.every(b=>b.atlas.naturalWidth>0)
  this.images.forEach((im,i)=>{
   im.hidden=cine||interactive||!heart||slice!==(i>=2)
   im.style.opacity=String(+(i===(slice?(intermediate?4:2+Number(impaired)):Number(enlarged))))
   im.style.transform='scale('+zoom+')'
  })
  this.beats.forEach(({canvas},i)=>{
   canvas.hidden=!cine
   canvas.style.opacity=String(+(i===+enlarged))
   canvas.style.transform='scale('+zoom+')'
  })
  this.paint()
  this.tag.hidden=!compare
  this.tag.textContent='Reserva previa '+reserve+(crisis?' · Shock':'')
  this.markers.hidden=!heart||rotated||zoom!==1||!slice
  this.markers.innerHTML='<b style="left:25%;top:43%">VD</b><b style="left:66%;top:57%">VI</b><b style="left:'+(impaired?49:intermediate?44:38)+'%;top:51%">Septo</b>'
  this.branches.hidden=!vessels
  const label=this.branches.querySelector('span')!
  label.className=burden?'clot':''
  label.textContent=burden?'AP · émbolo':'AP · permeable'
  this.branches.querySelector<SVGElement>('.embolus')!.style.display=burden?'':'none'
  for(const path of this.branches.querySelectorAll<SVGElement>('.moving')){
   path.style.display=flow&&(!burden||!path.classList.contains('upper'))?'':'none'
   path.style.animationDuration=crisis?'7s':impaired?'4s':'2s'
  }
  const target=intermediate?.47:+impaired
  cancelAnimationFrame(this.frame)
  if(paused||!interactive||slice)this.progress=target
  const tick=()=>{
   this.progress+=(target-this.progress)*.15
   if(Math.abs(target-this.progress)<.003)this.progress=target
   else this.frame=requestAnimationFrame(tick)
   this.render()
  }
  tick()
 }
}
