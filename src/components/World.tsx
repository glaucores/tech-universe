import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Stars } from "@react-three/drei";
import * as THREE from "three";

type PortalConfig = { id:string; position:[number,number,number]; color:string; label:string; enabled:boolean };
const portals:PortalConfig[]=[{id:"orderflow",position:[0,0,-3.2],color:"#7b5cff",label:"ORDER FLOW LAB",enabled:true},{id:"cyber",position:[3.5,0,-5.5],color:"#ff5577",label:"CYBER DEFENSE LAB",enabled:true},{id:"vibe",position:[-3.5,0,-5.5],color:"#35e6c5",label:"VIBE CODING STUDIO",enabled:true}];

function Portal({config,onEnter}:{config:PortalConfig;onEnter:()=>void}) {
 const {color,label,position}=config;
 return <group position={position}>
  <mesh position={[0,1.15,0]}><torusGeometry args={[0.9,0.065,16,96]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={3}/></mesh>
  <mesh position={[0,1.15,-0.045]}><circleGeometry args={[0.82,64]}/><meshBasicMaterial color={color} transparent opacity={0.22}/></mesh>
  <mesh position={[0,0.1,0]}><cylinderGeometry args={[1.02,1.02,0.14,48]}/><meshStandardMaterial color="#111a35" metalness={0.8} roughness={0.2}/></mesh>
  <pointLight position={[0,1.2,0.5]} color={color} intensity={3} distance={6}/>
  <Html position={[0,2.35,0]} center distanceFactor={8}><button className="portal-label" onClick={onEnter}>{label}<span>ENTER THE STUDIO ↗</span></button></Html>
 </group>;
}
function TronDistrict(){
 const towers=Array.from({length:22},(_,i)=>({x:(i%2?1:-1)*(5.5+Math.floor(i/2)*2.3),z:-10+(i%5)*4.7,h:2.5+(i%4)*1.7,color:i%3===0?"#7b5cff":"#20dfff"}));
 return <group>
  <gridHelper args={[80,80,"#176c91","#102b4b"]} position={[0,-0.06,0]}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.1,0]}><planeGeometry args={[100,100]}/><meshStandardMaterial color="#030711" metalness={0.65} roughness={0.4}/></mesh>
  {[-4,-2,0,2,4].map(x=><mesh key={x} position={[x,0.005,-8]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.025,45]}/><meshBasicMaterial color="#0b9ac4"/></mesh>)}
  {[-12,-8,-4,0,4,8,12].map(z=><mesh key={z} position={[0,0.006,z]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[28,0.025]}/><meshBasicMaterial color="#0b6388"/></mesh>)}
  {towers.map((t,i)=><group key={i} position={[t.x,t.h/2,t.z]}>
   <mesh><boxGeometry args={[1.15,t.h,1.15]}/><meshStandardMaterial color="#081326" metalness={0.85} roughness={0.25}/></mesh>
   <mesh position={[0,0,0.59]}><boxGeometry args={[0.78,t.h*0.82,0.025]}/><meshBasicMaterial color={t.color} transparent opacity={0.72}/></mesh>
   <mesh position={[0,t.h/2+0.015,0]}><boxGeometry args={[1.25,0.035,1.25]}/><meshBasicMaterial color={t.color}/></mesh>
   <pointLight position={[0,0,0]} color={t.color} intensity={0.5} distance={4}/>
  </group>)}
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.015,-3.2]}><ringGeometry args={[1.25,1.32,64]}/><meshBasicMaterial color="#8b5cff"/></mesh> 
  <mesh rotation={[-Math.PI/2,0,0]} position={[3.5,0.016,-5.5]}><ringGeometry args={[1.25,1.32,64]}/><meshBasicMaterial color="#ff5577"/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[-3.5,0.016,-5.5]}><ringGeometry args={[1.25,1.32,64]}/><meshBasicMaterial color="#35e6c5"/></mesh>
 </group>;
}
function Avatar({onNearbyChange,onEnter}:{onNearbyChange:(p:PortalConfig|null)=>void;onEnter:(id:string)=>void}){
 const group=useRef<THREE.Group>(null),leftArm=useRef<THREE.Group>(null),rightArm=useRef<THREE.Group>(null),leftLeg=useRef<THREE.Group>(null),rightLeg=useRef<THREE.Group>(null);
 const position=useRef(new THREE.Vector3(0,0,1.6)),keys=useRef(new Set<string>()),{camera,gl}=useThree(),cameraTarget=useRef(new THREE.Vector3()),lastNearby=useRef<string|null>(null),yaw=useRef(0),pitch=useRef(0.38),dragging=useRef(false),lastPointer=useRef({x:0,y:0});
 useEffect(()=>{const down=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","e"].includes(k)){const t=e.target as HTMLElement|null;if(t?.tagName!=="TEXTAREA"&&t?.tagName!=="INPUT")e.preventDefault();}keys.current.add(k);if(k==="e"){const p=portals.find(v=>v.enabled&&position.current.distanceTo(new THREE.Vector3(v.position[0],0,v.position[2]))<1.9);if(p)onEnter(p.id);}};const up=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());window.addEventListener("keydown",down);window.addEventListener("keyup",up);return()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);};},[onEnter]);
 useEffect(()=>{const el=gl.domElement;const down=(e:PointerEvent)=>{if(e.button!==0)return;dragging.current=true;lastPointer.current={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);el.style.cursor="grabbing";};const move=(e:PointerEvent)=>{if(!dragging.current)return;const dx=e.clientX-lastPointer.current.x,dy=e.clientY-lastPointer.current.y;lastPointer.current={x:e.clientX,y:e.clientY};yaw.current-=dx*0.006;pitch.current=THREE.MathUtils.clamp(pitch.current+dy*0.004,-0.05,1.05);};const up=()=>{dragging.current=false;el.style.cursor="grab";};const menu=(e:Event)=>e.preventDefault();el.style.cursor="grab";el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("contextmenu",menu);return()=>{el.style.cursor="";el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);el.removeEventListener("contextmenu",menu);};},[gl]);
 useFrame((_,delta)=>{if(!group.current)return;const dir=new THREE.Vector3(Number(keys.current.has("d")||keys.current.has("arrowright"))-Number(keys.current.has("a")||keys.current.has("arrowleft")),0,Number(keys.current.has("s")||keys.current.has("arrowdown"))-Number(keys.current.has("w")||keys.current.has("arrowup")));const moving=dir.lengthSq()>0;if(moving){dir.normalize();position.current.addScaledVector(dir,Math.min(delta,0.05)*3.2);position.current.x=THREE.MathUtils.clamp(position.current.x,-9,9);position.current.z=THREE.MathUtils.clamp(position.current.z,-8,8);group.current.rotation.y=Math.atan2(dir.x,dir.z);}group.current.position.copy(position.current);const near=portals.find(p=>position.current.distanceTo(new THREE.Vector3(p.position[0],0,p.position[2]))<2.1)??null;if((near?.id??null)!==lastNearby.current){lastNearby.current=near?.id??null;onNearbyChange(near);}const swing=moving?Math.sin(performance.now()*0.012)*0.58:0;if(leftArm.current)leftArm.current.rotation.x=swing;if(rightArm.current)rightArm.current.rotation.x=-swing;if(leftLeg.current)leftLeg.current.rotation.x=-swing;if(rightLeg.current)rightLeg.current.rotation.x=swing;const d=7,h=d*Math.cos(pitch.current);cameraTarget.current.set(position.current.x+Math.sin(yaw.current)*h,position.current.y+1.1+Math.sin(pitch.current)*d,position.current.z+Math.cos(yaw.current)*h);camera.position.lerp(cameraTarget.current,1-Math.exp(-5*delta));camera.lookAt(position.current.x,position.current.y+1.05,position.current.z);});
 return <group ref={group} position={[0,0,1.6]}>
  <mesh position={[0,0.98,0]} castShadow><capsuleGeometry args={[0.27,0.55,6,12]}/><meshStandardMaterial color="#111d35" metalness={0.8} roughness={0.22}/></mesh>
  <mesh position={[0,1.48,0]}><sphereGeometry args={[0.22,24,24]}/><meshStandardMaterial color="#182c4a" metalness={0.65}/></mesh>
  <mesh position={[0,1.49,0.195]}><boxGeometry args={[0.25,0.045,0.035]}/><meshBasicMaterial color="#5fffea"/></mesh>
  <mesh position={[0,1.12,0.276]}><boxGeometry args={[0.3,0.035,0.025]}/><meshBasicMaterial color="#25dfff"/></mesh>
  {[leftArm,rightArm].map((r,i)=><group key={i} ref={r} position={[i===0?-0.34:0.34,1.2,0]}><mesh position={[0,-0.25,0]} castShadow><capsuleGeometry args={[0.095,0.34,5,10]}/><meshStandardMaterial color="#182b49" metalness={0.7}/></mesh><mesh position={[0,-0.47,0]}><sphereGeometry args={[0.09,12,12]}/><meshBasicMaterial color="#58f5e5"/></mesh></group>)}
  {[leftLeg,rightLeg].map((r,i)=><group key={i} ref={r} position={[i===0?-0.14:0.14,0.62,0]}><mesh position={[0,-0.27,0]} castShadow><capsuleGeometry args={[0.115,0.38,5,10]}/><meshStandardMaterial color="#182b49" metalness={0.75}/></mesh><mesh position={[0,-0.51,0.08]}><boxGeometry args={[0.2,0.12,0.34]}/><meshStandardMaterial color="#101a30" metalness={0.8}/></mesh><mesh position={[0,-0.48,0.245]}><boxGeometry args={[0.15,0.025,0.025]}/><meshBasicMaterial color="#20dfff"/></mesh></group>)}
  <pointLight position={[0,1.45,0.3]} color="#5fffea" intensity={1.2} distance={3}/>
 </group>;
}
export default function World({onEnterFlow,onEnterSecurity,onEnterVibe}:{onEnterFlow:()=>void;onEnterSecurity:()=>void;onEnterVibe:()=>void}){
 const [nearby,setNearby]=useState<PortalConfig|null>(null);
 return <div className="world-canvas"><Canvas camera={{position:[0,3.7,8.1],fov:48}} shadows><color attach="background" args={["#02050d"]}/><fog attach="fog" args={["#02050d",15,48]}/><ambientLight intensity={0.45}/><directionalLight position={[5,10,4]} intensity={1.1} castShadow/><Stars radius={90} depth={55} count={2200} factor={2.2} saturation={0.8} fade speed={0.8}/><TronDistrict/>{portals.map((portal)=><Portal key={portal.id} config={portal} onEnter={()=>portal.id==="cyber"?onEnterSecurity():portal.id==="vibe"?onEnterVibe():onEnterFlow()}/>)}<Avatar onNearbyChange={setNearby} onEnter={(id)=>id==="cyber"?onEnterSecurity():id==="vibe"?onEnterVibe():onEnterFlow()}/></Canvas><div className="movement-hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> MOVE <span>•</span> DRAG MOUSE TO ROTATE CAMERA <span>•</span> <kbd>E</kbd> OPEN PORTAL</div>{nearby&&<div className="nearby-prompt"><strong>{nearby.label}</strong><span>Press E to enter portal</span></div>}</div>;
}
