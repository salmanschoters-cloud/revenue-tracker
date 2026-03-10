import { useState, useEffect } from "react";

const SOURCES = ["ChatHub", "Appointment", "Walk-in", "School Visit", "Referral", "Warm Leads", "Installment", "Other"];
const STATUSES = ["Idea", "Planning", "In Progress", "Monitoring", "Done", "Stalled"];
const COMPLEXITIES = ["Simple", "Medium", "Complex"];
const TIMELINES = ["Immediate", "Short-term", "Long-term"];
const IMPACTS = ["High", "Medium", "Low"];

const STATUS_COLORS = {
  "Idea": "#6b7280",
  "Planning": "#3b82f6",
  "In Progress": "#f59e0b",
  "Monitoring": "#8b5cf6",
  "Done": "#10b981",
  "Stalled": "#ef4444",
};

const SOURCE_COLORS = {
  "ChatHub": "#06b6d4",
  "Appointment": "#3b82f6",
  "Walk-in": "#10b981",
  "School Visit": "#f59e0b",
  "Referral": "#8b5cf6",
  "Warm Leads": "#f97316",
  "Installment": "#ec4899",
  "Other": "#6b7280",
};

const defaultImprovement = () => ({
  id: Date.now().toString(),
  source: "ChatHub",
  title: "",
  problem: "",
  workaround: "",
  impact: "",
  complexity: "Medium",
  impactLevel: "Medium",
  timeline: "Short-term",
  status: "Planning",
  dueDate: "",
  createdAt: new Date().toISOString().slice(0, 10),
  linkedIdeaIds: [],
});

const defaultIdea = () => ({
  id: Date.now().toString(),
  source: "ChatHub",
  content: "",
  createdAt: new Date().toISOString().slice(0, 10),
  converted: false,
});

// localStorage helpers
const lsGet = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
};
const lsSet = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

