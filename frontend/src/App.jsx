import React, { useEffect, useState } from "react";
import "./style.css";
import API from "./api/client";
import { errorMessage } from "./utils/format";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";
import ProjectForm from "./components/ProjectForm";
import ProjectWorkspace from "./components/ProjectWorkspace";

export default function App() {
 const [token,setToken]=useState(localStorage.getItem("ws_token")||"");
 const [user,setUser]=useState(JSON.parse(localStorage.getItem("ws_user")||"null"));
 const [page,setPage]=useState("dashboard"), [projects,setProjects]=useState([]), [selected,setSelected]=useState(null);
 const [items,setItems]=useState({proposals:[],tasks:[],milestones:[],changes:[]});
 const [busy,setBusy]=useState(false), [notice,setNotice]=useState("");
 const [auth,setAuth]=useState({name:"",email:"",password:"",role:"client"}), [isRegister,setIsRegister]=useState(true);
 const [projectForm,setProjectForm]=useState({title:"",description:"",budget:"",deadline:""});
 const [proposalForm,setProposalForm]=useState({coverLetter:"",bidAmount:"",estimatedDays:"7"});
 const [taskForm,setTaskForm]=useState({title:"",description:"",dueDate:""}), [mileForm,setMileForm]=useState({title:"",description:"",dueDate:""});
 const [changeForm,setChangeForm]=useState({title:"",description:""}), [deliveryNote,setDeliveryNote]=useState(""), [reviewNote,setReviewNote]=useState(""), [deliveryFiles,setDeliveryFiles]=useState([]);
 const loadProjects=async()=>{const r=await API.get("/projects");setProjects(r.data);};
 const loadDetails=async p=>{setSelected(p);const [tasks,milestones,changes]=await Promise.all([API.get(`/tasks/${p._id}`).catch(()=>({data:[]})),API.get(`/milestones/${p._id}`).catch(()=>({data:[]})),API.get(`/changes/${p._id}`).catch(()=>({data:[]}))]);let proposals=[];if(user?.role==="client")proposals=(await API.get(`/proposals/${p._id}`).catch(()=>({data:[]}))).data;setItems({tasks:tasks.data,milestones:milestones.data,changes:changes.data,proposals});setPage("details");};
 useEffect(()=>{if(token)loadProjects().catch(e=>setNotice(errorMessage(e)));},[token]);
 const authSubmit=async e=>{e.preventDefault();setBusy(true);setNotice("");try{const r=await API.post(`/auth/${isRegister?"register":"login"}`,auth);localStorage.setItem("ws_token",r.data.token);localStorage.setItem("ws_user",JSON.stringify(r.data.user));setToken(r.data.token);setUser(r.data.user);setNotice("Welcome to WorkSync!");setPage("dashboard");}catch(e){setNotice(errorMessage(e));}finally{setBusy(false);}};
 const logout=()=>{localStorage.removeItem("ws_token");localStorage.removeItem("ws_user");setToken("");setUser(null);setProjects([]);setSelected(null);};
 const createProject=async e=>{e.preventDefault();try{await API.post("/projects",{...projectForm,budget:Number(projectForm.budget)});setProjectForm({title:"",description:"",budget:"",deadline:""});await loadProjects();setPage("dashboard");setNotice("Project published.");}catch(e){setNotice(errorMessage(e));}};
 const submitProposal=async e=>{e.preventDefault();try{await API.post("/proposals",{project:selected._id,...proposalForm,bidAmount:Number(proposalForm.bidAmount),estimatedDays:Number(proposalForm.estimatedDays)});setNotice("Proposal submitted.");}catch(e){setNotice(errorMessage(e));}};
 const reviewProposal=async(id,status)=>{try{await API.put(`/proposals/${id}`,{status});const p=await API.get(`/projects/${selected._id}`);await loadProjects();await loadDetails(p.data);setNotice(`Proposal ${status}.`);}catch(e){setNotice(errorMessage(e));}};
 const createTask=async e=>{e.preventDefault();try{await API.post("/tasks",{project:selected._id,...taskForm});setTaskForm({title:"",description:"",dueDate:""});await loadDetails(selected);setNotice("Task created.");}catch(e){setNotice(errorMessage(e));}};
 const createMilestone=async e=>{e.preventDefault();try{await API.post("/milestones",{project:selected._id,...mileForm});setMileForm({title:"",description:"",dueDate:""});await loadDetails(selected);setNotice("Milestone created.");}catch(e){setNotice(errorMessage(e));}};
 const createChange=async e=>{e.preventDefault();try{await API.post("/changes",{project:selected._id,...changeForm});setChangeForm({title:"",description:""});await loadDetails(selected);setNotice("Change request submitted.");}catch(e){setNotice(errorMessage(e));}};
 const updateStatus=async(type,id,status)=>{try{const path=type==="change"?`/changes/${id}/approve`:`/${type==="task"?"tasks":"milestones"}/${id}`;await API.put(path,{status});await loadDetails(selected);setNotice("Status updated.");}catch(e){setNotice(errorMessage(e));}};
 const deleteTask=async id=>{try{await API.delete(`/tasks/${id}`);await loadDetails(selected);setNotice("Task deleted.");}catch(e){setNotice(errorMessage(e));}};
 const submitDelivery=async e=>{e.preventDefault();try{if(deliveryFiles.length){const fd=new FormData();deliveryFiles.forEach(f=>fd.append("files",f));await API.post(`/projects/${selected._id}/files`,fd,{headers:{"Content-Type":"multipart/form-data"}});}await API.post(`/projects/${selected._id}/submit`,{note:deliveryNote});setDeliveryFiles([]);const p=await API.get(`/projects/${selected._id}`);setDeliveryNote("");await loadProjects();await loadDetails(p.data);setNotice("Project submitted to the client for review.");}catch(e){setNotice(errorMessage(e));}};
 const reviewDelivery=async decision=>{try{await API.post(`/projects/${selected._id}/review`,{decision,note:reviewNote});const p=await API.get(`/projects/${selected._id}`);setReviewNote("");await loadProjects();await loadDetails(p.data);setNotice(decision==="approve"?"Project approved and completed.":"Changes requested from freelancer.");}catch(e){setNotice(errorMessage(e));}};
 const openDetails=p=>loadDetails(p).catch(e=>setNotice(errorMessage(e)));
 if(!token)return <AuthPage {...{isRegister,setIsRegister,auth,setAuth,authSubmit,busy,notice}}/>;
 return <div className="app"><aside className="sidebar"><div className="brand">Work<span>Sync</span></div><p className="muted small">PROJECT WORKSPACE</p><button className={page==="dashboard"?"nav active":"nav"} onClick={()=>{setPage("dashboard");setSelected(null);}}>▦ Dashboard</button>{user.role==="client"&&<button className={page==="new"?"nav active":"nav"} onClick={()=>setPage("new")}>＋ Create project</button>}<div className="side-bottom"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div><b>{user.name}</b><small>{user.role}</small></div><button className="logout" onClick={logout}>Log out</button></div></aside>
 <main className="content"><header><div><p className="muted small">WORKSPACE / {page.toUpperCase()}</p><h1>{page==="dashboard"?"Dashboard":page==="new"?"Create a project":selected?.title||"Project details"}</h1></div><span className="role-pill">{user.role}</span></header>{notice&&<div className="toast" role="status" onClick={()=>setNotice("")}>{notice}<button aria-label="Dismiss" onClick={e=>{e.stopPropagation();setNotice("");}}>×</button></div>}
 {page==="dashboard"&&<Dashboard {...{user,projects,setPage,openDetails}}/>}
 {page==="new"&&<ProjectForm {...{projectForm,setProjectForm,createProject}}/>}
 {page==="details"&&selected&&<ProjectWorkspace {...{selected,user,items,setPage,proposalForm,setProposalForm,submitProposal,deliveryNote,setDeliveryNote,submitDelivery,deliveryFiles,setDeliveryFiles,reviewNote,setReviewNote,reviewDelivery,reviewProposal,taskForm,setTaskForm,createTask,updateStatus,deleteTask,mileForm,setMileForm,createMilestone,changeForm,setChangeForm,createChange}}/>}
 </main></div>;
}
