import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { BrowserRouter, Link, NavLink, Navigate, Outlet, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { Activity, ArrowRight, Bell, ChevronDown, Cloud, Code2, Database, LayoutDashboard, Menu, Plus, RefreshCw, Search, Server, Settings as SettingsIcon, ShieldCheck, Terminal, X, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import "./index.css";

const API = import.meta.env.VITE_API_URL || "";
type User = { id: string; name: string; email: string };
type Task = { id: string; name: string; task_type: string; status: string; payload: Record<string, unknown>; attempt_count: number; max_attempts: number; created_at: string; updated_at: string; scheduled_at?: string | null; started_at?: string | null; completed_at?: string | null; result?: Record<string, unknown> | null; error_summary?: string | null };

async function api(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, { ...options, credentials: "include", headers: { "Content-Type": "application/json", ...options.headers } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || "Request failed");
  return data;
}

const AuthContext = createContext<{ user: User | null; loading: boolean; refresh: () => Promise<void>; logout: () => Promise<void> }>({ user: null, loading: true, refresh: async () => {}, logout: async () => {} });
function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const refresh = async () => { try { setUser(await api("/api/v1/auth/me")); } catch { setUser(null); } finally { setLoading(false); } };
  const logout = async () => { await api("/api/v1/auth/logout", { method: "POST" }); setUser(null); };
  useEffect(() => { refresh(); }, []);
  return <AuthContext.Provider value={{ user, loading, refresh, logout }}>{children}</AuthContext.Provider>;
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`status status-${status}`}><i />{status.replace("-", " ")}</span>;
}
function Logo() {
  return <Link className="logo" to="/"><span className="logo-mark"><Activity size={18} /></span><span>TaskFlow<span>X</span></span></Link>;
}

function Landing() {
  const [mobile, setMobile] = useState(false);
  return <div className="landing">
    <nav className="nav"><div className="nav-inner"><Logo /><button className="menu-btn" onClick={() => setMobile(!mobile)} aria-label="Toggle menu">{mobile ? <X /> : <Menu />}</button>
      <div className={`nav-links ${mobile ? "open" : ""}`}><a href="#features">Features</a><a href="#how">How It Works</a><a href="#architecture">Architecture</a><a href="#stack">Tech Stack</a><Link to="/live-demo">Live Demo</Link></div>
      <div className="nav-actions"><Link className="btn btn-ghost" to="/login">Sign In</Link><Link className="btn btn-primary" to="/register">Get Started</Link></div>
    </div></nav>
    <main>
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><span />Distributed task platform</div><h1>Schedule, execute, and monitor <em>background jobs</em> with confidence.</h1><p>TaskFlowX gives engineering teams a reliable command center for asynchronous work, from submission to execution.</p><div className="hero-actions"><Link className="btn btn-primary btn-lg" to="/live-demo">Explore Live Demo <ArrowRight size={17}/></Link><Link className="btn btn-outline btn-lg" to="/register">Create Account</Link></div></div>
        <DashboardPreview /></section>
      <section id="features" className="section"><div className="section-heading"><span>Capabilities</span><h2>Everything needed to run background work.</h2></div><div className="feature-grid">{[
        [Server, "Distributed workers", "Scale execution across independent Celery worker processes."],
        [Zap, "Async task queues", "Submit quickly while Redis brokers work for background execution."],
        [RefreshCw, "Automatic retries", "Configure bounded attempts and exponential backoff."],
        [Activity, "Execution monitoring", "Follow status, duration, attempts, results, and events."],
        [Database, "Persistent history", "PostgreSQL retains the durable application record."],
        [Cloud, "Containerized deployment", "Run API, worker, Redis, and database with Compose."],
      ].map((item: any) => { const Icon = item[0] as LucideIcon; const [, title, text] = item; return <article className="feature" key={title}><div className="feature-icon"><Icon size={20}/></div><h3>{title}</h3><p>{text}</p></article>; })}</div></section>
      <section id="how" className="section alt"><div className="section-heading"><span>How it works</span><h2>One reliable path from submission to result.</h2></div><div className="steps">{[
        ["01","Submit","A user creates a validated, supported task."],["02","Persist","FastAPI stores the durable record in PostgreSQL."],["03","Dispatch","Celery publishes through Redis."],["04","Execute","A worker runs only safe built-in handlers."],["05","Observe","The dashboard reflects the latest task state."]
      ].map(([n,t,d]) => <div className="step" key={n}><b>{n}</b><h3>{t}</h3><p>{d}</p></div>)}</div></section>
      <section id="architecture" className="section"><div className="section-heading"><span>Architecture</span><h2>Clear responsibilities, durable state.</h2></div><div className="architecture"><div className="arch-card">Web UI<div>React + TypeScript</div></div><ArrowRight/><div className="arch-card">FastAPI<div>REST + validation</div></div><ArrowRight/><div className="arch-card db">PostgreSQL<div>Durable task history</div></div><div className="arch-row"><span>Redis broker</span><ArrowRight/><span>Celery workers</span></div></div><p className="arch-note">Redis coordinates delivery, but PostgreSQL remains the permanent source of task and execution history.</p></section>
      <section id="stack" className="section alt"><div className="section-heading"><span>Technology</span><h2>Built with a practical production-oriented stack.</h2></div><div className="stack-grid">{["Python","FastAPI","Celery","Redis","PostgreSQL","Docker","React","TypeScript"].map(t => <div key={t}><Code2 size={18}/>{t}</div>)}</div></section>
      <section className="demo-cta"><div><span>Recruiter demo</span><h2>Explore a read-only sample workspace.</h2><p>Discover the dashboard and task timeline without creating an account.</p></div><Link className="btn btn-primary btn-lg" to="/live-demo">Open Live Demo <ArrowRight size={17}/></Link></section>
    </main>
    <footer><Logo/><p>An educational distributed systems project.</p><div><a href="/docs">Documentation</a><Link to="/health">Health</Link></div></footer>
  </div>;
}

