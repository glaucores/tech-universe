import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ArrowLeft, Play, Pause, StepForward, RotateCcw, Terminal, Cpu, CircuitBoard, Activity, Code2, Network, Monitor } from "lucide-react";
import * as THREE from "three";

const connections = [
 {from:"API GATEWAY",to:"INVENTORY SERVICE",label:"POST /inventory/check",payload:"order.items · SKU-8842 · quantity: 2",response:"available: true · reservation: INV-7781",purpose:"Confirms that every requested item is available before the order can proceed."},
 {from:"INVENTORY SERVICE",to:"PAYMENT MODULE",label:"POST /payments/authorize",payload:"order.total · currency: EUR · orderId: TU-2048",response:"authorized: true · authorization: PAY-3910",purpose:"Passes the validated order total to the payment module for simulated authorization."},
 {from:"PAYMENT MODULE",to:"SHIPPING SERVICE",label:"POST /shipping/label",payload:"orderId · deliveryAddress · parcelLines",response:"labelId: SHP-2048 · status: created",purpose:"Hands the paid order to shipping so a simulated delivery label can be prepared."}
];

const stages = [
 {name:"Validate order",short:"INPUT GATE",code:"if (!order.id || !order.items.length) throw Error('Invalid order');",detail:"The API receives the order and checks its identifier, item list and required fields before allowing the process to continue.",component:"API GATEWAY",x:-4.2},
 {name:"Check inventory",short:"STOCK BUS",code:"const available = inventory.hasAll(order.items);",detail:"The inventory service checks product availability. If an item is missing, the flow stops here and payment is never requested.",component:"INVENTORY SERVICE",x:-1.4},
 {name:"Process payment",short:"PAYMENT CORE",code:"const payment = await payments.authorize(order.total);",detail:"The payment module requests authorization for the order total. This is simulated; no bank or payment provider is contacted.",component:"PAYMENT MODULE",x:1.4},
 {name:"Prepare shipment",short:"OUTPUT PORT",code:"const shipment = shipping.createLabel(order);",detail:"The shipping module creates a simulated shipment object and label, then returns the completed result to the caller.",component:"SHIPPING SERVICE",x:4.2}
];

function ProjectAvatar({onInspect}:{onInspect:(index:number)=>void}) {
 const root=useRef<THREE.Group>(null),leftLeg=useRef<THREE.Group>(null),rightLeg=useRef<THREE.Group>(null);
 const keys=useRef(new Set<string>()),position=useRef(new THREE.Vector3(-5.1,0,2.1));
 const {camera}=useThree();
 useEffect(()=>{
  const down=(event:KeyboardEvent)=>{const key=event.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","e"].includes(key)){const target=event.target as HTMLElement|null;if(target?.tagName!=="INPUT"&&target?.tagName!=="TEXTAREA")event.preventDefault();}keys.current.add(key);};
  const up=(event:KeyboardEvent)=>keys.current.delete(event.key.toLowerCase());
  window.addEventListener("keydown",down);window.addEventListener("keyup",up);
  return()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);};
 },[]);
 useFrame((_,delta)=>{
  if(!root.current)return;
  const direction=new THREE.Vector3(Number(keys.current.has("d")||keys.current.has("arrowright"))-Number(keys.current.has("a")||keys.current.has("arrowleft")),0,Number(keys.current.has("s")||keys.current.has("arrowdown"))-Number(keys.current.has("w")||keys.current.has("arrowup")));
  const moving=direction.lengthSq()>0;
  if(moving){direction.normalize();position.current.addScaledVector(direction,Math.min(delta,.05)*3.1);position.current.x=THREE.MathUtils.clamp(position.current.x,-6,5.5);position.current.z=THREE.MathUtils.clamp(position.current.z,-2.8,3.2);root.current.rotation.y=Math.atan2(direction.x,direction.z);}
  root.current.position.copy(position.current);
  const swing=moving?Math.sin(performance.now()*.012)*.5:0;
  if(leftLeg.current)leftLeg.current.rotation.x=swing;if(rightLeg.current)rightLeg.current.rotation.x=-swing;
  if(keys.current.has("e")){keys.current.delete("e");let nearest=-1,distance=1.65;stages.forEach((stage,index)=>{const d=position.current.distanceTo(new THREE.Vector3(stage.x,0,0));if(d<distance){distance=d;nearest=index;}});if(nearest>=0)onInspect(nearest);}
  const target=new THREE.Vector3(position.current.x,position.current.y+3.8,position.current.z+7.5);
  camera.position.lerp(target,1-Math.exp(-4*delta));camera.lookAt(position.current.x,0.7,position.current.z-1.2);
 });
 return <group ref={root} position={[-5.1,0,2.1]}>
  <mesh position={[0,1.02,0]} castShadow><capsuleGeometry args={[.22,.48,5,10]}/><meshStandardMaterial color="#152b45" metalness={.8} roughness={.25}/></mesh>
  <mesh position={[0,1.5,0]}><sphereGeometry args={[.19,20,20]}/><meshStandardMaterial color="#1b3555" metalness={.7}/></mesh>
  <mesh position={[0,1.51,.17]}><boxGeometry args={[.2,.035,.025]}/><meshBasicMaterial color="#65f5e3"/></mesh>
  {[-1,1].map(side=><mesh key={side} position={[side*.29,1.02,0]} rotation={[0,0,side*.12]}><capsuleGeometry args={[.075,.38,5,8]}/><meshStandardMaterial color="#1b3555" metalness={.7}/></mesh>)}
  <group ref={leftLeg} position={[-.13,.62,0]}><mesh position={[0,-.2,0]}><capsuleGeometry args={[.085,.35,5,8]}/><meshStandardMaterial color="#1b3555" metalness={.7}/></mesh></group>
  <group ref={rightLeg} position={[.13,.62,0]}><mesh position={[0,-.2,0]}><capsuleGeometry args={[.085,.35,5,8]}/><meshStandardMaterial color="#1b3555" metalness={.7}/></mesh></group>
  <pointLight position={[0,1.5,.25]} color="#65f5e3" intensity={.7} distance={2.5}/>
 </group>;
}

