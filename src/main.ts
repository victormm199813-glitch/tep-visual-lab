import {Pulse,cycle} from './pulse'
import {describe,opposite,loads,reserves,labels,type Input} from './model'
import {texts,presets,scenes,guide} from './scenes'
import evidence from './evidence.json'
import {Panel,type Settings} from './panel'
const el=(id:string)=>document.getElementById(id)!
const btn=(id:string)=>el(id) as HTMLButtonElement
const check=(id:string)=>el(id) as HTMLInputElement
const press=(id:string,on:boolean)=>el(id).setAttribute('aria-pressed',String(on))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const home={yaw:0,pitch:0,zoom:1}
const initial=():Settings=>({...home,slice:false,compare:false,paused:reduced.matches,heart:true,vessels:true,flow:true})
let view=initial(),input={...presets[0]},guided=false,step=0,timer=0
const drag=(x:number,y:number)=>{
 view.yaw+=x
 view.pitch=Math.min(.95,Math.max(-.95,view.pitch+y))
 draw()
}
const active=new Panel(el('active'),draw,drag)
const other=new Panel(el('other'),draw,drag)
const pulses=[new Pulse(el('firstTrace')),new Pulse(el('secondTrace'))]
let time=0,previous=0,period=1050
function paint(){
 const frame=Math.floor((time%1)*18)
 active.beat(frame)
 pulses[0].tick(time)
 if(view.compare){other.beat(frame);pulses[1].tick(time)}
}
function animate(now:number){
 if(previous&&!view.paused&&!document.hidden){
  time+=(now-previous)/period
  paint()
 }
 previous=now
 requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
function draw(){
 const ready=active.status==='ready'&&(!view.compare||other.status==='ready')
 const flat=active.status==='flat'||(view.compare&&other.status==='flat')
 if(!ready){view.yaw=0;view.pitch=0}
 if(flat)view.heart=true
 el('other').hidden=!view.compare
 active.update(view,describe(input),input.reserve)
 if(view.compare)other.update(view,describe(opposite(input)),opposite(input).reserve)
 el('hint').textContent=ready?(view.yaw||view.pitch?'Vista 3D':'Arrastra para girar en 3D'):flat?'Vista 2D':'Cargando 3D…'
 btn('left').disabled=btn('right').disabled=!ready
 btn('plus').disabled=view.zoom>=2
 btn('minus').disabled=view.zoom<=.8
 check('heart').disabled=!ready||view.slice
 check('heart').checked=view.heart
 check('vessels').checked=view.vessels
 check('flow').checked=view.flow
 check('flow').disabled=!view.vessels
 el('orientation').textContent=(view.slice?'Eje corto · Diástole temprana. Al centrar, el VD queda a la izquierda de la imagen.':'Vista inicial anterior · El lado derecho del paciente queda a tu izquierda.')+(view.vessels?' Arriba, detalle ampliado de una rama pulmonar.':'') 
 for(const id of ['compare','slice','pause'])press(id,id==='compare'?view.compare:id==='slice'?view.slice:view.paused)
 press('whole',!view.slice)
 btn('pause').textContent=view.paused?'Reanudar':'Pausar'
}
function references(response:string){
 let ids=response==='baseline'||response==='reserve'?[1,2]:response==='adapted'?[1,2,3,4,5,6]:[3,4,5,7,8,9,10,11]
 if(input.load!=='basal')ids.push(6,11)
 if(response==='shock')ids.push(12,13)
 if(response==='adapted')ids.push(7,8,9)
 if(view.compare&&input.load!=='basal')ids.push(6,7,8,9,10,11)
 el('refs').innerHTML=[...new Set([...ids,14])].sort((a,b)=>a-b).map(i=>{
  const id='M'+String(i).padStart(2,'0')
  const row=evidence[id as keyof typeof evidence]
  return '<details><summary>'+row.name+'</summary><p>'+row.limit+'</p><small>'+id+' · '+row.where+'</small><br>'+row.sources.map(([label,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>').join('')+'</details>'
 }).join('')
}
function update(){
 clearTimeout(timer)
 const data=describe(input),alt=opposite(input),second=describe(alt)
 const [title,copy,note]=data.intermediate
  ? ['Dilatación con flujo mantenido','Con poscarga elevada, el VD puede dilatarse aunque todavía mantenga el flujo. En este ejemplo el tabique se desplaza menos que en la disfunción derecha.','Una buena reserva previa puede facilitar la compensación, pero también puede agotarse.']
  : texts[data.response]
 const compare=view.compare
 el('mode').textContent=guided?'Recorrido guiado':'Exploración libre'
 btn('guide').textContent=guided?'Salir del recorrido':'▶  Recorrido guiado'
 press('guide',guided)
 el('heading').textContent=guided?guide[step][0]:title
 el('copy').textContent=guided?guide[step][1]+' '+(step===0?'':copy):copy
 el('note').textContent=guided?(step===0?'El recorrido muestra una evolución posible. Puedes pausarlo y avanzar paso a paso.':step===3?'La carga anatómica por sí sola no determina la gravedad.':note):compare?(data.crisis?'Ambos ejemplos muestran shock obstructivo y dilatación del VD. La sobrecarga ha superado la reserva previa en ambos casos. El grado de dilatación puede variar.':data.burden?'A igual poscarga, en este ejemplo el VD se dilata más y el VI se llena menos cuando la reserva previa es menor.':'En reposo las dos respuestas se parecen. Elige poscarga moderada para ver la diferencia.'):note
 presets.forEach((v,i)=>press('step'+i,input.load===v.load&&(input.reserve===v.reserve||input.shock)&&input.shock===v.shock))
 loads.forEach(s=>press(s,s===input.load))
 reserves.forEach(s=>press(s,s===input.reserve))
 el('count').textContent=step+1+' / 4'
 btn('back').disabled=step===0
 btn('next').disabled=step===3
 el('meaning').textContent='Ejemplos cualitativos. El tamaño del émbolo no determina por sí solo la resistencia, la presión pulmonar ni la gravedad.'
 el('thead').innerHTML='<tr><th>Variable</th><th>Reserva previa '+input.reserve+'</th>'+(compare?'<th>Reserva previa '+alt.reserve+'</th>':'')+'</tr>'
 el('results').innerHTML=labels.map((s,i)=>'<tr><td>'+s+'</td><td>'+data.values[i]+'</td>'+(compare?'<td>'+second.values[i]+'</td>':'')+'</tr>').join('')
 references(data.response)
 period=cycle(data)
 previous=0
 time=0
 el('secondTrace').hidden=!compare
 pulses[0].set(data,input.reserve,compare)
 if(compare)pulses[1].set(second,alt.reserve,true)
 el('takeaway').textContent=data.crisis?'En este ejemplo, el corazón late más rápido y bombea mucho menos por minuto.':!data.burden?'El pulso y el gasto están en su nivel de referencia.':compare?'A igual frecuencia, el gasto puede ser distinto según la respuesta del VD.':data.impaired?'El corazón se acelera, pero el gasto cae aunque se mantenga la presión.':'El corazón se acelera y consigue mantener el gasto en este ejemplo.'
 draw()
 paint()
 if(guided&&!view.paused&&step<3)timer=window.setTimeout(()=>go(step+1),10500)
}
function go(i:number){
 step=i
 input={...presets[i]}
 if(i===3)view.heart=true
 if(guided)Object.assign(view,home,{slice:i>=2,heart:true})
 update()
}
function choose(next:Partial<Input>){
 guided=false
 input={...input,...next,shock:input.shock&&next.reserve!==undefined}
 step=input.shock?3:!describe(input).burden?0:describe(input).impaired?2:1
 update()
}
function button(parent:string,id:string,name:string,fn:()=>void){
 const b=document.createElement('button')
 b.id=id;b.innerHTML=name;b.onclick=fn;el(parent).append(b)
}
scenes.forEach((s,i)=>button('steps','step'+i,'<span>0'+(i+1)+'</span>'+s,()=>{guided=false;go(i)}))
loads.forEach(load=>button('load',load,load[0].toUpperCase()+load.slice(1),()=>choose({load})))
reserves.forEach(reserve=>button('reserve',reserve,reserve[0].toUpperCase()+reserve.slice(1),()=>choose({reserve})))
btn('back').onclick=()=>go(Math.max(0,step-1))
btn('next').onclick=()=>go(Math.min(3,step+1))
btn('guide').onclick=()=>{
 guided=!guided
 if(guided){view=initial();go(0)}
 else update()
}
btn('compare').onclick=()=>{guided=false;view.compare=!view.compare;update()}
btn('pause').onclick=()=>{const frozen=time;view.paused=!view.paused;update();time=frozen;paint()}
btn('reset').onclick=()=>{guided=false;view=initial();go(0)}
for(const id of ['slice','whole'])btn(id).onclick=()=>{Object.assign(view,home,{slice:id==='slice',heart:true});draw()}
for(const id of ['heart','vessels','flow'] as const)check(id).onchange=()=>{
 view[id]=check(id).checked
 if(!view.heart&&!view.vessels)view[id==='heart'?'vessels':'heart']=true
 draw()
}
btn('home').onclick=()=>{Object.assign(view,home);draw()}
btn('left').onclick=()=>drag(-.35,0)
btn('right').onclick=()=>drag(.35,0)
btn('minus').onclick=()=>{view.zoom=Math.max(.8,view.zoom-.2);draw()}
btn('plus').onclick=()=>{view.zoom=Math.min(2,view.zoom+.2);draw()}
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowRight')btn('next').click()
 if(e.key==='ArrowLeft')btn('back').click()
})
reduced.onchange=()=>{if(reduced.matches){view.paused=true;update()}}
document.querySelector<HTMLAnchorElement>('a[href="#metodo"]')!.onclick=()=>{(el('metodo') as HTMLDetailsElement).open=true}
update()