function DashboardPreview() {
  return <div className="preview-shell"><div className="preview-top"><div className="dots"><i/><i/><i/></div><span><ShieldCheck size={12}/> TaskFlowX Console</span></div><div className="preview-body"><aside><Activity size={16}/><LayoutDashboard size={15}/><Terminal size={15}/><SettingsIcon size={15}/></aside><div className="preview-main"><div className="preview-heading"><div><b>Operations overview</b><small>Last 24 hours</small></div><span className="live-dot">Live</span></div><div className="preview-cards">{[["Total tasks","24"],["Running","3"],["Completed","18"],["Failed","3"]].map(([a,b]) => <div key={a}><small>{a}</small><strong>{b}</strong></div>)}</div><div className="preview-chart"><div className="chart-bars">{[55,75,42,68,88,62,96,72,82,58].map((h,i)=><i key={i} style={{height:`${h}%`}}/> )}</div></div></div></div></div>;
}

function AuthPage({ mode }: { mode: "login" | "register" }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { refresh } = useContext(AuthContext);
  const navigate = useNavigate();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const form = new FormData(e.currentTarget);
    const body = mode === "register" ? { name: form.get("name"), email: form.get("email"), password: form.get("password") } : { email: form.get("email"), password: form.get("password") };
    try { await api(`/api/v1/auth/${mode}`, { method:"POST", body:JSON.stringify(body) }); await refresh(); navigate("/dashboard"); } catch (err:any) { setError(err.message); } finally { setBusy(false); }
  }
  return <div className="auth-page"><Link className="auth-logo" to="/"><Activity size={22}/> TaskFlowX</Link><div className="auth-card"><span className="auth-kicker">{mode === "login" ? "Welcome back" : "Create your workspace"}</span><h1>{mode === "login" ? "Sign in to TaskFlowX" : "Start using TaskFlowX"}</h1>{error && <div className="alert error">{error}</div>}<form onSubmit={submit}>
    {mode === "register" && <label>Full name<input name="name" required minLength={2} placeholder="Alex Morgan"/></label>}
    <label>Email address<input name="email" type="email" required placeholder="you@company.com"/></label><label>Password<input name="password" type="password" required minLength={mode === "register" ? 8 : 1} placeholder="••••••••"/></label>
    <button className="btn btn-primary btn-full" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={16}/></button></form><p>{mode === "login" ? "New here?" : "Already have an account?"} <Link to={mode === "login" ? "/register" : "/login"}>{mode === "login" ? "Create account" : "Sign in"}</Link></p></div></div>;
}

