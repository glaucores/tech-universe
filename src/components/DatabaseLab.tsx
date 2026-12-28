import { useMemo, useState } from "react";
import { Play, RotateCcw, ShieldCheck, Terminal } from "lucide-react";
import { incidents } from "../data/demoData";

const starterQuery = "SELECT id, customer, service, priority, status\nFROM incidents\nWHERE status != 'Resolved'\nORDER BY minutes_open DESC;";

type Row = Record<string, string | number>;

export default function DatabaseLab({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState(starterQuery);
  const [rows, setRows] = useState<Row[]>(incidents.filter((item) => item.status !== "Resolved").sort((a, b) => Number(b.minutes_open) - Number(a.minutes_open)));
  const [message, setMessage] = useState("Query executed successfully · local demo dataset");
  const [ran, setRan] = useState(true);

  const columns = useMemo(() => rows.length ? Object.keys(rows[0]) : [], [rows]);

  function runQuery() {
    const normalized = query.toLowerCase();
    if (!normalized.trim().startsWith("select")) {
      setMessage("Only SELECT queries are enabled in this safe sandbox.");
      setRan(false);
      return;
    }
    if (!/\bfrom\s+incidents\b/i.test(query)) {
      setMessage("This lab contains one table: incidents. Use FROM incidents.");
      setRan(false);
      return;
    }
    if (/\b(join|union|having|group\s+by|with|into)\b/i.test(query)) {
      setMessage("That SQL feature is not available in this introductory sandbox yet.");
      setRan(false);
      return;
    }
    if (/\b(insert|update|delete|drop|alter|truncate|create)\b/i.test(query)) {
      setMessage("Blocked: this read-only lab does not allow data changes.");
      setRan(false);
      return;
    }
    let result: Row[] = [...incidents];
    const statusMatch = query.match(/status\s*=\s*'([^']+)'/i);
    const notStatusMatch = query.match(/status\s*!=\s*'([^']+)'/i);
    const priorityMatch = query.match(/priority\s*=\s*'([^']+)'/i);
    const customerMatch = query.match(/customer\s*=\s*'([^']+)'/i);
    if (statusMatch) result = result.filter((row) => String(row.status).toLowerCase() === statusMatch[1].toLowerCase());
    if (notStatusMatch) result = result.filter((row) => String(row.status).toLowerCase() !== notStatusMatch[1].toLowerCase());
    if (priorityMatch) result = result.filter((row) => String(row.priority).toLowerCase() === priorityMatch[1].toLowerCase());
    if (customerMatch) result = result.filter((row) => String(row.customer).toLowerCase() === customerMatch[1].toLowerCase());
    if (/order by minutes_open desc/i.test(query)) result.sort((a, b) => Number(b.minutes_open) - Number(a.minutes_open));
    if (/order by minutes_open asc/i.test(query)) result.sort((a, b) => Number(a.minutes_open) - Number(b.minutes_open));
    const limitMatch = query.match(/limit\s+(\d+)/i);
    if (limitMatch) result = result.slice(0, Math.min(Number(limitMatch[1]), 100));
    const selectMatch = query.match(/select\s+([\s\S]+?)\s+from\s+/i);
    const selected = selectMatch?.[1].trim();
    if (selected && selected !== "*") {
      const fields = selected.split(",").map((field) => field.trim().toLowerCase()).filter(Boolean);
      const allowed = ["id", "customer", "service", "priority", "status", "minutes_open"];
      if (fields.some((field) => !allowed.includes(field))) {
        setMessage("Unknown column. Try: id, customer, service, priority, status, minutes_open.");
        setRan(false);
        return;
      }
      result = result.map((row) => Object.fromEntries(fields.map((field) => [field, row[field as keyof typeof row]])));
    }
    setRows(result as Row[]);
    setMessage(`Query executed successfully · ${result.length} row(s) returned · local demo dataset`);
    setRan(true);
  }

  return (
    <section className="lab-view" onKeyDown={(event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        runQuery();
      }
    }}>
      <div className="lab-topline"><button className="back-button" onClick={onBack}>← BACK TO UNIVERSE</button><span className="lab-breadcrumb">LABS / DATABASE / SQL PLAYGROUND</span><span className="read-only"><ShieldCheck size={14} /> READ-ONLY SANDBOX</span></div>
      <div className="lab-heading"><div><div className="eyebrow">LAB 01 · DATA EXPLORATION</div><h1>Database <span>playground</span></h1><p>Explore a simulated incident database. Your queries run locally in this browser.</p></div><div className="lab-stat"><strong>{incidents.length}</strong><span>DEMO RECORDS</span></div></div>
      <div className="workspace">
        <aside className="schema-panel"><div className="panel-caption">EXPLORER</div><div className="schema-item active"><span className="table-icon">▦</span><div><strong>incidents</strong><small>6 rows · demo data</small></div></div><div className="schema-fields">{["id · integer","customer · text","service · text","priority · text","status · text","minutes_open · integer"].map((field) => <span key={field}>{field}</span>)}</div><div className="schema-note"><ShieldCheck size={15} /> No external database connection</div></aside>
        <div className="query-panel"><div className="editor-title"><span><Terminal size={15} /> QUERY EDITOR</span><span>SQL · READ ONLY</span></div><textarea spellCheck={false} value={query} onChange={(event) => setQuery(event.target.value)} aria-label="SQL query editor" />
          <div className="editor-actions"><button className="run-button" onClick={runQuery}><Play size={15} fill="currentColor" /> RUN QUERY</button><button className="reset-button" onClick={() => { setQuery(starterQuery); setRows(incidents.filter((item) => item.status !== "Resolved")); setMessage("Starter query restored."); setRan(true); }}><RotateCcw size={14} /> RESET</button><span className="keyboard-hint">CTRL / ⌘ + ENTER</span></div>
          <div className={`query-status ${ran ? "success" : "warning"}`}><span className="status-dot" />{message}</div>
          <div className="results-title"><span>RESULTS</span><span>{rows.length} ROWS</span></div>
          <div className="results-scroll"><table><thead><tr>{columns.map((column) => <th key={column}>{column.replace("_", " ")}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={String(row.id ?? index)}>{columns.map((column) => <td key={column}>{column === "priority" || column === "status" ? <span className={`table-tag ${String(row[column]).toLowerCase().replace(" ", "-")}`}>{row[column]}</span> : row[column]}</td>)}</tr>)}{rows.length === 0 && <tr><td className="empty-results" colSpan={Math.max(columns.length, 1)}>No rows returned. Try another query.</td></tr>}</tbody></table></div>
        </div>
      </div>
    </section>
  );
}