import React from "react";
import { money } from "../utils/format";
export default function Dashboard({ user, projects, setPage, openDetails }) {
 return <><div className="welcome"><div><h2>Hello, {user.name} 👋</h2><p>Track projects, proposals and delivery in one place.</p></div><div className="welcome-icon">✦</div></div>
 <div className="stats"><div className="stat"><span>Total projects</span><strong>{projects.length}</strong></div><div className="stat"><span>In progress</span><strong>{projects.filter(p=>p.status==="in-progress").length}</strong></div><div className="stat"><span>Open projects</span><strong>{projects.filter(p=>p.status==="open").length}</strong></div></div>
 <div className="section-head"><div><h2>{user.role==="client"?"Your projects":"Available & assigned projects"}</h2><p className="muted">Select a project to manage its workflow.</p></div>{user.role==="client"&&<button onClick={()=>setPage("new")}>＋ New project</button>}</div>
 <div className="grid">{projects.map(p=><article className="project-card" key={p._id}><div className="card-top"><span className={`status ${p.status}`}>{p.status}</span><span className="muted small">{new Date(p.createdAt).toLocaleDateString()}</span></div><h3>{p.title}</h3><p>{p.description}</p><div className="card-meta"><b>{money(p.budget)}</b><span>{p.freelancer?.name||"Awaiting freelancer"}</span></div><button className="secondary full" onClick={()=>openDetails(p)}>Open workspace →</button></article>)}</div>
 {!projects.length&&<div className="empty">No projects yet. {user.role==="client"?"Create your first project to get started.":"Check back when clients publish projects."}</div>}</>;
}