function Protected({ children }: { children: ReactNode }) {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="loading-page">Loading workspace...</div>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function AppShell() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  async function signOut() { await logout(); navigate("/"); }
  return <div className="app-shell"><aside className={`sidebar ${open ? "open" : ""}`}><div className="sidebar-logo"><Logo/><button onClick={()=>setOpen(false)}><X/></button></div><nav><NavLink to="/dashboard"><LayoutDashboard/>Overview</NavLink><NavLink to="/tasks"><Terminal/>Tasks</NavLink><NavLink to="/tasks/new"><Plus/>Create Task</NavLink><NavLink to="/settings"><SettingsIcon/>Settings</NavLink></nav><button className="logout" onClick={signOut}><ArrowRight/>Logout</button></aside>
    {open && <button className="sidebar-backdrop" onClick={()=>setOpen(false)} aria-label="Close menu"/>}<main className="app-main"><header className="app-header"><button className="mobile-menu" onClick={()=>setOpen(true)}><Menu/></button><div className="header-search"><Search/><input placeholder="Search tasks..." onKeyDown={(e)=>{if(e.key==="Enter"){navigate(`/tasks?search=${encodeURIComponent((e.target as HTMLInputElement).value)}`)}}}/></div><div className="header-user"><Bell/><div className="avatar">{user?.name?.[0] || "U"}</div><span>{user?.name}</span></div></header><Outlet/></main></div>;
}

function Dashboard() {
  const [data,setData]=useState<any>(null); const [error,setError]=useState("");
  async function load(){setError("");try{setData(await api("/api/v1/dashboard/summary"))}catch(e:any){setError(e.message)}}
  useEffect(()=>{load()},[]);
  if(error)return <PageError error={error} retry={load}/>
  if(!data)return <LoadingPage/>
  const cards=[["Total Tasks",data.total,"blue"],["Queued",data.queued,"amber"],["Running",data.running,"purple"],["Completed",data.completed,"green"],["Failed",data.failed,"red"]];
  return <div className="page"><PageTitle title="Overview" subtitle="Monitor your background work"/><div className="summary-grid">{cards.map(([n,v,c])=> <article className="summary-card" key={n}><div className={`summary-icon ${c}`}><Activity/></div><span>{n}</span><strong>{v}</strong></article>)}</div><div className="dashboard-grid"><section className="panel"><div className="panel-head"><div><h3>Task status</h3><p>Current distribution</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height={220}><BarChart data={data.distribution}><CartesianGrid strokeDasharray="3 3" stroke="#263247"/><XAxis dataKey="status" tick={{fill:"#8e9aaf",fontSize:11}}/><YAxis tick={{fill:"#8e9aaf",fontSize:11}}/><Tooltip/><Bar dataKey="count" radius={[5,5,0,0]}>{data.distribution.map((_:any,i:number)=><Cell key={i} fill={["#4f7cff","#f3a83b","#9b87f5","#36c98f","#ef6472"][i%5]}/>)}</Bar></BarChart></ResponsiveContainer></div></section><section className="panel"><div className="panel-head"><div><h3>Recent activity</h3><p>Latest task updates</p></div><Link to="/tasks">View all</Link></div><RecentTasks tasks={data.recent}/></section></div></div>;
}

function PageTitle({title,subtitle}:{title:string;subtitle:string}){return <div className="page-title"><div><h1>{title}</h1><p>{subtitle}</p></div><Link className="btn btn-primary" to="/tasks/new"><Plus size={16}/>Create Task</Link></div>}
function RecentTasks({tasks}:{tasks:Task[]}){return <div className="activity-list">{tasks?.length ? tasks.slice(0,6).map(t=><Link to={`/tasks/${t.id}`} key={t.id}><div className="task-name"><span className={`task-icon ${t.status}`}><Terminal size={15}/></span><div><b>{t.name}</b><small>{t.task_type}</small></div></div><StatusBadge status={t.status}/></Link>) : <div className="empty-inline">No task activity yet.</div>}</div>}
function LoadingPage(){return <div className="page"><div className="skeleton title"/><div className="summary-grid">{[1,2,3,4,5].map(i=> <div className="skeleton card" key={i}/>)}</div></div>}
function PageError({error,retry}:{error:string;retry:()=>void}){return <div className="page error-page"><X/><h2>Could not load data</h2><p>{error}</p><button className="btn btn-outline" onClick={retry}><RefreshCw size={15}/>Retry</button></div>}

