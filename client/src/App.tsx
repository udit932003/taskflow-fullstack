import { useEffect, useMemo, useState } from 'react';
import { Check, Circle, ClipboardList, Plus, Search, Trash2, X } from 'lucide-react';

type Status = 'TODO' | 'IN_PROGRESS' | 'DONE';
type Priority = 'LOW' | 'MEDIUM' | 'HIGH';
type Task = { id: number; title: string; description: string | null; status: Status; priority: Priority; createdAt: string; };
const API = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | Status>('ALL');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    try {
      const response = await fetch(API + '/tasks');
      if (!response.ok) throw new Error('Could not load tasks. Is the API running?');
      setTasks(await response.json());
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong'); }
  }
  useEffect(() => { void load(); }, []);

  const visible = useMemo(() => tasks.filter(t =>
    (filter === 'ALL' || t.status === filter) &&
    (t.title + ' ' + (t.description ?? '')).toLowerCase().includes(query.toLowerCase())
  ), [tasks, filter, query]);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) return;
    setBusy(true); setError('');
    try {
      const response = await fetch(API + '/tasks', { method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ title, description, priority }) });
      if (!response.ok) throw new Error((await response.json()).message ?? 'Could not create task');
      setTitle(''); setDescription(''); setPriority('MEDIUM'); await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not create task'); }
    finally { setBusy(false); }
  }
  async function updateTask(task: Task, patch: Partial<Task>) {
    try {
      const response = await fetch(API + '/tasks/' + task.id, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify(patch) });
      if (!response.ok) throw new Error('Update failed');
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Update failed'); }
  }
  async function removeTask(id: number) {
    if (!confirm('Delete this task?')) return;
    try { const response = await fetch(API + '/tasks/' + id, {method:'DELETE'}); if (!response.ok) throw new Error('Delete failed'); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Delete failed'); }
  }
  const counts = { all: tasks.length, todo: tasks.filter(t=>t.status==='TODO').length, progress: tasks.filter(t=>t.status==='IN_PROGRESS').length, done: tasks.filter(t=>t.status==='DONE').length };

  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-icon"><ClipboardList size={21}/></span><span>taskflow</span></div><span className="tag">FULL STACK PROJECT</span></header>
    <section className="hero"><div><p className="eyebrow">YOUR WORKSPACE</p><h1>Make progress.<br/><em>One task at a time.</em></h1><p className="sub">A clean space to plan, track and finish what matters.</p></div><div className="hero-mark"><ClipboardList size={76} strokeWidth={1}/></div></section>
    <section className="stats">
      <div><span>Total tasks</span><strong>{counts.all}</strong></div><div><span>To do</span><strong>{counts.todo}</strong></div><div><span>In progress</span><strong>{counts.progress}</strong></div><div><span>Completed</span><strong>{counts.done}</strong></div>
    </section>
    <section className="workspace">
      <div className="panel create"><div className="panel-head"><div><p className="eyebrow">CAPTURE AN IDEA</p><h2>New task</h2></div><span className="plus"><Plus size={18}/></span></div>
        <form onSubmit={addTask}><label>Task title</label><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Write API test cases" maxLength={120}/><label>Description <small>optional</small></label><textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Add a little more detail..." rows={3}/><label>Priority</label><select value={priority} onChange={e=>setPriority(e.target.value as Priority)}><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select><button className="primary" disabled={busy || title.trim().length<2}>{busy?'Saving...':'Add task'} <Plus size={16}/></button></form>
      </div>
      <div className="panel list-panel"><div className="panel-head"><div><p className="eyebrow">STAY ON TRACK</p><h2>Your tasks <span className="count">{visible.length}</span></h2></div></div>
        <div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your tasks..."/></div>
        <div className="filters">{(['ALL','TODO','IN_PROGRESS','DONE'] as const).map(f=><button key={f} className={filter===f?'active':''} onClick={()=>setFilter(f)}>{f==='ALL'?'All':f==='TODO'?'To do':f==='IN_PROGRESS'?'In progress':'Done'}</button>)}</div>
        {error && <div className="error">{error} <button onClick={()=>setError('')}><X size={14}/></button></div>}
        <div className="tasks">{visible.map(task=><article className={'task ' + (task.status==='DONE'?'completed':'')} key={task.id}>
          <button className="check" title="Mark done" onClick={()=>updateTask(task,{status:task.status==='DONE'?'TODO':'DONE'})}>{task.status==='DONE'?<Check size={17}/>:<Circle size={18}/>}</button>
          <div className="task-content"><h3>{task.title}</h3>{task.description&&<p>{task.description}</p>}<div className="meta"><span className={'priority ' + task.priority.toLowerCase()}>{task.priority}</span><select aria-label="Task status" value={task.status} onChange={e=>updateTask(task,{status:e.target.value as Status})}><option value="TODO">To do</option><option value="IN_PROGRESS">In progress</option><option value="DONE">Done</option></select></div></div>
          <button className="delete" title="Delete task" onClick={()=>removeTask(task.id)}><Trash2 size={16}/></button>
        </article>)}
        {!visible.length && <div className="empty"><ClipboardList size={30}/><strong>No tasks found</strong><span>Add a task or change your search.</span></div>}</div>
      </div>
    </section>
    <footer>Built with React · Node.js · Express · MySQL <span>TaskFlow © 2026</span></footer>
  </main>;
}
