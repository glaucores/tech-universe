import { useState } from "react";
import { Activity, ArrowUpRight, Boxes, CircleHelp, Code2, Database, Github, Layers3, LockKeyhole, Settings2, Sparkles, Workflow } from "lucide-react";
import World from "./components/World";
import DatabaseLab from "./components/DatabaseLab";
import OrderFlowLab from "./components/OrderFlowLab";

export default function App() {
  const [destination, setDestination] = useState<"database" | "orderflow" | null>(null);
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={() => setDestination(null)}><span className="brand-mark"><Boxes size={20} /></span><span>TECH<span className="brand-light">UNIVERSE</span><small>PLAY · LEARN · BUILD</small></span></a>
        <div className="side-label">YOUR SPACE</div>
        <button className={`nav-item ${!destination ? "selected" : ""}`} onClick={() => setActiveLab(false)}><Layers3 size={17} /> Universe</button>
        <div className="side-label labs-label">LABORATORIES <span>03</span></div>
        <button className={`nav-item ${destination === "database" ? "selected" : ""}`} onClick={() => setDestination("database")}><Database size={17} /> Database lab <i className="nav-live" /></button>
        <button className={`nav-item ${destination === "orderflow" ? "selected" : ""}`} onClick={() => setDestination("orderflow")}><Workflow size={17} /> Order Flow lab <i className="nav-live" /></button>
        <button className="nav-item disabled" title="Coming soon"><Activity size={17} /> Incident lab <span className="soon">SOON</span></button>
        <div className="sidebar-bottom"><div className="safe-card"><div><LockKeyhole size={15} /><span>SAFE ENVIRONMENT</span></div><p>Experiments stay in your browser. No production systems connected.</p></div><a className="github-link" href="https://github.com/glaucores/tech-universe" target="_blank" rel="noreferrer"><Github size={16} /> View source <ArrowUpRight size={13} /></a><div className="version">TECH UNIVERSE <span>v0.1.0</span></div></div>
      </aside>
      <section className="main-area">
        <header className="topbar"><div className="breadcrumb">WORKSPACE <span>/</span> {activeLab ? "DATABASE LAB" : "THE UNIVERSE"}</div><div className="topbar-right"><span className="online-dot" /> SYSTEM ONLINE <span className="top-divider" /><button className="icon-button" title="Help"><CircleHelp size={17} /></button><button className="icon-button" title="Settings"><Settings2 size={17} /></button><div className="user-avatar">G</div></div></header>
        {activeLab ? <DatabaseLab onBack={() => setActiveLab(false)} /> : <div className="universe-view"><div className="welcome-row"><div><div className="eyebrow"><Sparkles size={13} /> YOUR DIGITAL PLAYGROUND</div><h1>Welcome to your <span>universe.</span></h1><p>A place to explore technology, test ideas and understand how things work.</p></div><div className="build-tag"><span className="build-pulse" /> EARLY ACCESS <b>0.2</b></div></div><div className="world-frame"><div className="world-title"><div><span className="world-kicker">WORLD 01</span><strong>The Nexus · Your HQ</strong></div><span className="world-coords">SECTOR 001 · OPEN WORLD</span></div><World onEnterLab={() => setActiveLab(true)} /><div className="world-footer"><span><span className="legend-dot cyan" /> DATABASE</span><span><span className="legend-dot purple" /> AUTOMATION</span><span><span className="legend-dot orange" /> INCIDENTS</span><span className="world-footer-note">3 PORTALS DISCOVERED</span></div></div><div className="bottom-grid"><div className="next-card"><div className="next-icon"><Code2 size={18} /></div><div><span className="eyebrow">START EXPLORING</span><strong>Enter the Database Lab</strong><p>Run your first SQL query against a safe demo dataset.</p></div><button onClick={() => setActiveLab(true)} aria-label="Open Database Lab"><ArrowUpRight size={18} /></button></div><div className="next-card muted-card"><div className="next-icon purple-icon"><Workflow size={18} /></div><div><span className="eyebrow">COMING NEXT</span><strong>Order Flow Simulator</strong><p>Watch a program move through a 3D process.</p></div><button onClick={() => setDestination("orderflow")} aria-label="Open Order Flow Lab"><ArrowUpRight size={18} /></button></div></div><div className="footer-note"><Sparkles size={13} /> This is the beginning. More worlds and labs will unlock as we build.</div></div>}
      </section>
    </main>
  );
}