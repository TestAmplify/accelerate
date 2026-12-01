'use client';
import {useEffect, useState} from 'react';
import '../failure-triage/triage.css';
import './exercise.css';

export default function Exercise({checks,criterion}) {
  const [answer,setAnswer] = useState(null);
  const [variant,setVariant] = useState('baseline');
  const [live,setLive] = useState(false);
  const [code,setCode] = useState('');
  const [ready,setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');

  async function analyze(next) {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/student-coverage',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({variant:next,live,...(live?{courseCode:code}:{})})});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setVariant(next);
      setAnswer(data);
    } catch (e) { setError(e.message || 'Could not connect. Try again.'); }
    finally { setBusy(false); }
  }

  const report = answer?.report;
  return <><header className="masthead"><div className="header-inner"><a href="/" aria-label="QA Agent Lab home"><img src="/brand/accelerate-reversed.png" width="155" height="30" alt="Accelerate"/></a><div className="programme">AI-First QA Engineer Accelerator<span>QA Agent Lab</span></div></div></header>
    <main className="triage day48"><a href="/">← QA Agent Lab</a><p className="eyebrow">Week 10 / Day 48</p>
    <h1>Coverage Analysis Agent</h1><p className="lead">The Meridian quote test is green. Before signing off, can you tell which promises it actually checked?</p>
    <div className="triage-layout"><section className="card"><h2>The quote requirement</h2>
    <p className="subtle">Week 1 · AC2 · Driver details</p><blockquote>{criterion}</blockquote>
    <h3>Three checks for this exercise</h3><ol>{checks.map(c=><li key={c.id}>{c.label}.</li>)}</ol>
    <p>The test fills all four fields, checks Continue, then presses Tab. An assertion tells Playwright which result to verify.</p>
    <pre><code>{"await expect(next, 'continue-ready').toBeEnabled();\nawait years.press('Tab');"}</code></pre>
    <p className="subtle">Each option analyzes a saved Chromium run of the Day 47 Meridian practice form. The comparison covers these three checks in one test.</p>
    <fieldset disabled={busy || !ready}><label className="triage-check"><input type="checkbox" checked={live} onChange={e=>{setLive(e.target.checked);setError('');setAnswer(null);setVariant('baseline');}}/> Review with live DeepSeek</label>
    {live&&<><label htmlFor="coverage-code">Course access code</label><input id="coverage-code" type="password" autoComplete="off" value={code} maxLength={128} onChange={e=>setCode(e.target.value)}/></>}
    <button className="button wine" disabled={live && !code} onClick={()=>analyze('baseline')}>{report?'Return to baseline':'Analyze baseline coverage'}</button></fieldset>
    {error&&<p role="alert">{error}</p>}</section>
    <section className="card triage-decision" aria-busy={busy} aria-live="polite">
    {busy?<h2>Checking the run evidence…</h2>:!report?<><h2>What did the test miss?</h2><p>Analyze the baseline to see the evidence and choose the next assertion.</p></>:<>
    <p className="eyebrow">{answer.mode} · {variant==='baseline'?'Baseline':variant==='email'?'Email assertion added':'Name assertion added'}</p>
    <h2>{report.gaps.length} open {report.gaps.length===1?'gap':'gaps'}</h2>
    <p><strong>{report.asserted} of {checks.length} checks asserted</strong> · Playwright test <strong>{report.status}</strong></p>
    {variant!=='baseline'&&<p>{variant==='email'?'The new assertion caught the email disappearing. We gained coverage and found a defect in the practice form.':'The new assertion confirmed the name stayed filled. The higher-risk email behavior is still unchecked.'}</p>}
    <h3>Gaps by business risk</h3><ol>{report.gaps.map(g=><li key={g.id}><strong>{g.risk} · {g.label}</strong><br/>{g.reason}</li>)}</ol>
    <h3>Assertion evidence</h3>{report.rows.filter(r=>r.assertion).map(r=><div className="evidence-line" key={r.id}>
    <p><strong>{r.label}</strong><br/>quote.spec.cjs · line {r.assertion.line} · {r.assertion.status}</p>
    <pre><code>{r.assertion.code}</code></pre>
    {r.assertion.received!==undefined&&<p>Expected <code>casey@example.com</code>. Received <code>{JSON.stringify(r.assertion.received)}</code> (empty field).</p>}</div>)}
    {variant==='baseline'?<><h3>Try one more assertion</h3><p>Choose one check after Tab. Compare the same test with that single assertion added.</p><div className="actions"><button className="button wine" onClick={()=>analyze('email')}>Add email assertion</button><button className="button secondary" onClick={()=>analyze('name')}>Add driver-name assertion</button></div></>:
    <p><strong>Next action</strong> · {variant==='email'?'Give the failed comparison to the tester for defect review. After a fix, rerun it. The driver-name check is still open.':'Return to the baseline and try the email assertion to investigate the known risk.'}</p>}</>}
    </section></div></main></>;
}
