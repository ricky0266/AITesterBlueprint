import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

async function request(path, body) {
  const response = await fetch(path, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed.");
  return data;
}

function App() {
  const [page, setPage] = useState("home");
  const [issueKey, setIssueKey] = useState("");
  const [plan, setPlan] = useState(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [jiraForm, setJiraForm] = useState({ baseUrl: "", email: "", token: "" });
  const [groqKey, setGroqKey] = useState("");
  const [connection, setConnection] = useState("");

  useEffect(() => {
    if (!import.meta.env.DEV) return;

    request("/api/dev-config")
      .then(({ jiraBaseUrl, jiraEmail, jiraToken, groqApiKey }) => {
        setJiraForm((current) => ({
          ...current,
          baseUrl: current.baseUrl || jiraBaseUrl,
          email: current.email || jiraEmail,
          token: current.token || jiraToken
        }));
        setGroqKey((current) => current || groqApiKey);
      })
      .catch((error) => {
        setMessage(`Could not load local .env settings: ${error.message}`);
      });
  }, []);

  function showSettings() {
    setPage("settings");
    setMessage("");
  }

  async function generatePlan(event) {
    event.preventDefault();
    setBusy("generate");
    setMessage("");
    try {
      const result = await request("/api/test-plan", { issueKey, jira: jiraForm, groqApiKey: groqKey });
      setPlan(result.testPlan);
      setSourceUrl(result.sourceUrl);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy("");
    }
  }

  async function testJira() {
    setBusy("jira");
    setConnection("");
    setMessage("");
    try {
      const result = await request("/api/jira/test", jiraForm);
      setConnection(result.message);
    } catch (error) {
      setConnection(error.message);
    } finally {
      setBusy("");
    }
  }

  async function testGroq() {
    setBusy("groq");
    setConnection("");
    setMessage("");
    try {
      const result = await request("/api/groq/test", { apiKey: groqKey });
      setConnection(result.message);
    } catch (error) {
      setConnection(error.message);
    } finally {
      setBusy("");
    }
  }

  async function testOllama() {
    setBusy("ollama");
    setConnection("");
    setMessage("");
    try {
      const result = await request("/api/ollama/test", {});
      setConnection(result.message);
    } catch (error) {
      setConnection(error.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setPage("home")} aria-label="TestPlan Studio home">
          <span className="brand-mark">T</span>
          <span>TestPlan <b>Studio</b></span>
        </a>
        <nav aria-label="Main navigation">
          <button className={page === "home" ? "nav-link active" : "nav-link"} onClick={() => setPage("home")}>Generator</button>
          <button className={page === "settings" ? "nav-link active" : "nav-link"} onClick={showSettings}>Settings</button>
        </nav>
        <span className="secure-label"><span className="secure-dot" /> Credentials stay in memory</span>
      </header>

      <section className="intro">
        <div className="eyebrow"><span className="sparkle">✳</span> QA WORKSPACE</div>
        <h1>{page === "home" ? <>Turn Jira issues into<br /><span>thoughtful test plans.</span></> : <>Your integrations,<br /><span>one secure place.</span></>}</h1>
        <p>{page === "home" ? "Start with an issue key. Get a structured draft your team can review." : "Connect Jira and choose how your test plans are generated."}</p>
      </section>

      {page === "home" ? (
        <section className="workspace">
          <form className="composer card" onSubmit={generatePlan}>
            <label htmlFor="issue-key">Jira issue</label>
            <div className="input-row">
              <span className="jira-symbol">◈</span>
              <input id="issue-key" value={issueKey} onChange={(event) => setIssueKey(event.target.value)} placeholder="e.g. QA-123" autoComplete="off" />
              <button className="primary-button" disabled={Boolean(busy) || !issueKey.trim()}>{busy === "generate" ? <><span className="spinner" /> Generating</> : <>Generate plan <span aria-hidden="true">→</span></>}</button>
            </div>
            <div className="form-note"><span className="info-icon">i</span> Read-only Jira access · Issue details go to Groq for generation · Drafts need human review</div>
          </form>

          {message && <div className="notice error" role="alert">{message}</div>}

          <section className="result card" aria-live="polite">
            {plan ? (
              <>
                <div className="result-heading">
                  <div><div className="eyebrow">GENERATED TEST PLAN</div><h2>{issueKey.toUpperCase()}</h2></div>
                  {sourceUrl && <a className="source-link" href={sourceUrl} target="_blank" rel="noreferrer">View Jira issue ↗</a>}
                </div>
                <pre className="plan-content">{plan}</pre>
              </>
            ) : busy === "generate" ? (
              <div className="empty-state"><span className="large-spinner" /><h2>Reading your Jira issue</h2><p>Gathering requirements and preparing your draft.</p></div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">✳</div>
                <h2>Your test plan will appear here</h2>
                <p>Enter a Jira issue key above to get started.</p>
                <div className="template-chip"><span className="doc-icon">▤</span> Uses your supplied test plan template</div>
              </div>
            )}
          </section>
          <div className="disclaimer"><span>✦</span> Every plan is a draft. Review assumptions and open questions before sign-off.</div>
        </section>
      ) : (
        <section className="settings-grid">
          <article className="card settings-card">
            <div className="card-title"><span className="integration-icon jira-color">◈</span><div><h2>Jira connection</h2><p>Read issue details securely from your workspace.</p></div></div>
            <label>Jira base URL<input value={jiraForm.baseUrl} onChange={(event) => setJiraForm({ ...jiraForm, baseUrl: event.target.value })} placeholder="https://your-team.atlassian.net" /></label>
            <label>Email<input value={jiraForm.email} onChange={(event) => setJiraForm({ ...jiraForm, email: event.target.value })} placeholder="you@company.com" /></label>
            <label>API token<input type="password" value={jiraForm.token} onChange={(event) => setJiraForm({ ...jiraForm, token: event.target.value })} placeholder="Enter Jira API token" autoComplete="new-password" /></label>
            <div className="settings-footer"><span className="muted-status">Credentials clear when this page is refreshed</span><button className="secondary-button" onClick={testJira} disabled={Boolean(busy)}>{busy === "jira" ? "Testing…" : "Test connection"}</button></div>
          </article>

          <article className="card settings-card">
            <div className="card-title"><span className="integration-icon ai-color">✦</span><div><h2>AI generation</h2><p>Choose an available provider for test plan drafts.</p></div></div>
            <div className="provider-row">
              <div><strong>Ollama</strong><small>Local connection · localhost:11434</small></div>
              <button className="text-button" onClick={testOllama} disabled={Boolean(busy)}>{busy === "ollama" ? "Testing…" : "Test local"}</button>
            </div>
            <div className="provider-row groq-row">
              <div><strong>Groq.com</strong><small>Enter your API key for this session</small></div>
              <div className="groq-actions">
                <input aria-label="Groq API key" type="password" value={groqKey} onChange={(event) => setGroqKey(event.target.value)} placeholder="Enter API key" autoComplete="new-password" />
                <button className="text-button" onClick={testGroq} disabled={Boolean(busy)}>{busy === "groq" ? "Testing…" : "Test Groq"}</button>
              </div>
            </div>
            {connection && <div className={["failed", "unavailable", "rejected", "denied", "error"].some((word) => connection.toLowerCase().includes(word)) ? "connection-status bad" : "connection-status"} role="status">{connection}</div>}
            <div className="security-note"><span>♢</span> Keys stay in page memory and clear on refresh. The backend forwards them to Jira/Groq as needed; they are not saved in browser storage.</div>
          </article>
          {message && <div className="notice error settings-error" role="alert">{message}</div>}
        </section>
      )}
      <footer className="page-footer"><span>TESTPLAN STUDIO</span><span>Make quality part of the plan.</span></footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
