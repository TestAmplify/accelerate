"use client";
import { useState } from "react";
import example from "../../examples/meridian-day46-failure.json";
import "./triage.css";

const labels = {test_defect:"Test defect", product_defect:"Product defect", environment:"Environment issue", suspected_flake:"Suspected flake", insufficient_evidence:"More evidence needed"};
function Findings({title, items}) {
  if (!items?.length) return null;
  return <section><h3>{title}</h3><ul>{items.map((item,i)=><li key={i}>{item}</li>)}</ul></section>;
}
export default function FailureTriage() {
  const [source,setSource]=useState("meridian"), [live,setLive]=useState(false);
  const [failure,setFailure]=useState(""), [expected,setExpected]=useState(""), [code,setCode]=useState("");
  const [busy,setBusy]=useState(false), [answer,setAnswer]=useState(null), [error,setError]=useState("");
  function reset(){setAnswer(null);setError("");}
  function choose(next){setSource(next);setLive(next==="paste");reset();}
  async function analyze(event){
    event.preventDefault();reset();setBusy(true);
    const input={source,mode:live?"live":"rules"};
    if(live)input.courseCode=code;
    if(source==="paste")Object.assign(input,{failure,expected});
    try {
      const response=await fetch("/api/student-triage",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error);
      setAnswer(data);
    }catch(e){setError(e.message || "The lab could not connect. Please try again.");}
    finally{setBusy(false);}
  }
  const result=answer?.result;
  return <><header className="masthead"><div className="header-inner"><a href="/" aria-label="QA Agent Lab home"><img src="/brand/accelerate-reversed.png" width="155" height="30" alt="Accelerate"/></a><div className="programme">AI-First QA Engineer Accelerator<span>QA Agent Lab</span></div></div></header>
  <main className="triage"><a href="/">← QA Agent Lab</a><p className="eyebrow">Week 10 / Day 46-B</p><h1>Failure Triage Agent</h1><p className="lead">A test failed. Compare what the test expected with what actually happened, then decide what to check next.</p>
  <div className="triage-layout"><form className="card" onSubmit={analyze}><fieldset disabled={busy}><legend>Investigate a failure</legend>
  <div className="triage-switch">{[["meridian","Try the Meridian example"],["paste","Paste my failure"],["retention","Meridian email defect"]].map(([id,text])=><button type="button" key={id} aria-pressed={source===id} onClick={()=>choose(id)}>{text}</button>)}</div>
  {source==="meridian"?<><h3>Meridian quote form</h3><p>{example.observedSteps[1].action}. The test checks the Continue button.</p><h4>Failure output</h4><pre>{example.tests[0].assertions[0].text+"\nExpected: disabled\nReceived: enabled"}</pre><h4>Agreed behavior · AC2</h4><p>{example.requirements[0].text}</p>
  <label className="triage-check"><input type="checkbox" checked={live} onChange={e=>{setLive(e.target.checked);reset()}}/> Analyze with live DeepSeek</label></>:source==="retention"?<><h3>Meridian email retention</h3><p>Two recorded runs on the Day 47-A local practice form lost the entered email. AC2 says the values should stay visible. Analyze the saved evidence to decide whether to draft a defect report.</p></>:<>
  <label htmlFor="failure">Failure output</label><textarea id="failure" rows="5" required maxLength={2500} value={failure} onChange={e=>{setFailure(e.target.value);reset()}} placeholder="Paste a sanitized error message or failed assertion."/>
  <label htmlFor="expected">Agreed behavior (optional)</label><textarea id="expected" rows="3" maxLength={2500} value={expected} onChange={e=>{setExpected(e.target.value);reset()}} placeholder="What should the application do?"/></>}
  {live?<><label htmlFor="course-code">Course access code</label><input id="course-code" type="password" required maxLength={128} autoComplete="off" value={code} onChange={e=>setCode(e.target.value)}/><p className="subtle">Live analysis sends the evidence to DeepSeek using the course account. Use fictional or sanitized logs. Remove credentials and customer details.</p></>:<p className="subtle">This practice run uses the Day 46 local rules. No course code is needed.</p>}
  <button className="button wine" type="submit" disabled={busy}>{busy?"Analyzing…":"Analyze failure"}</button></fieldset>{error&&<p role="alert" className="note">{error}</p>}</form>
  <div className="card triage-decision" aria-live="polite" aria-busy={busy}><p className="eyebrow">Triage decision</p>{result?<><p className="subtle">{answer.mode==="live"?"Live DeepSeek":"Day 46 local rules"}</p><h2>{labels[result.classification]}</h2><p>{result.summary}</p><p><strong>Confidence</strong> · {result.confidence} (estimate)</p><Findings title="Evidence" items={result.observations}/><Findings title="Next action" items={result.nextChecks}/><Findings title="Still needed" items={result.missingInformation}/>{source==="retention"&&result.classification==="product_defect"&&<a className="button wine" href="/defect-report">Open defect report exercise</a>}</>:<><h2>{busy?"Reviewing your evidence…":"What caused the failure?"}</h2><p>Run the analysis to see the proposed cause, supporting evidence, and next action.</p></>}</div></div></main></>;
}
