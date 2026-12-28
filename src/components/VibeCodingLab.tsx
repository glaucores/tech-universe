import { useMemo, useState } from "react";
import { ArrowLeft, Code2, FileCode2, FileCss, FileText, Play, RotateCcw, Terminal, Eye, ShieldCheck } from "lucide-react";

type FileKey = "index.html" | "style.css" | "app.js";
const starters: Record<FileKey,string> = {
  "index.html": `<main class="card">
  <div class="orb">✦</div>
  <p class="eyebrow">MY FIRST WEB PROJECT</p>
  <h1>Hello, <span>developer.</span></h1>
  <p class="intro">Welcome to my first experiment inside Tech Universe.</p>
  <button id="action">Launch experiment</button>
  <p class="hint" id="message">Your preview is ready.</p>
</main>`,
  "style.css": `* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: radial-gradient(circle at top, #18354a, #07111d 65%);
  color: #eaf7ff;
  font-family: Inter, system-ui, sans-serif;
}

.card {
  width: min(440px, calc(100% - 36px));
  padding: 38px;
  border: 1px solid #31546a;
  border-radius: 22px;
  background: rgba(8, 23, 38, .88);
  text-align: center;
  box-shadow: 0 25px 80px #0008;
}

.orb {
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  margin: 0 auto 24px;
  border-radius: 18px;
  background: #153d49;
  color: #75f0d9;
  font-size: 28px;
}

.eyebrow { color: #75f0d9; font-size: 10px; letter-spacing: 2px; }
h1 { font-size: 32px; letter-spacing: -1.5px; }
h1 span { color: #75f0d9; }
.intro, .hint { color: #9ab0c2; line-height: 1.6; }
button { border: 0; border-radius: 8px; padding: 12px 18px; background: #75f0d9; color: #07151b; font-weight: 700; cursor: pointer; }
.hint { font-size: 12px; margin-top: 22px; }`,
  "app.js": `const button = document.querySelector("#action");
const message = document.querySelector("#message");

button.addEventListener("click", () => {
  message.textContent = "Nice! You just ran your first interaction.";
  button.textContent = "Experiment launched ✓";
});`
};

const icons = { "index.html": FileCode2, "style.css": FileCss, "app.js": FileText };

export default function VibeCodingLab({ onBack }: { onBack: () => void }) {
  const [activeFile, setActiveFile] = useState<FileKey>("index.html");
  const [files, setFiles] = useState<Record<FileKey,string>>(starters);
  const [runVersion, setRunVersion] = useState(0);
  const [logs, setLogs] = useState<string[]>(["[system] Vibe Coding workspace initialized.", "[ready] Local sandbox is ready."]);
  const [showPreview, setShowPreview] = useState(true);

  const previewDocument = useMemo(() => `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><style>${files["style.css"]}</style></head>
<body>${files["index.html"]}<script>
try {
${files["app.js"]}
} catch (error) {
  document.body.insertAdjacentHTML("beforeend", '<pre style="color:#ff9eaa;padding:16px">Runtime error: ' + String(error) + '</pre>');
}
</script></body></html>`, [files, runVersion]);

  function updateFile(value: string) {
    setFiles((current) => ({ ...current, [activeFile]: value }));
  }
  function runProject() {
    setRunVersion((value) => value + 1);
    setLogs((current) => [...current.slice(-5), "[run] Building preview from local workspace...", "[success] Preview refreshed in the isolated browser frame."]);
    setShowPreview(true);
  }
  function resetProject() {
    setFiles(starters);
    setActiveFile("index.html");
    setRunVersion((value) => value + 1);
    setLogs(["[system] Starter project restored.", "[ready] You can edit the three files and run again."]);
  }

  const ActiveIcon = icons[activeFile];
  return <section className="lab-view vibe-view">
    <div className="lab-topline"><button className="back-button" onClick={onBack}><ArrowLeft size={13}/> BACK TO UNIVERSE</button><span className="lab-breadcrumb">LABS / DEVELOPMENT / VIBE CODING</span><span className="read-only"><ShieldCheck size={14}/> LOCAL SANDBOX</span></div>
    <div className="lab-heading"><div><div className="eyebrow"><Code2 size={13}/> LAB 04 · BUILD & EXPERIMENT</div><h1>Vibe coding <span>studio</span></h1><p>Edit your files, run the project and see the result without leaving the browser.</p></div><div className="lab-stat"><strong>03</strong><span>STARTER FILES</span></div></div>
    <div className="vibe-toolbar"><div className="vibe-project-name"><Code2 size={15}/> my-first-project <span>/</span> workspace</div><div className="vibe-toolbar-actions"><span className="vibe-safe-label"><ShieldCheck size={13}/> ISOLATED PREVIEW</span><button className="reset-button" onClick={resetProject}><RotateCcw size={13}/> RESET</button><button className="run-button" onClick={runProject}><Play size={13} fill="currentColor"/> RUN PROJECT</button></div></div>
    <div className={`vibe-workspace ${showPreview ? "" : "preview-hidden"}`}>
      <aside className="vibe-files"><div className="vibe-panel-title">EXPLORER <span>WORKSPACE</span></div><div className="vibe-folder">⌄ &nbsp; MY-FIRST-PROJECT</div>{(Object.keys(starters) as FileKey[]).map((file) => { const Icon=icons[file]; return <button key={file} className={`vibe-file ${activeFile===file?"active":""}`} onClick={()=>setActiveFile(file)}><Icon size={14}/>{file}</button>; })}<div className="vibe-files-note"><ShieldCheck size={14}/> Files stay in this browser session.</div></aside>
      <section className="vibe-editor"><div className="vibe-editor-tab"><span><ActiveIcon size={14}/>{activeFile}</span><span>UTF-8&nbsp; · &nbsp;LOCAL</span></div><div className="vibe-editor-body"><div className="vibe-line-numbers">{files[activeFile].split("\n").map((_,i)=><span key={i}>{i+1}</span>)}</div><textarea spellCheck={false} aria-label={`Edit ${activeFile}`} value={files[activeFile]} onChange={(event)=>updateFile(event.target.value)} /></div><div className="vibe-editor-foot"><span>Ln {files[activeFile].split("\n").length}, Col 1</span><span>{activeFile.toUpperCase()}</span></div></section>
      {showPreview && <section className="vibe-preview"><div className="vibe-panel-title"><span><Eye size={14}/> LIVE PREVIEW</span><button onClick={()=>setShowPreview(false)}>HIDE</button></div><iframe key={runVersion} title="Project preview" sandbox="allow-scripts" srcDoc={previewDocument}/></section>}
    </div>
    <div className="vibe-terminal"><div className="vibe-terminal-head"><span><Terminal size={14}/> OUTPUT / TERMINAL</span><span>LOCAL SIMULATION</span></div><div className="vibe-terminal-lines">{logs.map((line,index)=><div key={index}>{line}</div>)}</div></div>
    <div className="vibe-disclaimer"><ShieldCheck size={14}/> This first version runs HTML, CSS and JavaScript inside a sandboxed preview. It does not access your files, GitHub or external systems.</div>
  </section>;
}
