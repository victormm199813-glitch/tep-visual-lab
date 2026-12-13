import type {describe,Reserve} from './model'
type State=ReturnType<typeof describe>

// Normalized visual timing only. The travel, height and shape have no clinical units.
export function cycle(state:State){
 return state.rate==='rápida'?530:state.rate==='acelerada'?655:1050
}
function pressure(x:number){
 const t=(x+20)%1
 return t<.28 ? (1-Math.cos(Math.PI*t/.28))/2 : Math.exp(-3.8*(t-.28))*(1-t)*1.39+.105*Math.exp(-((t-.62)**2)/.002)
}
export class Pulse {
 private trace:SVGPathElement
 private dot:SVGCircleElement
 private span=3
 private amplitude=30
 private floor=42
 constructor(public root:HTMLElement){
  root.innerHTML=`<div class="pulseHead"><strong></strong><small>Onda arterial ilustrativa</small></div>
   <svg viewBox="0 0 300 52" preserveAspectRatio="none" aria-hidden="true"><path d="M0 42H300" stroke="#355469" stroke-dasharray="3 5"/><path class="wave" fill="none" stroke="currentColor" stroke-width="2.2"/><circle r="4" fill="#fff" /></svg>
   <dl><div><dt>Frecuencia</dt><dd></dd></div><div><dt>PA sistémica</dt><dd></dd></div><div><dt>Gasto cardíaco</dt><dd></dd></div></dl>`
  this.trace=root.querySelector('.wave')!
  this.dot=root.querySelector('circle')!
 }
 private y(t:number){return this.floor-this.amplitude*pressure(t)}
 set(s:State,reserve:Reserve,compare:boolean){
  this.root.querySelector('strong')!.textContent=compare?'Reserva '+reserve:'Frente al basal'
  const labels=[s.rate==='basal'?'Basal':'↑ '+(s.rate==='rápida'?'Taquicardia':'Más rápida'),s.pressure==='baja'?'↓ Baja':s.burden?'Mantenida':'Basal',s.crisis?'↓↓ Muy bajo':s.impaired?'↓ Menor':s.burden?'Conservado':'Basal']
  this.root.querySelectorAll('dd').forEach((d,i)=>d.textContent=labels[i])
  this.span=Math.round(3*1050/cycle(s))
  this.floor=s.crisis?47:40
  this.amplitude=s.crisis?16:32
  this.trace.setAttribute('d',Array.from({length:301},(_,i)=>(i?'L':'M')+i+' '+this.y(i*this.span/300).toFixed(2)).join(''))
  this.root.dataset.response=s.response
 }
 tick(time:number){
  const x=time%this.span
  this.dot.setAttribute('cx',String(300*x/this.span))
  this.dot.setAttribute('cy',String(this.y(x)))
 }
}

