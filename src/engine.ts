import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'

const loader=new GLTFLoader()
async function model(file:string, slice:boolean){
 const {scene}=await loader.loadAsync('./'+file+'.glb')
 if(slice){
  for(const part of [...scene.children]) if(!part.name.startsWith('Ventr')) scene.remove(part)
  scene.rotation.x=Math.PI/2
 }
 scene.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  o.material.side=T.DoubleSide
  o.material.roughness=.48
 })
 // Use a common pivot when comparing the two sections.
 if(slice)scene.position.z=1.35
 return scene
}
let sources:Promise<T.Group[]>|undefined
export interface View {yaw:number; pitch:number; zoom:number; slice:boolean; heart:boolean; vessels:boolean; impaired:boolean; intermediate:boolean}
export async function create(canvas:HTMLCanvasElement){
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!context)throw Error('WebGL no disponible')
 sources??=Promise.all([model('corazon',false),model('corte0',true),model('corte1',true),model('medio',true)])
 const [full,normal,loaded,mid]=(await sources).map(item=>item.clone())
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,60),pivot=new T.Group()
 camera.position.z=15
 scene.add(pivot,new T.HemisphereLight(0xffe6d3,0x697895,1.1))
 pivot.add(full,normal,loaded,mid)
 function light(color:number,power:number,x:number,y:number,z:number){
  const sun=new T.DirectionalLight(color,power)
  sun.position.set(x,y,z);scene.add(sun)
 }
 light(0xffe2d4,2.4,-3,4,5)
 light(0xc0e2ff,.94,5,-2,3)
 light(0xffd5b9,3,2,4,-3)
 // Widen the right free wall and its surface vessels together, keeping the roots fixed.
 for(const group of full.children){
  if(group.name.startsWith('Grandes'))continue
  group.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   const geom=o.geometry=o.geometry.clone()
   const beat=geom.getAttribute('position').clone()
   const p=geom.getAttribute('position').clone()
   for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i)
    const w=T.MathUtils.smoothstep(-x,-.15,1.9)*T.MathUtils.smoothstep(-y,-.6,.6)
    p.setX(i,x-.36*w)
    // Reuse the apex and wall contraction from the Blender exterior.
    const f=.102*T.MathUtils.clamp((1.6-y)/1.9,0,1)
    beat.setXYZ(i,x-f*(x-.16+.16*y),y+f*(.67-y)*.77,beat.getZ(i)*(1-f))
   }
   geom.morphAttributes.position=[p,beat]
   o.updateMorphTargets()
  })
 }
 let width=0
 return function draw(v:View,progress:number,frame:number){
  const size=canvas.parentElement!.clientWidth
  if(!size)return
  if(width!==size){renderer.setSize(size,size,false);width=size}
  const r=(v.slice?2.54:3.37)/v.zoom
  Object.assign(camera,{left:-r,right:r,top:r,bottom:-r})
  camera.updateProjectionMatrix()
  pivot.rotation.set(v.pitch,v.yaw,0,'YXZ')
  full.visible=!v.slice
  normal.visible=v.slice&&v.heart&&!v.impaired&&!v.intermediate
  mid.visible=v.slice&&v.heart&&v.intermediate
  loaded.visible=v.slice&&v.heart&&v.impaired
  for(const part of full.children)part.visible=part.name.startsWith('Grandes')?v.vessels:v.heart
  full.traverse(o=>{if(o instanceof T.Mesh&&o.morphTargetInfluences){
   o.morphTargetInfluences[0]=progress
   o.morphTargetInfluences[1]=(.5-.5*Math.cos(frame*Math.PI/9))**1.65*(1-.38*progress)
  }})
  renderer.render(scene,camera)
 }
}