export default function App() {
  const [tab, setTab] = useState("board");
  const [improvements, setImprovements] = useState(() => lsGet("improvements", []));
  const [ideas, setIdeas] = useState(() => lsGet("ideas", []));
  const [modal, setModal] = useState(null);
  const [filterSource, setFilterSource] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [ideaDraft, setIdeaDraft] = useState({ source: "ChatHub", content: "" });
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const saveImprovement = (data) => {
    let updated;
    if (improvements.find(i => i.id === data.id)) {
      updated = improvements.map(i => i.id === data.id ? data : i);
    } else {
      updated = [data, ...improvements];
    }
    setImprovements(updated);
    lsSet("improvements", updated);
    setModal(null);
    showToast("Improvement saved ✓");
  };

  const deleteImprovement = (id) => {
    const updated = improvements.filter(i => i.id !== id);
    setImprovements(updated);
    lsSet("improvements", updated);
    setModal(null);
    showToast("Deleted");
  };

  const saveIdea = () => {
    if (!ideaDraft.content.trim()) return;
    const newIdea = { ...defaultIdea(), ...ideaDraft, id: Date.now().toString() };
    const updated = [newIdea, ...ideas];
    setIdeas(updated);
    lsSet("ideas", updated);
    setIdeaDraft({ source: ideaDraft.source, content: "" });
    showToast("Idea dumped ✓");
  };

  const deleteIdea = (id) => {
    const updated = ideas.filter(i => i.id !== id);
    setIdeas(updated);
    lsSet("ideas", updated);
  };

  const promoteIdea = (idea) => {
    const newImp = { ...defaultImprovement(), id: Date.now().toString(), source: idea.source, title: idea.content.slice(0, 60), problem: idea.content };
    setModal({ type: "improvement", data: newImp });
    const updated = ideas.map(i => i.id === idea.id ? { ...i, converted: true } : i);
    setIdeas(updated);
    lsSet("ideas", updated);
  };

  const filtered = improvements.filter(i =>
    (filterSource === "All" || i.source === filterSource) &&
    (filterStatus === "All" || i.status === filterStatus)
  );

  return (
    <div style={{ background: "#0a0a0f", minHeight: "100vh", fontFamily: "'DM Mono', 'Fira Code', monospace", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #0a0a0f; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
        textarea, input, select { font-family: 'DM Mono', monospace; }
        .tab-btn { background: none; border: none; cursor: pointer; padding: 10px 20px; font-family: 'Syne', sans-serif; font-weight: 600; font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; transition: all 0.2s; }
        .tab-btn.active { color: #fff; border-bottom: 2px solid #fff; }
        .tab-btn:not(.active) { color: #4a5568; border-bottom: 2px solid transparent; }
        .tab-btn:not(.active):hover { color: #718096; }
        .chip { display: inline-flex; align-items: center; padding: 2px 10px; border-radius: 4px; font-size: 11px; font-weight: 500; letter-spacing: 0.05em; }
        .btn { border: none; cursor: pointer; font-family: 'Syne', sans-serif; font-weight: 600; letter-spacing: 0.05em; transition: all 0.15s; }
        .btn-primary { background: #fff; color: #0a0a0f; padding: 8px 18px; border-radius: 6px; font-size: 13px; }
        .btn-primary:hover { background: #e2e8f0; }
        .btn-primary:disabled { background: #2d2d45; color: #6b7280; cursor: not-allowed; }
        .btn-ghost { background: transparent; color: #6b7280; padding: 6px 14px; border-radius: 6px; font-size: 12px; border: 1px solid #1e1e2e; }
        .btn-ghost:hover { background: #1a1a2e; color: #e2e8f0; }
        .btn-danger { background: transparent; color: #ef4444; padding: 6px 14px; border-radius: 6px; font-size: 12px; border: 1px solid #3f1a1a; }
        .btn-danger:hover { background: #1a0a0a; }
        .card { background: #0f0f1a; border: 1px solid #1e1e2e; border-radius: 10px; transition: border-color 0.2s; }
        .card:hover { border-color: #2d2d45; }
        .imp-card { cursor: pointer; }
        .imp-card:hover { border-color: #333355; }
        .field-label { font-size: 11px; color: #4a5568; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px; font-family: 'Syne', sans-serif; font-weight: 600; }
        .field-input { background: #0a0a0f; border: 1px solid #1e1e2e; border-radius: 6px; color: #e2e8f0; padding: 8px 12px; width: 100%; font-size: 13px; outline: none; transition: border-color 0.2s; }
        .field-input:focus { border-color: #3a3a5c; }
        textarea.field-input { resize: vertical; min-height: 80px; line-height: 1.6; }
        select.field-input option { background: #0f0f1a; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 20px; backdrop-filter: blur(4px); }
        .modal-box { background: #0f0f1a; border: 1px solid #2d2d45; border-radius: 14px; width: 100%; max-width: 620px; max-height: 90vh; overflow-y: auto; }
        .overdue { border-left: 2px solid #ef4444 !important; }
        .toast { position: fixed; bottom: 28px; right: 28px; background: #1a1a2e; border: 1px solid #2d2d45; color: #e2e8f0; padding: 12px 20px; border-radius: 8px; font-size: 13px; z-index: 200; animation: slideUp 0.2s ease; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .source-badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 500; }
        .idea-item { border-left: 2px solid; padding: 12px 16px; background: #0a0a0f; border-radius: 0 8px 8px 0; margin-bottom: 8px; }
        .progress-bar { background: #1e1e2e; border-radius: 2px; height: 4px; overflow: hidden; }
        .progress-fill { height: 100%; border-radius: 2px; transition: width 0.3s; }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #1a1a2e", padding: "0 28px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 20, paddingBottom: 8 }}>
            <div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18, color: "#fff", letterSpacing: "-0.02em" }}>
                REVENUE IMPROVEMENT <span style={{ color: "#6b7280" }}>TRACKER</span>
              </div>
              <div style={{ fontSize: 11, color: "#4a5568", marginTop: 2, letterSpacing: "0.1em" }}>SCHOTERS · GROWTH OPS</div>
            </div>
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 22, fontWeight: 500, color: "#fff" }}>{improvements.length}</div>
                <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: "0.08em" }}>TOTAL ITEMS</div>
              </div>
              <div style={{ width: 1, height: 36, background: "#1e1e2e" }} />
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 22, fontWeight: 500, color: "#10b981" }}>{improvements.filter(i => i.status === "Done").length}</div>
                <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: "0.08em" }}>DONE</div>
              </div>
              <div style={{ width: 1, height: 36, background: "#1e1e2e" }} />
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 22, fontWeight: 500, color: "#f59e0b" }}>{improvements.filter(i => i.status === "In Progress").length}</div>
                <div style={{ fontSize: 10, color: "#4a5568", letterSpacing: "0.08em" }}>IN PROGRESS</div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 0 }}>
            {[["board", "Improvement Board"], ["ideas", `Idea Dump${ideas.filter(i => !i.converted).length > 0 ? ` (${ideas.filter(i => !i.converted).length})` : ""}`], ["overview", "Overview"]].map(([key, label]) => (
              <button key={key} className={`tab-btn ${tab === key ? "active" : ""}`} onClick={() => setTab(key)}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 28px" }}>

        {/* BOARD TAB */}
        {tab === "board" && (
          <div>
            <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ flex: 1, display: "flex", gap: 8, flexWrap: "wrap" }}>
                <select className="field-input" style={{ width: "auto", fontSize: 12 }} value={filterSource} onChange={e => setFilterSource(e.target.value)}>
                  <option value="All">All Sources</option>
                  {SOURCES.map(s => <option key={s}>{s}</option>)}
                </select>
                <select className="field-input" style={{ width: "auto", fontSize: 12 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                  <option value="All">All Status</option>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
                {(filterSource !== "All" || filterStatus !== "All") && (
                  <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => { setFilterSource("All"); setFilterStatus("All"); }}>Clear ×</button>
                )}
              </div>
              <button className="btn btn-primary" onClick={() => setModal({ type: "improvement", data: defaultImprovement() })}>+ Add Improvement</button>
            </div>

            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "80px 20px", color: "#2d2d45" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>◎</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 14 }}>No improvements yet</div>
                <div style={{ fontSize: 12, marginTop: 6, color: "#1e1e2e" }}>Dump ideas first, then promote them here</div>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 12 }}>
                {filtered.map(imp => {
                  const isOverdue = imp.dueDate && imp.status !== "Done" && new Date(imp.dueDate) < new Date();
                  return (
                    <div key={imp.id} className={`card imp-card${isOverdue ? " overdue" : ""}`} style={{ padding: 16 }} onClick={() => setModal({ type: "improvement", data: { ...imp } })}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                        <span className="source-badge" style={{ background: SOURCE_COLORS[imp.source] + "22", color: SOURCE_COLORS[imp.source], border: `1px solid ${SOURCE_COLORS[imp.source]}44` }}>{imp.source}</span>
                        <span className="chip" style={{ background: STATUS_COLORS[imp.status] + "22", color: STATUS_COLORS[imp.status] }}>{imp.status}</span>
                      </div>
                      <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 14, color: "#fff", marginBottom: 8, lineHeight: 1.4 }}>
                        {imp.title || <span style={{ color: "#4a5568", fontStyle: "italic" }}>Untitled</span>}
                      </div>
                      {imp.problem && <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 10, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{imp.problem}</div>}
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
                        <span className="chip" style={{ background: imp.complexity === "Simple" ? "#10b98122" : imp.complexity === "Complex" ? "#ef444422" : "#f59e0b22", color: imp.complexity === "Simple" ? "#10b981" : imp.complexity === "Complex" ? "#ef4444" : "#f59e0b" }}>
                          {imp.complexity === "Simple" ? "◎" : imp.complexity === "Complex" ? "◈" : "◐"} {imp.complexity}
                        </span>
                        <span className="chip" style={{ background: "#ffffff08", color: "#6b7280" }}>⟳ {imp.timeline}</span>
                        <span className="chip" style={{ background: imp.impactLevel === "High" ? "#10b98122" : imp.impactLevel === "Low" ? "#6b728022" : "#3b82f622", color: imp.impactLevel === "High" ? "#10b981" : imp.impactLevel === "Low" ? "#6b7280" : "#3b82f6" }}>
                          ↑ {imp.impactLevel}
                        </span>
                      </div>
                      {imp.dueDate && (
                        <div style={{ fontSize: 11, color: isOverdue ? "#ef4444" : "#4a5568", marginTop: 4 }}>
                          {isOverdue ? "⚠ OVERDUE · " : "Due: "}{imp.dueDate}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* IDEAS TAB */}
        {tab === "ideas" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13, color: "#fff", letterSpacing: "0.06em", marginBottom: 16, textTransform: "uppercase" }}>Dump New Idea</div>
                <div className="card" style={{ padding: 20 }}>
                  <div style={{ marginBottom: 14 }}>
                    <div className="field-label">Revenue Source</div>
                    <select className="field-input" value={ideaDraft.source} onChange={e => setIdeaDraft(d => ({ ...d, source: e.target.value }))}>
                      {SOURCES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <div className="field-label">Idea / Observation</div>
                    <textarea
                      className="field-input"
                      style={{ minHeight: 120 }}
                      placeholder="Tulis apa aja di sini — masalah yang kamu lihat, ide improvement, observasi dari lapangan... Bebas, nanti bisa didetailin."
                      value={ideaDraft.content}
                      onChange={e => setIdeaDraft(d => ({ ...d, content: e.target.value }))}
                      onKeyDown={e => { if (e.key === "Enter" && e.metaKey) saveIdea(); }}
                    />
                    <div style={{ fontSize: 10, color: "#2d2d45", marginTop: 4 }}>⌘ + Enter to save quickly</div>
                  </div>
                  <button className="btn btn-primary" style={{ width: "100%" }} onClick={saveIdea} disabled={!ideaDraft.content.trim()}>
                    Dump Idea →
                  </button>
                </div>
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13, color: "#fff", letterSpacing: "0.06em", textTransform: "uppercase" }}>Idea Bank</div>
                  <span style={{ fontSize: 11, color: "#4a5568" }}>{ideas.length} total · {ideas.filter(i => !i.converted).length} pending</span>
                </div>
                <div style={{ maxHeight: "calc(100vh - 300px)", overflowY: "auto" }}>
                  {ideas.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "60px 20px", color: "#2d2d45" }}>
                      <div style={{ fontSize: 32 }}>◎</div>
                      <div style={{ fontSize: 12, marginTop: 8 }}>No ideas yet — start dumping!</div>
                    </div>
                  ) : ideas.map(idea => (
                    <div key={idea.id} className="idea-item" style={{ borderColor: SOURCE_COLORS[idea.source] + (idea.converted ? "44" : ""), opacity: idea.converted ? 0.5 : 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                        <span className="source-badge" style={{ background: SOURCE_COLORS[idea.source] + "22", color: SOURCE_COLORS[idea.source], border: `1px solid ${SOURCE_COLORS[idea.source]}44`, fontSize: 10 }}>{idea.source}</span>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <span style={{ fontSize: 10, color: "#2d2d45" }}>{idea.createdAt}</span>
                          {idea.converted && <span style={{ fontSize: 10, color: "#10b981" }}>✓ converted</span>}
                        </div>
                      </div>
                      <div style={{ fontSize: 13, color: "#c4c9d4", lineHeight: 1.6, marginBottom: 10 }}>{idea.content}</div>
                      <div style={{ display: "flex", gap: 8 }}>
                        {!idea.converted && (
                          <button className="btn btn-ghost" style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => promoteIdea(idea)}>
                            → Jadikan Improvement
                          </button>
                        )}
                        <button className="btn btn-danger" style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => deleteIdea(idea.id)}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12, marginBottom: 28 }}>
              {SOURCES.map(source => {
                const items = improvements.filter(i => i.source === source);
                if (items.length === 0) return null;
                const done = items.filter(i => i.status === "Done").length;
                const stalled = items.filter(i => i.status === "Stalled").length;
                const inProg = items.filter(i => i.status === "In Progress").length;
                const progress = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
                return (
                  <div key={source} className="card" style={{ padding: 18 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                      <span className="source-badge" style={{ background: SOURCE_COLORS[source] + "22", color: SOURCE_COLORS[source], border: `1px solid ${SOURCE_COLORS[source]}44`, fontSize: 12, padding: "4px 10px" }}>{source}</span>
                      <span style={{ fontSize: 11, color: "#4a5568" }}>{items.length} improvements</span>
                    </div>
                    <div style={{ display: "flex", gap: 16, marginBottom: 14 }}>
                      <div><div style={{ fontSize: 18, fontWeight: 500, color: "#10b981" }}>{done}</div><div style={{ fontSize: 10, color: "#4a5568" }}>DONE</div></div>
                      <div><div style={{ fontSize: 18, fontWeight: 500, color: "#f59e0b" }}>{inProg}</div><div style={{ fontSize: 10, color: "#4a5568" }}>IN PROG</div></div>
                      <div><div style={{ fontSize: 18, fontWeight: 500, color: "#ef4444" }}>{stalled}</div><div style={{ fontSize: 10, color: "#4a5568" }}>STALLED</div></div>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${progress}%`, background: SOURCE_COLORS[source] }} />
                    </div>
                    <div style={{ fontSize: 10, color: "#4a5568", marginTop: 6 }}>{progress}% complete</div>
                  </div>
                );
              })}
              {improvements.length === 0 && (
                <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "80px 20px", color: "#2d2d45" }}>
                  <div style={{ fontSize: 40 }}>◎</div>
                  <div style={{ fontSize: 13, marginTop: 10 }}>No data yet — add improvements to see the overview</div>
                </div>
              )}
            </div>
            {improvements.length > 0 && (
              <div className="card" style={{ padding: 20 }}>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 12, color: "#6b7280", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 16 }}>Status Breakdown</div>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  {STATUSES.map(s => {
                    const count = improvements.filter(i => i.status === s).length;
                    const pct = improvements.length ? Math.round((count / improvements.length) * 100) : 0;
                    return (
                      <div key={s} style={{ flex: "1 1 140px", padding: "14px 16px", background: STATUS_COLORS[s] + "11", border: `1px solid ${STATUS_COLORS[s]}33`, borderRadius: 8 }}>
                        <div style={{ fontSize: 24, fontWeight: 500, color: STATUS_COLORS[s] }}>{count}</div>
                        <div style={{ fontSize: 11, color: STATUS_COLORS[s] + "cc", fontFamily: "'Syne', sans-serif", fontWeight: 600, letterSpacing: "0.06em" }}>{s.toUpperCase()}</div>
                        <div style={{ fontSize: 10, color: "#4a5568", marginTop: 4 }}>{pct}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODAL */}
      {modal?.type === "improvement" && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModal(null); }}>
          <div className="modal-box">
            <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid #1e1e2e", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15, color: "#fff" }}>
                {improvements.find(i => i.id === modal.data.id) ? "Edit Improvement" : "New Improvement"}
              </div>
              <button onClick={() => setModal(null)} style={{ background: "none", border: "none", color: "#4a5568", cursor: "pointer", fontSize: 18 }}>×</button>
            </div>
            <div style={{ padding: 24 }}>
              <ImprovementForm data={modal.data} onSave={saveImprovement} onDelete={deleteImprovement} isExisting={!!improvements.find(i => i.id === modal.data.id)} />
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function ImprovementForm({ data, onSave, onDelete, isExisting }) {
  const [form, setForm] = useState(data);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <div className="field-label">Revenue Source</div>
          <select className="field-input" value={form.source} onChange={e => set("source", e.target.value)}>
            {SOURCES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <div className="field-label">Status</div>
          <select className="field-input" value={form.status} onChange={e => set("status", e.target.value)}>
            {STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div>
        <div className="field-label">Title / Nama Improvement</div>
        <input className="field-input" placeholder="Contoh: Improve ChatHub response rate" value={form.title} onChange={e => set("title", e.target.value)} />
      </div>
      <div>
        <div className="field-label">Problem / Observation</div>
        <textarea className="field-input" placeholder="Apa yang lagi ga perform? Apa yang kamu lihat?" value={form.problem} onChange={e => set("problem", e.target.value)} />
      </div>
      <div>
        <div className="field-label">Workaround / Action Plan</div>
        <textarea className="field-input" placeholder="Apa yang akan dilakukan? Seberapa ribet prosesnya?" value={form.workaround} onChange={e => set("workaround", e.target.value)} />
      </div>
      <div>
        <div className="field-label">Expected Impact</div>
        <textarea className="field-input" style={{ minHeight: 60 }} placeholder="Apa hasil yang diharapkan? Berapa lama sampai kelihatan?" value={form.impact} onChange={e => set("impact", e.target.value)} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        <div>
          <div className="field-label">Complexity</div>
          <select className="field-input" value={form.complexity} onChange={e => set("complexity", e.target.value)}>
            {COMPLEXITIES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <div className="field-label">Impact Level</div>
          <select className="field-input" value={form.impactLevel} onChange={e => set("impactLevel", e.target.value)}>
            {IMPACTS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <div className="field-label">Impact Timeline</div>
          <select className="field-input" value={form.timeline} onChange={e => set("timeline", e.target.value)}>
            {TIMELINES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div>
        <div className="field-label">Target Due Date</div>
        <input type="date" className="field-input" value={form.dueDate} onChange={e => set("dueDate", e.target.value)} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, borderTop: "1px solid #1e1e2e", paddingTop: 16 }}>
        <div>
          {isExisting && <button className="btn btn-danger" onClick={() => onDelete(form.id)}>Delete</button>}
        </div>
        <button className="btn btn-primary" onClick={() => onSave(form)} disabled={!form.title.trim()}>Save →</button>
      </div>
    </div>
  );
}