function TaskList() {
  const [data,setData]=useState<any>(null); const [error,setError]=useState("");
  const [status,setStatus]=useState(""); const [search,setSearch]=useState(""); const [sort,setSort]=useState("created");
  async function load(){try{setError("");setData(await api(`/api/v1/tasks?status=${status}&search=${encodeURIComponent(search)}&sort=${sort}`))}catch(e:any){setError(e.message)}}
  useEffect(()=>{load()},[status,sort]);
  return <div className="page"><PageTitle title="Tasks" subtitle="Create and monitor background jobs"/><div className="toolbar"><div className="input-with-icon"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==="Enter"&&load()} placeholder="Search task name or ID"/></div><select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option>queued</option><option>running</option><option>completed</option><option>failed</option><option>scheduled</option><option>cancelled</option></select><select value={sort} onChange={e=>setSort(e.target.value)}><option value="created">Newest created</option><option value="updated">Recently updated</option></select>{(status||search)&&<button className="btn btn-ghost" onClick={()=>{setStatus("");setSearch("");}}>Clear filters</button>}</div>{error?<PageError error={error} retry={load}/>:!data?<LoadingPage/>:data.items.length?<div className="table-panel"><table><thead><tr><th>Task</th><th>Type</th><th>Status</th><th>Attempts</th><th>Created</th><th/></tr></thead><tbody>{data.items.map((t:Task)=><tr key={t.id}><td><Link to={`/tasks/${t.id}`}><b>{t.name}</b><small>{t.id.slice(0,8)}</small></Link></td><td>{t.task_type}</td><td><StatusBadge status={t.status}/></td><td>{t.attempt_count}/{t.max_attempts}</td><td>{new Date(t.created_at).toLocaleString()}</td><td><Link to={`/tasks/${t.id}`}><ChevronDown/></Link></td></tr>)}</tbody></table></div>:<div className="empty-state"><Terminal/><h2>No tasks found</h2><p>{status||search?"Try clearing the filters to see more tasks.":"Create your first background task."}</p><Link className="btn btn-primary" to="/tasks/new">Create Task</Link></div>}</div>;
}

function CreateTask() {
  const [execution,setExecution]=useState("now"); const [busy,setBusy]=useState(false); const [error,setError]=useState(""); const navigate=useNavigate();
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");const f=new FormData(e.currentTarget);const payload:any={};
    const type=String(f.get("task_type"));
    if(type==="process_records")payload.limit=Number(f.get("limit"));
    if(type==="wait_and_complete")payload.delay_seconds=Number(f.get("delay"));
    try{const task=await api("/api/v1/tasks",{method:"POST",body:JSON.stringify({name:f.get("name"),task_type:type,payload,execution,max_attempts:Number(f.get("attempts")),scheduled_at:execution==="schedule"?f.get("scheduled"):""})});navigate(`/tasks/${task.id}`)}catch(err:any){setError(err.message)}finally{setBusy(false)}
  }
  return <div className="page"><PageTitle title="Create Task" subtitle="Submit bounded work to the task queue"/><form className="form-panel" onSubmit={submit}>{error&&<div className="alert error">{error}</div>}<label>Task name<input name="name" required minLength={2} maxLength={120} placeholder="e.g. Generate customer report"/></label><label>Task type<select name="task_type" defaultValue="generate_report"><option value="generate_report">Generate report</option><option value="send_demo_notification">Send demo notification</option><option value="process_records">Process records</option><option value="wait_and_complete">Wait and complete</option></select></label><div className="form-row"><div><label>Execution</label><div className="radio-row"><button type="button" className={execution==="now"?"active":""} onClick={()=>setExecution("now")}><b>Run now</b><small>Dispatch immediately</small></button><button type="button" className={execution==="schedule"?"active":""} onClick={()=>setExecution("schedule")}><b>Schedule</b><small>Choose a future time</small></button></div></div>{execution==="schedule"&&<label>Scheduled date & time<input name="scheduled" type="datetime-local" required/></label>}</div><div className="form-row"><label>Maximum attempts<select name="attempts"><option>1</option><option>3</option><option>5</option></select></label>{(<label>JSON parameters<input name="limit" type="number" min="1" max="500" defaultValue="100"/></label>)}</div><div className="form-actions"><Link className="btn btn-ghost" to="/tasks">Cancel</Link><button className="btn btn-primary" disabled={busy}>{busy?"Submitting...":"Submit Task"}<ArrowRight size={16}/></button></div></form></div>;
}

