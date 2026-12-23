import { useMemo, useState } from "react";
import {
  Activity, BarChart3, Bell, BookOpen, Database, FileSearch, FolderKanban,
  Gauge, Menu, Search, Settings, ShieldCheck, Smartphone, Users, X
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";

const navItems = [
  { label: "Overview", icon: Gauge, group: "Workspace" },
  { label: "Research Projects", icon: FolderKanban, group: "Workspace" },
  { label: "Universal Search", icon: Search, group: "Data" },
  { label: "Collection Jobs", icon: Activity, group: "Data" },
  { label: "Dataset Explorer", icon: Database, group: "Data" },
  { label: "Sentiment Analysis", icon: BarChart3, group: "Intelligence" },
  { label: "Annotations", icon: BookOpen, group: "Intelligence" },
  { label: "Research Reports", icon: FileSearch, group: "Intelligence" },
  { label: "Team & Access", icon: Users, group: "Administration" },
  { label: "Settings", icon: Settings, group: "Administration" }
];

const trendData = [
  { day: "Mon", positive: 42, neutral: 32, negative: 26 },
  { day: "Tue", positive: 48, neutral: 29, negative: 23 },
  { day: "Wed", positive: 45, neutral: 34, negative: 21 },
  { day: "Thu", positive: 51, neutral: 28, negative: 21 },
  { day: "Fri", positive: 46, neutral: 33, negative: 21 },
  { day: "Sat", positive: 54, neutral: 27, negative: 19 },
  { day: "Sun", positive: 49, neutral: 31, negative: 20 }
];

const platformList = [
  { name: "Threads", key: "threads", color: "violet" },
  { name: "Instagram", key: "instagram", color: "pink" },
  { name: "X", key: "x", color: "slate" }
];

function App() {
  const [active, setActive] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const groups = useMemo(() => [...new Set(navItems.map((item) => item.group))], []);

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-backdrop" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Activity size={21} /></div>
          <div><strong>Social Research</strong><span>HUB <i>v1.0</i></span></div>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close"><X size={18}/></button>
        </div>
        <div className="workspace-switch"><div className="workspace-avatar">R</div><div><strong>Research Workspace</strong><span>Organization</span></div><span className="switch-chevron">⌄</span></div>
        <nav>
          {groups.map((group) => (
            <div className="nav-group" key={group}>
              <p>{group}</p>
              {navItems.filter((item) => item.group === group).map(({ label, icon: Icon }) => (
                <button key={label} className={`nav-item ${active === label ? "active" : ""}`} onClick={() => { setActive(label); setMobileOpen(false); }}>
                  <Icon size={17} /><span>{label}</span>{label === "Collection Jobs" && <b className="nav-dot" />}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom"><ShieldCheck size={16}/><span>Research data controls enabled</span></div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={20}/></button>
          <div className="breadcrumbs">Workspace <span>/</span> <strong>{active}</strong></div>
          <div className="top-actions"><span className="environment-tag"><i/> Development</span><button className="icon-button" aria-label="Notifications"><Bell size={18}/></button><div className="user-avatar">LR</div></div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div><div className="eyebrow">RESEARCH INTELLIGENCE PLATFORM</div><h1>{active}</h1><p>Monitor, organize, and analyze social research data across platforms.</p></div>
            <button className="primary-button" onClick={() => setActive("Research Projects")}><span>＋</span> New research project</button>
          </section>

          {active === "Overview" ? (
            <>
              <div className="notice"><Activity size={17}/><div><strong>Workspace initialized</strong><span>Connect approved platform APIs to begin collecting real research data. Current dashboard values are illustrative.</span></div></div>
              <section className="metric-grid">
                <Metric title="Collected posts" value="0" note="No live collection yet" icon={<Database/>}/>
                <Metric title="Analyzed posts" value="0" note="Sentiment runs pending" icon={<BarChart3/>}/>
                <Metric title="Active projects" value="0" note="Create your first project" icon={<FolderKanban/>}/>
                <Metric title="Connected sources" value="0 / 3" note="API setup required" icon={<Activity/>}/>
              </section>
              <section className="dashboard-grid">
                <div className="panel chart-panel"><div className="panel-heading"><div><h2>Sentiment trend</h2><p>Illustrative preview · no collected records</p></div><span className="period-chip">7 days</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trendData}><defs><linearGradient id="positiveFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#16a779" stopOpacity={0.18}/><stop offset="100%" stopColor="#16a779" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9edf3"/><XAxis dataKey="day" tickLine={false} axisLine={false}/><YAxis tickLine={false} axisLine={false} unit="%" width={42}/><Tooltip/><Area type="monotone" dataKey="positive" stroke="#16a779" fill="url(#positiveFill)" strokeWidth={2.5}/><Area type="monotone" dataKey="neutral" stroke="#7293bb" fill="transparent" strokeWidth={2}/><Area type="monotone" dataKey="negative" stroke="#e07b77" fill="transparent" strokeWidth={2}/></AreaChart></ResponsiveContainer></div><div className="chart-legend"><span><i className="positive"/>Positive</span><span><i className="neutral"/>Neutral</span><span><i className="negative"/>Negative</span></div></div>
                <div className="panel source-panel"><div className="panel-heading"><div><h2>Platform connections</h2><p>Connector readiness</p></div><span className="small-count">03</span></div>{platformList.map((p) => <div className="source-row" key={p.key}><div className={`source-icon ${p.color}`}>{p.key === "threads" ? "@" : p.key === "instagram" ? "◎" : "𝕏"}</div><div className="source-name"><strong>{p.name}</strong><span>API credentials not configured</span></div><span className="status-pill">Not connected</span></div>)}<button className="text-button" onClick={() => setActive("Settings")}>Configure integrations →</button></div>
              </section>
              <section className="panel quick-panel"><div><div className="eyebrow">GET STARTED</div><h2>Build your first research dataset</h2><p>Create a project, define research keywords, and configure approved social platform connectors.</p></div><div className="quick-actions"><button onClick={() => setActive("Research Projects")}><FolderKanban size={17}/> Create project</button><button onClick={() => setActive("Universal Search")}><Search size={17}/> Explore search</button><button onClick={() => setActive("Settings")}><Settings size={17}/> API settings</button></div></section>
            </>
          ) : (
            <section className="panel placeholder-panel"><div className="placeholder-icon"><Smartphone size={25}/></div><h2>{active}</h2><p>This module is scaffolded in the SRH application baseline. Its feature workflow and data access will be implemented in the next development increments.</p><div className="search-inline"><Search size={17}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search within ${active.toLowerCase()}...`}/></div><span className="coming-label">MODULE SCAFFOLD · NOT CONNECTED TO LIVE DATA</span></section>
          )}
          <footer>Social Research Hub <span>·</span> Research data must follow platform permissions and retention requirements.</footer>
        </div>
      </main>
    </div>
  );
}

function Metric({ title, value, note, icon }: { title: string; value: string; note: string; icon: React.ReactNode }) {
  return <article className="metric-card"><div className="metric-top"><span>{title}</span><i>{icon}</i></div><strong>{value}</strong><small>{note}</small></article>;
}

export default App;