function Motherboard({step,running,onInspect,showRoutes,showServices,showTrace}:{step:number;running:boolean;onInspect:(index:number)=>void;showRoutes:boolean;showServices:boolean;showTrace:boolean}) {
 const packet=useRef<THREE.Mesh>(null);
 const routes=useMemo(()=>[
  new THREE.CatmullRomCurve3([new THREE.Vector3(-4.2,.22,0),new THREE.Vector3(-3.2,.22,-1.1),new THREE.Vector3(-1.4,.22,-1.1)]),
  new THREE.CatmullRomCurve3([new THREE.Vector3(-1.4,.22,0),new THREE.Vector3(-.5,.22,1.1),new THREE.Vector3(1.4,.22,1.1)]),
  new THREE.CatmullRomCurve3([new THREE.Vector3(1.4,.22,0),new THREE.Vector3(2.5,.22,-1.1),new THREE.Vector3(4.2,.22,-1.1)])
 ],[]);
 useFrame((state)=>{
  if(!packet.current)return;
  const segment=step<0?0:Math.min(step,2);
  const progress=running?(state.clock.elapsedTime*.65)%1:(step<0?0:.98);
  const p=routes[segment].getPoint(progress);
  packet.current.position.set(p.x,p.y+.13,p.z);
 });
 return <>
  <color attach="background" args={["#050b14"]}/>
  <fog attach="fog" args={["#050b14",12,24]}/>
  <ambientLight intensity={1.15}/>
  <directionalLight position={[3,8,5]} intensity={1.8}/>
  <pointLight position={[0,3,0]} color="#43d9c4" intensity={1.5} distance={12}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.18,0]}><planeGeometry args={[12,6]}/><meshStandardMaterial color="#0b1b25" metalness={.35} roughness={.72}/></mesh>
  <gridHelper args={[12,48,"#163b4b","#102b39"]} position={[0,-.16,0]}/>
  {showRoutes&&routes.map((route,i)=><mesh key={i}><tubeGeometry args={[route,48,.035,8,false]}/><meshStandardMaterial color={step>=i?"#4de5c8":"#24546a"} emissive={step>=i?"#20b99f":"#123044"} emissiveIntensity={step>=i?1.8:.6}/></mesh>)}
  {showServices&&stages.map((s,i)=>{
   const active=step===i&&running,complete=step>i||(step===i&&!running&&step===3);
   const color=active?"#62f2d5":complete?"#52c99d":"#46627b";
   return <group key={s.name} position={[s.x,0,0]} onClick={(event)=>{event.stopPropagation();onInspect(i);}} onPointerOver={()=>{document.body.style.cursor="pointer";}} onPointerOut={()=>{document.body.style.cursor="auto";}}>
    <mesh position={[0,.05,0]}><boxGeometry args={[1.45,.28,1.25]}/><meshStandardMaterial color="#142d3c" metalness={.7} roughness={.3}/></mesh>
    <mesh position={[0,.27,0]}><boxGeometry args={[1.05,.22,.85]}/><meshStandardMaterial color={active?"#176b68":complete?"#17483f":"#1c3448"} emissive={color} emissiveIntensity={active?1.4:.35}/></mesh>
    <mesh position={[0,.39,0]}><boxGeometry args={[.62,.035,.48]}/><meshBasicMaterial color={color}/></mesh>
    <pointLight position={[0,.7,0]} color={color} intensity={active?1.2:.25} distance={2.2}/>
   </group>;
  })}
  <group position={[0,0,0]}>
   <mesh position={[0,.03,0]}><boxGeometry args={[1.15,.22,1.05]}/><meshStandardMaterial color="#172d42" metalness={.8} roughness={.25}/></mesh>
   <mesh position={[0,.18,0]}><boxGeometry args={[.78,.16,.7]}/><meshStandardMaterial color="#152238" emissive="#254b69" emissiveIntensity={.5}/></mesh>
   <mesh position={[0,.27,0]}><boxGeometry args={[.52,.025,.44]}/><meshBasicMaterial color="#8b9cff"/></mesh>
   <pointLight position={[0,.8,0]} color="#8296ff" intensity={1.1} distance={3}/>
  </group>
  <group position={[-5.15,0,1.65]} rotation={[0,-.18,0]}>
   <mesh position={[0,1.05,0]}><capsuleGeometry args={[.22,.48,5,10]}/><meshStandardMaterial color="#152b45" metalness={.8} roughness={.25}/></mesh>
   <mesh position={[0,1.52,0]}><sphereGeometry args={[.19,20,20]}/><meshStandardMaterial color="#1b3555" metalness={.7}/></mesh>
   <mesh position={[0,1.53,.17]}><boxGeometry args={[.2,.035,.025]}/><meshBasicMaterial color="#65f5e3"/></mesh>
   <mesh position={[-.29,1.02,0]} rotation={[0,0,-.12]}><capsuleGeometry args={[.075,.38,5,8]}/><meshStandardMaterial color="#1b3555" metalness={.7}/></mesh>
   <mesh position={[.29,1.02,0]} rotation={[0,0,.12]}><capsuleGeometry args={[.075,.38,5,8]}/><meshStandardMaterial color="#1b3555" metalness={.7}/></mesh>
   <mesh position={[-.13,.42,0]}><capsuleGeometry args={[.085,.42,5,8]}/><meshStandardMaterial color="#1b3555" metalness={.7}/></mesh>
   <mesh position={[.13,.42,0]}><capsuleGeometry args={[.085,.42,5,8]}/><meshStandardMaterial color="#1b3555" metalness={.7}/></mesh>
   <pointLight position={[0,1.5,.25]} color="#65f5e3" intensity={.7} distance={2.5}/>
  </group>
  {showTrace&&<mesh ref={packet} position={[-4.2,.4,0]}><octahedronGeometry args={[.16,1]}/><meshStandardMaterial color="#fff0a8" emissive="#ffbd58" emissiveIntensity={2.5}/></mesh>}
 </>;
}

