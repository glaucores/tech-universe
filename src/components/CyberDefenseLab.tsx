import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Stars } from "@react-three/drei";
import * as THREE from "three";
import { ArrowLeft, ShieldAlert, ShieldCheck, Activity, Server, Search, CircleDot, Terminal, CheckCircle2, XCircle, RotateCcw, Eye, Radio } from "lucide-react";

type EventItem={time:string;source:string;event:string;severity:"HIGH"|"MEDIUM"|"INFO";detail:string};
const events:EventItem[]=[
 {time:"09:41:08",source:"AUTH-GW-01",event:"Multiple failed sign-ins",severity:"HIGH",detail:"12 failed sign-in attempts for admin@northstar.test from 198.51.100.24 within 90 seconds."},
 {time:"09:42:16",source:"WEB-EDGE-02",event:"Unusual request pattern",severity:"MEDIUM",detail:"A burst of requests targeted the demo login endpoint. No data was accessed."},
 {time:"09:43:02",source:"FILE-SRV-01",event:"Normal backup completed",severity:"INFO",detail:"Scheduled backup completed successfully. No unusual activity detected."}
];
const choices=["Block the source in the simulated edge firewall","Disable every employee account","Ignore the alert and close the incident"];
const stations=[
 {id:"gateway",name:"AUTH GATEWAY",code:"AUTH-GW-01",position:[-4,0,-1] as [number,number,number],color:"#ff5577",description:"Authentication service. It recorded twelve failed sign-in attempts against the privileged demo account."},
 {id:"firewall",name:"EDGE FIREWALL",code:"EDGE-FW-01",position:[0,0,-3] as [number,number,number],color:"#ff9b70",description:"Network boundary control. This is where the simulated source can be blocked without disabling every account."},
 {id:"app",name:"APP SERVER",code:"APP-01",position:[4,0,-1] as [number,number,number],color:"#54d8c5",description:"Application server. The available evidence shows no successful access and no data exposure."},
 {id:"soc",name:"SOC CONSOLE",code:"MISSION CONTROL",position:[0,0,2] as [number,number,number],color:"#8c9cff",description:"Mission console. Review the event timeline, compare evidence and choose a proportionate response."}
];
function SecurityStation({item,onInspect,active}:{item:typeof stations[number];onInspect:(id:string)=>void;active:boolean}){
 const color=item.color;
 return <group position={item.position} onClick={(e)=>{e.stopPropagation();onInspect(item.id);}}>
  <mesh position={[0,.72,0]} castShadow><boxGeometry args={[1.15,1.42,.8]}/><meshStandardMaterial color="#101c2e" metalness={.75} roughness={.28}/></mesh>
  <mesh position={[0,.85,.415]}><boxGeometry args={[.88,.75,.025]}/><meshBasicMaterial color="#071321"/></mesh>
  <mesh position={[0,.88,.44]}><planeGeometry args={[.72,.56]}/><meshBasicMaterial color={color} transparent opacity={.22}/></mesh>
  <mesh position={[0,.88,.46]}><ringGeometry args={[.19,.22,32]}/><meshBasicMaterial color={color}/></mesh>
  <mesh position={[0,1.48,0]}><boxGeometry args={[1.25,.06,.9]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={active?2.2:.45}/></mesh>
  <pointLight position={[0,1.7,.3]} color={color} intensity={active?1.5:.55} distance={3}/>
  <Html position={[0,1.85,0]} center distanceFactor={10}><button className="security-node-label" onClick={(e)=>{e.stopPropagation();onInspect(item.id);}}>{item.name}<span>{item.code}</span></button></Html>
  {active&&<mesh position={[0,.06,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.82,.9,48]}/><meshBasicMaterial color={color} transparent opacity={.85}/></mesh>}
 </group>;
}
function SecurityAvatar({onInspect}:{onInspect:(id:string)=>void}){
 const root=useRef<THREE.Group>(null),leftLeg=useRef<THREE.Group>(null),rightLeg=useRef<THREE.Group>(null),leftArm=useRef<THREE.Group>(null),rightArm=useRef<THREE.Group>(null);
 const position=useRef(new THREE.Vector3(0,0,5)),keys=useRef(new Set<string>()),{camera,gl}=useThree(),yaw=useRef(0),pitch=useRef(.35),drag=useRef(false),last=useRef({x:0,y:0}),lastNear=useRef("");
 useEffect(()=>{const down=(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","e"].includes(k)){const target=e.target as HTMLElement|null;if(target?.tagName!=="INPUT"&&target?.tagName!=="TEXTAREA")e.preventDefault();}keys.current.add(k);if(k==="e"){const nearest=stations.map(s=>({s,d:position.current.distanceTo(new THREE.Vector3(s.position[0],0,s.position[2]))})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<2.1)onInspect(nearest.s.id);}};const up=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());window.addEventListener("keydown",down);window.addEventListener("keyup",up);return()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);};},[onInspect]);
 useEffect(()=>{const el=gl.domElement;const down=(e:PointerEvent)=>{if(e.button!==0)return;drag.current=true;last.current={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);};const move=(e:PointerEvent)=>{if(!drag.current)return;const dx=e.clientX-last.current.x,dy=e.clientY-last.current.y;last.current={x:e.clientX,y:e.clientY};yaw.current-=dx*.006;pitch.current=THREE.MathUtils.clamp(pitch.current+dy*.004,-.05,1);};const up=()=>{drag.current=false;};el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);return()=>{el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);};},[gl]);
 useFrame((_,delta)=>{if(!root.current)return;const dir=new THREE.Vector3(Number(keys.current.has("d")||keys.current.has("arrowright"))-Number(keys.current.has("a")||keys.current.has("arrowleft")),0,Number(keys.current.has("s")||keys.current.has("arrowdown"))-Number(keys.current.has("w")||keys.current.has("arrowup")));const moving=dir.lengthSq()>0;if(moving){dir.normalize();position.current.addScaledVector(dir,Math.min(delta,.05)*3);position.current.x=THREE.MathUtils.clamp(position.current.x,-6,6);position.current.z=THREE.MathUtils.clamp(position.current.z,-5,7);root.current.rotation.y=Math.atan2(dir.x,dir.z);}root.current.position.copy(position.current);const swing=moving?Math.sin(performance.now()*.012)*.55:0;if(leftLeg.current)leftLeg.current.rotation.x=swing;if(rightLeg.current)rightLeg.current.rotation.x=-swing;if(leftArm.current)leftArm.current.rotation.x=-swing;if(rightArm.current)rightArm.current.rotation.x=swing;const d=8,h=d*Math.cos(pitch.current);const target=new THREE.Vector3(position.current.x+Math.sin(yaw.current)*h,position.current.y+1.5+Math.sin(pitch.current)*d,position.current.z+Math.cos(yaw.current)*h);camera.position.lerp(target,1-Math.exp(-4*delta));camera.lookAt(position.current.x,1,position.current.z-1);const nearest=stations.map(s=>({s,d:position.current.distanceTo(new THREE.Vector3(s.position[0],0,s.position[2]))})).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<2.1){if(lastNear.current!==nearest.s.id)lastNear.current=nearest.s.id;}else lastNear.current="";});
 return <group ref={root} position={[0,0,5]}>
  <mesh position={[0,1,0]} castShadow><capsuleGeometry args={[.25,.55,6,12]}/><meshStandardMaterial color="#132c45" metalness={.8} roughness={.22}/></mesh>
  <mesh position={[0,1.52,0]}><sphereGeometry args={[.21,20,20]}/><meshStandardMaterial color="#1c3958" metalness={.7}/></mesh>
  <mesh position={[0,1.52,.19]}><boxGeometry args={[.23,.04,.025]}/><meshBasicMaterial color="#65ffe4"/></mesh>
  {[leftArm,rightArm].map((r,i)=><group key={i} ref={r} position={[i===0?-.32:.32,1.2,0]}><mesh position={[0,-.25,0]}><capsuleGeometry args={[.08,.35,5,8]}/><meshStandardMaterial color="#1b3551" metalness={.7}/></mesh></group>)}
  {[leftLeg,rightLeg].map((r,i)=><group key={i} ref={r} position={[i===0?-.13:.13,.62,0]}><mesh position={[0,-.25,0]}><capsuleGeometry args={[.1,.38,5,8]}/><meshStandardMaterial color="#1b3551" metalness={.7}/></mesh></group>)}
  <pointLight position={[0,1.5,.25]} color="#65ffe4" intensity={1} distance={3}/>
 </group>;
}
function SocRoom({onInspect,selected}:{onInspect:(id:string)=>void;selected:string|null}){
 return <group>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.12,0]} receiveShadow><planeGeometry args={[24,24]}/><meshStandardMaterial color="#050c17" metalness={.5} roughness={.5}/></mesh>
  <gridHelper args={[24,48,"#16465d","#10263b"]} position={[0,-.105,0]}/>
  <mesh position={[0,3,-7]}><boxGeometry args={[18,6,.25]}/><meshStandardMaterial color="#091728" metalness={.65} roughness={.3}/></mesh>
  <mesh position={[-8,2,0]}><boxGeometry args={[.25,4,14]}/><meshStandardMaterial color="#0b1a2a"/></mesh>
  <mesh position={[8,2,0]}><boxGeometry args={[.25,4,14]}/><meshStandardMaterial color="#0b1a2a"/></mesh>
  {[-6,-3,0,3,6].map(x=><mesh key={x} position={[x,2.1,-6.84]}><boxGeometry args={[.06,3.8,.04]}/><meshBasicMaterial color="#1b5871"/></mesh>)}
  <mesh position={[0,4.2,-6.8]}><boxGeometry args={[5,.06,.04]}/><meshBasicMaterial color="#ff5577"/></mesh>
  <Html position={[0,4.65,-6.7]} center><div className="soc-wall-title">NORTHSTAR SECURITY OPERATIONS CENTER</div></Html>
  {stations.map(s=><SecurityStation key={s.id} item={s} onInspect={onInspect} active={selected===s.id}/>)}
  <mesh position={[0,.2,0]}><cylinderGeometry args={[1.15,1.35,.35,48]}/><meshStandardMaterial color="#10253a" metalness={.85} roughness={.22}/></mesh>
  <mesh position={[0,.42,0]}><cylinderGeometry args={[.95,.95,.08,48]}/><meshBasicMaterial color="#ff5577" transparent opacity={.2}/></mesh>
  <pointLight position={[0,3,0]} color="#245c8b" intensity={1.8} distance={18}/>
  <pointLight position={[0,2,-5]} color="#ff5577" intensity={1.1} distance={10}/>
 </group>;
}
export default function CyberDefenseLab({onBack}:{onBack:()=>void}){
 const [selected,setSelected]=useState<number|null>(null),[resolved,setResolved]=useState(false),[showLogs,setShowLogs]=useState(false),[inspected,setInspected]=useState<string|null>(null);
 const correct=selected===0,station=stations.find(s=>s.id===inspected);
 return <div className="lab-view cyber-view">
  <div className="lab-topline"><button className="back-button" onClick={onBack}><ArrowLeft size={13}/> BACK TO UNIVERSE</button><span className="lab-breadcrumb">/ CYBER DEFENSE LAB / MISSION 001</span><span className="read-only"><ShieldCheck size={12}/> ISOLATED SIMULATION</span></div>
  <div className="lab-heading"><div><div className="eyebrow"><ShieldAlert size={13}/> SECURITY OPERATIONS CENTER</div><h1>Cyber <span>Defense Lab.</span></h1><p>Explore the SOC in 3D, inspect its systems and investigate the security alert.</p></div><div className="lab-stat"><strong>001</strong><span>ACTIVE MISSION</span></div></div>
  <section className="cyber-world-panel">
   <div className="cyber-world-head"><span><Radio size={13}/> NORTHSTAR SOC · 3D OPERATIONS FLOOR</span><small>LIVE SIMULATION · NO PRODUCTION CONNECTION</small></div>
   <div className="cyber-world-canvas"><Canvas camera={{position:[0,5,12],fov:48}} shadows><color attach="background" args={["#030914"]}/><fog attach="fog" args={["#030914",15,34]}/><ambientLight intensity={.55}/><directionalLight position={[5,9,5]} intensity={1.2} castShadow/><Stars radius={65} depth={35} count={900} factor={2} fade speed={.4}/><SocRoom onInspect={setInspected} selected={inspected}/><SecurityAvatar onInspect={setInspected}/></Canvas>
    <div className="cyber-avatar-help"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> MOVE <span>•</span> DRAG TO LOOK <span>•</span> <kbd>E</kbd> INSPECT NEARBY CONSOLE</div>
    {station&&<div className="cyber-inspection"><button onClick={()=>setInspected(null)}>×</button><small>COMPONENT INSPECTOR · {station.code}</small><strong>{station.name}</strong><p>{station.description}</p><span>SIMULATED COMPONENT · READ ONLY</span></div>}
   </div>
   <div className="cyber-world-foot"><span><i/> AVATAR ONLINE</span><span>4 INTERACTIVE SYSTEMS</span><span>MISSION 001</span></div>
  </section>
  <div className="cyber-mission-banner"><div className="cyber-mission-icon"><ShieldAlert size={22}/></div><div><small>MISSION 001 · AUTHENTICATION ANOMALY</small><strong>Suspicious sign-in activity detected</strong><p>Northstar Demo detected repeated failed sign-ins against a privileged account.</p></div><span className="severity-pill">HIGH PRIORITY</span></div>
  <div className="cyber-grid">
   <section className="cyber-panel"><div className="cyber-panel-head"><span><Activity size={14}/> SECURITY OVERVIEW</span><small>SIMULATED TELEMETRY</small></div><div className="cyber-metrics"><div><small>FAILED SIGN-INS</small><strong>12</strong><span className="metric-warn">↑ unusual</span></div><div><small>ASSETS MONITORED</small><strong>04</strong><span>All online</span></div><div><small>DATA EXPOSURE</small><strong>0</strong><span className="metric-safe">No evidence</span></div></div><div className="cyber-panel-foot"><span className="online-dot"/> DEMO NETWORK HEALTHY <span>·</span> NO PRODUCTION CONNECTION</div></section>
   <section className="cyber-panel"><div className="cyber-panel-head"><span><Terminal size={14}/> EVENT TIMELINE</span><button className="cyber-text-button" onClick={()=>setShowLogs(!showLogs)}>{showLogs?"HIDE DETAILS":"VIEW DETAILS"}</button></div><div className="event-list">{events.map(e=><div className="event-row" key={e.time}><span className="event-time">{e.time}</span><span className={"event-dot "+e.severity.toLowerCase()}/><div><b>{e.event}</b><small>{e.source}</small>{showLogs&&<p>{e.detail}</p>}</div><em className={"event-severity "+e.severity.toLowerCase()}>{e.severity}</em></div>)}</div></section>
  </div>
  <section className="cyber-panel investigation-panel"><div className="cyber-panel-head"><span><Search size={14}/> INCIDENT RESPONSE · WHAT SHOULD YOU DO?</span><small>CHOOSE ONE RESPONSE</small></div><p className="investigation-copy">The alert shows repeated failed sign-ins against a privileged account. There is no evidence of a successful login. What is the most proportionate first response?</p><div className="response-options">{choices.map((c,i)=><button key={c} className={selected===i?"chosen":""} disabled={resolved} onClick={()=>setSelected(i)}><span>{String(i+1).padStart(2,"0")}</span>{c}<CircleDot size={15}/></button>)}</div><div className="cyber-actions">{resolved?<><div className={correct?"mission-feedback success":"mission-feedback error"}>{correct?<CheckCircle2 size={16}/>:<XCircle size={16}/>} {correct?"Good response. The simulated source is contained while the rest of the environment remains available.":"Not the best first response. Review the evidence and try again."}</div><button className="cyber-reset" onClick={()=>{setResolved(false);setSelected(null);}}><RotateCcw size={13}/> TRY AGAIN</button></>:<button className="cyber-run" disabled={selected===null} onClick={()=>setResolved(true)}>EXECUTE RESPONSE <ArrowLeft size={13}/></button>}</div></section>
  <div className="cyber-disclaimer"><ShieldCheck size={13}/> Training environment only. All events, addresses, systems and actions are fictional simulations. No real network traffic is generated.</div>
 </div>;
}