function TaskDetail(){
  const {taskId}=useParams();const [task,setTask]=useState<Task|null>(null);const [events,setEvents]=useState<any[]>([]);const [error,setError]=useState("");
  async function load(){try{setError("");const [t,e]=await Promise.all([api(`/api/v1/tasks/${taskId}`),api(`/api/v1/tasks/${taskId}/events`)]);setTask(t);setEvents(e)}catch(err:any){setError(err.message)}}
  useEffect(()=>{load();const id=setInterval(load,5000);return()=>clearInterval(id)},[taskId]);
  async function action(kind:"retry"|"cancel"){if(!confirm(`${kind==="retry"?"Retry":"Cancel"} this task?`))return;try{await api(`/api/v1/tasks/${taskId}/${kind}`,{method:"POST"});load()}catch(err:any){setError(err.message)}}
  if(error)return <div className="page"><PageError error={error} retry={load}/></div>;if(!task)return <LoadingPage/>;
  return <div className="page"><div className="detail-head"><div><Link className="back" to="/tasks">← Tasks</Link><h1>{task.name}</h1><small>{task.id}</small></div><div className="detail-actions"><button className="btn btn-ghost" onClick={load}><RefreshCw size={15}/>Refresh</button>{task.status==="failed"&&<button className="btn btn-outline" onClick={()=>action("retry")}>Retry</button>}{["scheduled","queued","dispatch-failed"].includes(task.status)&&<button className="btn btn-danger" onClick={()=>action("cancel")}>Cancel</button>}</div></div><div className="detail-grid"><section className="panel detail-main"><div className="panel-head"><h3>Execution details</h3><StatusBadge status={task.status}/></div><dl><div><dt>Task type</dt><dd>{task.task_type}</dd></div><div><dt>Attempts</dt><dd>{task.attempt_count} / {task.max_attempts}</dd></div><div><dt>Created</dt><dd>{new Date(task.created_at).toLocaleString()}</dd></div><div><dt>Scheduled</dt><dd>{task.scheduled_at?new Date(task.scheduled_at).toLocaleString(): "Not scheduled"}</dd></div><div><dt>Started</dt><dd>{task.started_at?new Date(task.started_at).toLocaleString(): "Not started"}</dd></div><div><dt>Completed</dt><dd>{task.completed_at?new Date(task.completed_at).toLocaleString(): "Pending"}</dd></div></dl><h4>Input parameters</h4><pre>{JSON.stringify(task.payload,null,2)}</pre>{task.result&&<><h4>Result</h4><pre>{JSON.stringify(task.result,null,2)}</pre></>}{task.error_summary&&<div className="alert error">{task.error_summary}</div>}</section><section className="panel timeline"><div className="panel-head"><h3>Status timeline</h3></div>{events.map((ev,i)=><div className="timeline-item" key={ev.id||i}><i/><div><b>{ev.event_type}</b><p>{ev.message}</p><small>{new Date(ev.created_at).toLocaleString()}</small></div></div>)}</section></div></div>;
}

function Settings(){
  const {user}=useContext(AuthContext); return <div className="page"><PageTitle title="Settings" subtitle="Profile and account preferences"/><section className="form-panel settings-panel"><h3>Profile</h3><label>Name<input value={user?.name||""} readOnly/></label><label>Email address<input value={user?.email||""} readOnly/></label><div className="alert info">Profile editing is not available in this version. Authentication is backed by the API.</div></section></div>
}

