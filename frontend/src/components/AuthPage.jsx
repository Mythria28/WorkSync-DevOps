import React from "react";
export default function AuthPage({ isRegister, setIsRegister, auth, setAuth, authSubmit, busy, notice }) {
  return <main className="auth-shell"><section className="auth-card"><div className="brand">Work<span>Sync</span></div><p className="muted">A simple workspace for clients and freelancers.</p><h1>{isRegister ? "Create your account" : "Welcome back"}</h1><form onSubmit={authSubmit}>
    {isRegister && <label>Full name<input required value={auth.name} onChange={e=>setAuth({...auth,name:e.target.value})} placeholder="Your name"/></label>}
    <label>Email<input required type="email" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})} placeholder="you@example.com"/></label>
    <label>Password<input required type="password" minLength="8" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})} placeholder="At least 8 characters"/></label>
    {isRegister && <label>Account type<select value={auth.role} onChange={e=>setAuth({...auth,role:e.target.value})}><option value="client">Client</option><option value="freelancer">Freelancer</option></select></label>}
    <button disabled={busy}>{busy ? "Please wait..." : isRegister ? "Create account" : "Log in"}</button></form>
    <p className="switch">{isRegister ? "Already registered?" : "New to WorkSync?"} <a onClick={()=>setIsRegister(!isRegister)}>{isRegister ? "Log in" : "Create account"}</a></p>{notice && <p className="notice">{notice}</p>}</section></main>;
}