export default function OrderFlowLab({onBack}:{onBack:()=>void}) {
 const [viewMode,setViewMode]=useState<"3d"|"code"|"xray">("3d");
 const [step,setStep]=useState(-1);
 const [selectedStep,setSelectedStep]=useState(0);
 const [selectedConnection,setSelectedConnection]=useState<number|null>(null);\n const [inspectedModule,setInspectedModule]=useState<number|null>(null);\n const [layers,setLayers]=useState({services:true,routes:true,trace:true});
 const nextStep=useRef(0);
 const [status,setStatus]=useState("READY");
 const [error,setError]=useState(false);
 const [logs,setLogs]=useState(["[SYSTEM] Visual execution engine ready.","[INFO] Demo order #TU-2048 loaded.","[TRACE] 4 services mapped to circuit nodes."]);
 const timer=useRef<number|null>(null);
 useEffect(()=>()=>{if(timer.current!==null)window.clearInterval(timer.current)},[]);
 function reset(){
  if(timer.current!==null)window.clearInterval(timer.current);
  timer.current=null;nextStep.current=0;setStep(-1);setSelectedStep(0);setSelectedConnection(null);setStatus("READY");
  setLogs(["[SYSTEM] Circuit reset.","[INFO] Demo order #TU-2048 ready.","[TRACE] Waiting for execution signal."]);
 }
 function processNextStage(){
  const i=nextStep.current;
  if(error&&i===1){
   setStep(1);setSelectedStep(1);setStatus("STOPPED · STOCK ERROR");
   setLogs(v=>[...v,"[01] API GATEWAY · validation passed","[02] INVENTORY SERVICE · lookup started","[ERROR] Item SKU-8842 unavailable.","[TRACE] Circuit interrupted. Payment module was not called."]);
   if(timer.current!==null)window.clearInterval(timer.current);timer.current=null;return;
  }
  const stage=stages[i];
  if(!stage){
   if(timer.current!==null)window.clearInterval(timer.current);
   timer.current=null;setStatus("COMPLETED");
   setLogs(v=>[...v,"[SUCCESS] Shipment object created.","[TRACE] Result returned to caller. Pipeline completed in demo mode."]);
   return;
  }
  setStep(i);setSelectedStep(i);
  const payloads=["order.payload","inventory.available","payment.authorization","shipment.label"];
  setLogs(v=>[...v,"["+String(i+1).padStart(2,"0")+"] "+stage.component+" · "+stage.name+" passed","[TRACE] "+payloads[i]+" updated.","[INSPECTOR] "+stage.component+" selected for inspection."]);
  nextStep.current=i+1;
  if(nextStep.current>=stages.length){
   if(timer.current!==null)window.clearInterval(timer.current);
   timer.current=null;setStatus("COMPLETED");
   setLogs(v=>[...v,"[SUCCESS] Shipment object created.","[TRACE] Result returned to caller. Pipeline completed in demo mode."]);
  }
 }
 function run(){
  if(timer.current!==null)window.clearInterval(timer.current);
  if(status!=="PAUSED"&&status!=="RUNNING"){
   nextStep.current=0;setStep(-1);setSelectedStep(0);
   setLogs(["[SYSTEM] Booting order pipeline...","[TRACE] Order #TU-2048 entered API gateway."]);
  }
  setStatus("RUNNING");
  timer.current=window.setInterval(processNextStage,1250);
 }
 function pause(){
  if(timer.current!==null)window.clearInterval(timer.current);
  timer.current=null;setStatus("PAUSED");
  setLogs(v=>[...v,"[SYSTEM] Execution paused by user."]);
 }
 function stepForward(){
  if(timer.current!==null)window.clearInterval(timer.current);
  timer.current=null;
  if(status!=="PAUSED"&&status!=="RUNNING"&&status!=="READY"){
   nextStep.current=0;setStep(-1);
  }
  setStatus("PAUSED");
  processNextStage();
  setStatus(current=>current==="COMPLETED"||current.startsWith("STOPPED")?current:"PAUSED");
 }
 const active=Math.max(0,Math.min(selectedStep,3));
 const statusClass=status==="RUNNING"?"running":status==="COMPLETED"?"done":status.startsWith("STOPPED")?"error":"";
 return <section className="lab-view orderflow-view">
  <div className="lab-topline"><button className="back-button" onClick={onBack}><ArrowLeft size={13}/> BACK TO YOUR HQ</button><span className="lab-breadcrumb">YOUR HQ / ORDER FLOW / LIVE SIMULATION</span><span className="read-only">LOCAL DEMO</span></div>
  <div className="lab-heading"><div><div className="eyebrow">LAB 02 · SOFTWARE X-RAY</div><h1>Order Flow <span>Simulator</span></h1><p>Explore the internal path of a program as data travels between services.</p></div><div className="lab-stat"><strong>04</strong><span>CONNECTED MODULES</span></div></div>
  <div className="lab-mode-switch" role="tablist" aria-label="Project view">
   <button type="button" role="tab" aria-selected={viewMode==="3d"} className={viewMode==="3d"?"active":""} onClick={()=>setViewMode("3d")}><Monitor size={14}/> 3D UNIVERSE</button>
   <button type="button" role="tab" aria-selected={viewMode==="code"} className={viewMode==="code"?"active":""} onClick={()=>setViewMode("code")}><Code2 size={14}/> CODE</button>
   <button type="button" role="tab" aria-selected={viewMode==="xray"} className={viewMode==="xray"?"active":""} onClick={()=>setViewMode("xray")}><Network size={14}/> X-RAY</button>
  </div>
  <div className="flow-toolbar"><div><i className={"flow-status "+statusClass}/>{status}</div><label className="error-toggle"><input type="checkbox" checked={error} onChange={e=>{setError(e.target.checked);reset()}}/> Simulate stock error</label><button className="reset-button" onClick={reset}><RotateCcw size={13}/> RESET</button>{status==="RUNNING"?<button className="reset-button" onClick={pause}><Pause size={13}/> PAUSE</button>:<button className="reset-button" onClick={run}><Play size={13} fill="currentColor"/> {status==="PAUSED"?"RESUME":"RUN"}</button>}<button className="reset-button" onClick={stepForward} disabled={status==="COMPLETED"||status.startsWith("STOPPED")}><StepForward size={13}/> STEP</button></div>
  {viewMode!=="code"&&<div className={"flow-visual "+(viewMode==="3d"?"wall-view":"xray-view")}>
   <div className="flow-visual-title"><span><CircuitBoard size={13}/> {viewMode==="3d"?"CONTROL WALL · LIVE DATA ROUTE":"X-RAY · SERVICE MAP"}</span><span>ORDER #TU-2048 · SIMULATED SIGNAL</span></div>
   {viewMode==="3d"&&<div className="project-layer-bar"><span>LAYERS</span><button className={layers.services?"selected":""} onClick={()=>setLayers(v=>({...v,services:!v.services}))}>SERVICES</button><button className={layers.routes?"selected":""} onClick={()=>setLayers(v=>({...v,routes:!v.routes}))}>DATA ROUTES</button><button className={layers.trace?"selected":""} onClick={()=>setLayers(v=>({...v,trace:!v.trace}))}>EXECUTION TRACE</button></div>}
   <div className="flow-canvas"><Canvas camera={{position:[-5,4,9],fov:48}} dpr={[1,1.5]} gl={{antialias:true,alpha:false}} fallback={<div className="canvas-fallback">3D rendering is unavailable in this browser. The execution trace below remains available.</div>}><Motherboard step={step} running={status==="RUNNING"} onInspect={(index)=>{setSelectedStep(index);setInspectedModule(index);}} showRoutes={layers.routes} showServices={layers.services} showTrace={layers.trace}/>{viewMode==="3d"&&<ProjectAvatar onInspect={(index)=>{setSelectedStep(index);setInspectedModule(index);}}/>}</Canvas></div>
   {viewMode==="3d"&&<div className="avatar-help"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> MOVE <span>·</span> <kbd>E</kbd> EXAMINE NEARBY MODULE · CLICK A MODULE TO INSPECT</div>}
   {viewMode==="3d"&&inspectedModule!==null&&<div className="module-inspection"><button className="inspection-close" onClick={()=>setInspectedModule(null)}>×</button><small>MODULE INSPECTION · LAYER 0{inspectedModule+1}</small><strong>{stages[inspectedModule].component}</strong><p>{stages[inspectedModule].detail}</p><code>{stages[inspectedModule].code}</code><button onClick={()=>setViewMode("code")}>OPEN IN CODE MODE ↗</button></div>}
   <div className="flow-stations">{stages.map((s,i)=><button type="button" key={s.name} onClick={()=>setSelectedStep(i)} className={"flow-station "+(selectedStep===i?"inspecting ":"")+(step===i?"active":step>i?"complete":"")}><b>0{i+1} · {s.short}</b><strong>{s.name}</strong><span>{step>i?"COMPLETED":step===i?(status==="RUNNING"?"EXECUTING":"REACHED"):"STANDBY"}</span><em>INSPECT</em></button>)}</div>
  </div>}
  {viewMode==="code"&&<div className="code-workbench"><div className="code-workbench-files"><div className="editor-title"><span><Code2 size={14}/> PROJECT FILES</span></div><div className="file-entry selected">▸ src</div><div className="file-entry indent">↳ orderFlow.ts</div><div className="file-entry indent">↳ inventory.ts</div><div className="file-entry indent">↳ payments.ts</div><div className="file-entry indent">↳ shipping.ts</div><div className="file-entry">▸ tests</div><div className="file-entry">▸ README.md</div><div className="editor-title terminal-label"><span><Terminal size={14}/> TERMINAL</span></div><div className="terminal-output">{logs.slice(-6).map((line,i)=><div key={i}>{line}</div>)}</div></div><div className="code-workbench-editor"><div className="editor-title"><span><Code2 size={14}/> ORDERFLOW.TS</span><span>TYPESCRIPT · DEMO</span></div><div className="code-source">{stages.map((stage,i)=><div key={stage.name} className={"code-source-line "+(active===i?"selected":"")}><span>{String(i+1).padStart(2,"0")}</span><code>{stage.code}</code></div>)}</div><div className="code-explain">{stages[active].detail}</div></div></div>}
  {viewMode==="xray"&&<>
   <div className="connection-panel"><div className="connection-heading"><span><Activity size={14}/> SERVICE CONNECTIONS</span><span>SELECT A LINK TO INSPECT THE REQUEST / RESPONSE</span></div><div className="connection-list">{connections.map((connection,i)=><button type="button" key={connection.label} className={"connection-card "+(selectedConnection===i?"selected":"")} onClick={()=>{setSelectedConnection(i);setSelectedStep(i);}}><span className="connection-index">0{i+1}</span><span className="connection-route"><strong>{connection.from}</strong><i>→</i><strong>{connection.to}</strong><small>{connection.label}</small></span><span className="connection-open">INSPECT ↗</span></button>)}</div>{selectedConnection!==null&&<div className="connection-detail"><div><small>WHY THIS CALL HAPPENS</small><p>{connections[selectedConnection].purpose}</p></div><div><small>REQUEST PAYLOAD</small><code>{connections[selectedConnection].payload}</code></div><div><small>SIMULATED RESPONSE</small><code>{connections[selectedConnection].response}</code></div></div>}</div>
   <div className="flow-inspector"><div className="inspector-heading"><span><Activity size={14}/> EXECUTION INSPECTOR</span><span>{status==="COMPLETED"?"ALL MODULES VISITED":status==="RUNNING"?"TRACE IN PROGRESS":"SELECTED MODULE · 0"+(active+1)}</span></div><div className="inspector-body"><div className="module-detail"><div className="module-icon"><Cpu size={21}/></div><div><small>ACTIVE COMPONENT</small><strong>{stages[active].component}</strong><p>{stages[active].detail}</p></div></div><div className="data-detail"><small>DATA IN TRANSIT</small><code>{["order.payload → validation.result","order.items → inventory.availability","order.total → payment.authorization","order → shipment.label"][active]}</code><small>EXECUTION STATE</small><strong>{status==="RUNNING"&&step===active?"PROCESSING":status==="COMPLETED"?"SUCCESS":status.startsWith("STOPPED")&&active===1?"BLOCKED":step>=active?"PASSED":status==="PAUSED"?"PAUSED":"WAITING"}</strong></div></div></div>
  </>}
  {viewMode==="3d"&&<div className="flow-lower"><div className="flow-code"><div className="editor-title"><span><Terminal size={14}/> SOURCE CODE · TYPESCRIPT</span><span>LINE 0{active+1} / 04</span></div>{stages.map((stage,i)=><div key={stage.name} className={"code-line "+(active===i&&status==="RUNNING"?"code-active":"")}><span>0{i+1}</span><code>{stage.code}</code></div>)}<p className="code-explain">{stages[active].detail}</p></div><div className="flow-logs"><div className="editor-title"><span><Terminal size={14}/> SYSTEM TRACE</span><span>{logs.length} EVENTS</span></div><div className="log-list">{logs.map((line,i)=><div key={i} className={line.includes("ERROR")?"log-error":line.includes("SUCCESS")?"log-success":""}>{line}</div>)}</div></div></div>}
  <div className="flow-disclaimer">Simulação local e determinística. A motherboard representa visualmente o caminho dos dados; nenhum stock, pagamento, API ou transportadora real é contactado.</div>
 </section>;
}
