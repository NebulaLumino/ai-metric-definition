"use client";
import { useState } from "react";

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-lg font-bold text-white mt-6 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-amber-300 mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed.startsWith("```")) return <div key={i} className="bg-slate-800 rounded p-3 my-2 text-xs text-green-400 font-mono overflow-x-auto">{trimmed}</div>;
    if (/^\|.+\|$/.test(trimmed)) return <div key={i} className="text-slate-300 text-xs font-mono overflow-x-auto my-0.5">{trimmed}</div>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}

export default function Home() {
  const [metricName, setMetricName] = useState("");
  const [businessQuestion, setBusinessQuestion] = useState("");
  const [expectedDirection, setExpectedDirection] = useState("Higher is better");
  const [dataSources, setDataSources] = useState("");
  const [calculationLogic, setCalculationLogic] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const generate = async () => {
    if (!metricName.trim() || !businessQuestion.trim()) { setError("Metric name and business question are required."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ metricName, businessQuestion, expectedDirection, dataSources, calculationLogic }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">📐</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI Metric Definition Builder</h1>
            <p className="text-xs text-slate-400">SQL specs · Validation rules · DeepSeek</p>
          </div>
        </div>
      </header>
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Metric Specification</h2>
          <div><label className="block text-xs text-slate-400 mb-1">Metric Name</label>
            <input value={metricName} onChange={e => setMetricName(e.target.value)} placeholder="e.g., Monthly Recurring Revenue, Customer Lifetime Value"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 placeholder-slate-500" /></div>
          <div><label className="block text-xs text-slate-400 mb-1">Business Question It Answers</label>
            <textarea value={businessQuestion} onChange={e => setBusinessQuestion(e.target.value)} rows={2}
              placeholder="e.g., How much revenue are we generating per customer on a monthly basis?"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 placeholder-slate-500 resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs text-slate-400 mb-1">Expected Direction</label>
              <select value={expectedDirection} onChange={e => setExpectedDirection(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                {["Higher is better","Lower is better","Closer to zero is better","Range bound (target mid)"].map(d => <option key={d}>{d}</option>)}</select></div>
            <div><label className="block text-xs text-slate-400 mb-1">Data Sources</label>
            <input value={dataSources} onChange={e => setDataSources(e.target.value)} placeholder="e.g., Stripe, Salesforce, Mixpanel"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 placeholder-slate-500" /></div>
          </div>
          <div><label className="block text-xs text-slate-400 mb-1">Rough Calculation Logic <span className="text-slate-500">(optional)</span></label>
          <textarea value={calculationLogic} onChange={e => setCalculationLogic(e.target.value)} rows={2}
            placeholder="e.g., Sum of all active subscription amounts per month, excluding trials"
            className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 placeholder-slate-500 resize-none" /></div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button onClick={generate} disabled={loading}
            className="w-full bg-teal-600 hover:bg-teal-500 disabled:bg-teal-800 text-white font-semibold py-3 rounded-xl transition-colors text-sm">
            {loading ? "⚙️ Building Specification..." : "📐 Build Metric Specification"}</button>
        </div>
        {done && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Metric Specification</h2>
              <button onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-teal-400 hover:text-teal-300 border border-teal-500/30 px-3 py-1 rounded-lg">📋 Copy</button>
            </div>
            <div className="space-y-1">{renderMarkdown(result)}</div>
          </div>)}
      </div>
    </main>
  );
}