function Demo() {
  const [data,setData]=useState<any>(null);const [task,setTask]=useState<Task|null>(null);const [error,setError]=useState("");const [search,setSearch]=useState("");const [status,setStatus]=useState("");
  async function load(){try{setError("");setData(await api(`/api/v1/demo/tasks?status=${status}&search=${encodeURIComponent(search)}`));}catch(e:any){setError(e.message)}}
  useEffect(()=>{load()},[status]);
  async function openTask(id:string){try{setTask(await api(`/api/v1/demo/tasks/${id}`));}catch(e:any){setError(e.message)}}
  if(error)return <div className="demo-page"><PageError error={error} retry={load}/></div>;
  return <div className="demo-page"><header className="demo-header"><Logo/><Link className="btn btn-ghost" to="/">Back to website</Link></header><div className="demo-banner"><ShieldCheck/><span><b>Read-only recruiter demo — sample data</b><small>Static seeded tasks; no mutations are available.</small></span></div><div className="demo-layout"><aside><b>Demo workspace</b><NavLink to="/live-demo" className="active"><LayoutDashboard/>Overview</NavLink><div><Bell/>Notifications <span>3</span></div></aside><main><div className="demo-title"><div><h1>Task overview</h1><p>Sample operations data</p></div><span className="btn btn-disabled" title="Demo mode is read-only"><Plus/>Create Task</span></div><div className="summary-grid demo-summary">{["completed","running","queued","failed"].map(s=>{const c=data?.items?.filter((t:Task)=>t.status===s).length||0;return <article className="summary-card" key={s}><span>{s}</span><strong>{c}</strong></article>})}</div><div className="toolbar"><div className="input-with-icon"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==="Enter"&&load()} placeholder="Search demo tasks"/></div><select value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option>completed</option><option>running</option><option>queued</option><option>scheduled</option><option>failed</option></select></div>{!data?<LoadingPage/>:<div className="table-panel"><table><thead><tr><th>Task</th><th>Type</th><th>Status</th><th>Attempts</th><th>Updated</th></tr></thead><tbody>{data.items.map((t:Task)=><tr key={t.id}><td><button className="link-button" onClick={()=>openTask(t.id)}><b>{t.name}</b><small>{t.id}</small></button></td><td>{t.task_type}</td><td><StatusBadge status={t.status}/></td><td>{t.attempt_count}/{t.max_attempts}</td><td>{new Date(t.updated_at).toLocaleString()}</td></tr>)}</tbody></table></div>}</main></div>{task&&<div className="modal-backdrop" onMouseDown={()=>setTask(null)}><article className="demo-modal" onMouseDown={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setTask(null)}><X/></button><StatusBadge status={task.status}/><h2>{task.name}</h2><small>{task.id}</small><dl><div><dt>Task type</dt><dd>{task.task_type}</dd></div><div><dt>Attempts</dt><dd>{task.attempt_count} / {task.max_attempts}</dd></div></dl><h4>Input parameters</h4><pre>{JSON.stringify(task.payload,null,2)}</pre><h4>Timeline</h4><div className="timeline">{(task as any).events?.map((ev:any,i:number)=><div className="timeline-item" key={i}><i/><div><b>{ev.event_type}</b><p>{ev.message}</p><small>{new Date(ev.created_at).toLocaleString()}</small></div></div>)}</div><div className="alert info">Actions are disabled in the read-only recruiter demo.</div></article></div>}</div>
}

function Docs() {
  return <div className="docs-page"><header><Logo/><Link className="btn btn-outline" to="/">Back to website</Link></header><main><span className="eyebrow">Project guide</span><h1>TaskFlowX documentation</h1><section><h2>Architecture</h2><p>React communicates with FastAPI. FastAPI persists task records in PostgreSQL and publishes work through Redis to Celery workers. Workers execute one of four bounded built-in task types and update attempt and event history.</p></section><section><h2>Reliability model</h2><p>The queue provides at-least-once delivery. Handlers are deterministic and bounded. The database remains the durable source of state. Broker dispatch failures leave a recoverable <code>dispatch-failed</code> record.</p></section><section><h2>Supported task types</h2><ul><li><code>send_demo_notification</code> — records a safe demo result</li><li><code>generate_report</code> — returns a small sample report</li><li><code>process_records</code> — processes a bounded record count</li><li><code>wait_and_complete</code> — waits up to 30 seconds</li></ul></section><section><h2>API</h2><p>Versioned REST endpoints are documented interactively at <a href="/docs" onClick={()=>window.open("/docs","_blank")}><code>/docs</code></a>. The FastAPI application also exposes health checks under <code>/api/v1/health/</code>.</p></section></main></div>
}

function HealthPage(){
  const [health,setHealth]=useState<any>(null);useEffect(()=>{api("/api/v1/health/ready").then(setHealth).catch(()=>setHealth({status:"unavailable",checks:{}}))},[]);
  return <div className="health-page"><Logo/><section><h1>System health</h1>{health?<><StatusBadge status={health.status}/><div className="health-checks">{Object.entries(health.checks).map(([k,v])=><div key={k}><span>{k}</span><b>{String(v)}</b></div>)}</div></>:<LoadingPage/>}</section></div>
}
function NotFound(){return <div className="not-found"><Logo/><Terminal/><h1>404</h1><p>This page could not be found.</p><Link className="btn btn-primary" to="/">Return home</Link></div>}

export default function App(){
  return <AuthProvider><BrowserRouter><Routes>
    <Route path="/" element={<Landing/>}/><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/live-demo" element={<Demo/>}/><Route path="/docs" element={<Docs/>}/><Route path="/health" element={<HealthPage/>}/>
    <Route element={<Protected><AppShell/></Protected>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/tasks" element={<TaskList/>}/><Route path="/tasks/new" element={<CreateTask/>}/><Route path="/tasks/:taskId" element={<TaskDetail/>}/><Route path="/settings" element={<Settings/>}/></Route>
    <Route path="*" element={<NotFound/>}/>
  </Routes></BrowserRouter></AuthProvider>
}
