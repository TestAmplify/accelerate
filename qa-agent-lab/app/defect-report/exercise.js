"use client";
import {useState,useEffect} from "react";
import "../failure-triage/triage.css";
import "./report.css";

export default function Exercise({notes,verifiedStep,verifiedOutcome}) {
  const [ready,setReady]=useState(false);
  useEffect(()=>setReady(true),[]);
  const [attached,setAttached]=useState(false),[live,setLive]=useState(false),[code,setCode]=useState("");
  const [answer,setAnswer]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
  function reset(){setAnswer(null);setError("");}
  async function generate(event) {
    event.preventDefault();setBusy(true);reset();
    try {
      const res=await fetch("/api/student-defect",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:live?"live":"rules",includeFinalStep:attached,...(live?{courseCode:code}:{})})});
      const data=await res.json();if(!res.ok)throw new Error(data.error);
      setAnswer(data);
    } catch(e){setError(e.message || "Could not connect. Please try again.");} finally {setBusy(false);}
  }
  const draft=answer?.draft;
  return <><header className="masthead"><div className="header-inner"><a href="/" aria-label="QA Agent Lab home"><img src="/brand/accelerate-reversed.png" width="155" height="30" alt="Accelerate"/></a><div className="programme">AI-First QA Engineer Accelerator<span>QA Agent Lab</span></div></div></header>
  <main className="triage report"><a href="/">← QA Agent Lab</a><p className="eyebrow">Week 10 / Day 47-B</p>
  <h1>Defect Report Agent</h1><p className="lead">Could a developer reproduce this from your notes? Draft a report, look for the missing action, then check the tester’s record.</p>
  <div className="triage-layout"><form onSubmit={generate} className="card"><fieldset disabled={busy || !ready}>
  <legend>Meridian handoff</legend><p className="subtle">Day 47-A · Local training form</p>
  <p><strong>Triage decision · Product defect</strong><br/>Two independent runs lost the email that the requirement says should stay visible.</p>
  <h3>Notes for the report agent</h3><h4>Agreed behavior · AC2</h4><p>{notes.expected}</p>
  <h4>Observed result</h4><p>{attached?verifiedOutcome:notes.actual}</p>
  <h4>Recorded actions</h4><ol>{[...notes.steps,...(attached?[verifiedStep]:[])].map(s=><li key={s}>{s}</li>)}</ol>
  <details><summary>Inspect the two email screenshots</summary>{["before","after"].map(t=><figure key={t}><figcaption>Email {t} the value disappeared</figcaption><img src={"/day47/email-"+t+".png"} alt={t==="before"?"Email contains casey@example.com":"The visible Email field is empty"}/></figure>)}</details>
  <details><summary>Inspect the tester’s verified final step</summary><p>{verifiedStep}</p><p>{verifiedOutcome}</p><button type="button" className="button secondary" onClick={()=>{setAttached(!attached);reset();}}>{attached?"Remove final step":"Attach verified step"}</button></details>
  <label className="triage-check"><input type="checkbox" checked={live} onChange={e=>{setLive(e.target.checked);reset();}}/> Draft with live DeepSeek</label>
  {live?<><label htmlFor="report-code">Course access code</label><input id="report-code" type="password" required maxLength={128} autoComplete="off" value={code} onChange={e=>setCode(e.target.value)}/><p className="subtle">DeepSeek reviews these notes, selects the supporting evidence and proposes severity. The lab checks whether the verified trigger is among the selected steps.</p></>:<p className="subtle">Practice rules · No access code needed.</p>}
  <button type="submit" className="button wine" disabled={busy}>{busy?"Drafting…":"Draft defect report"}</button>
  </fieldset>{error&&<p role="alert">{error}</p>}</form>
  <section className="card triage-decision" aria-live="polite" aria-busy={busy}><p className="eyebrow">Tester review</p>
  {draft?<><p className="subtle">{answer.mode==="live"?"Live DeepSeek":"Practice rules"} · Draft</p><h2>{draft.title}</h2>
  <div className="note"><h3>{attached?"Review the reproduction steps":"Missing trigger step"}</h3><p>{attached?"Compare each action below with the tester’s record before sharing the draft.":draft.missingInformation[0]}</p></div>
  <h3>Expected</h3><p>{draft.expected}</p><h3>Actual</h3><p>{draft.actual}</p><h3>Steps to reproduce</h3><ol>{draft.steps.map(s=><li key={s.sourceId}>{s.action}</li>)}</ol>
  <p><strong>Proposed severity</strong> · {draft.severity}<br/><strong>Reproduction</strong> · {draft.reproductionStatus.replaceAll("_"," ")}</p>
  <h3>Still to verify</h3><ul>{draft.missingInformation.map((s,i)=><li key={i}>{s}</li>)}</ul></>:<><h2>Your draft report</h2><p>Start with the initial notes. See whether they tell a developer exactly how to reproduce the missing email.</p></>}
  </section></div></main></>;
}
