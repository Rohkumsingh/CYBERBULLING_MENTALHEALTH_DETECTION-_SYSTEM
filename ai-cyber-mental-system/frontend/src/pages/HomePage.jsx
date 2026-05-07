import { useMemo, useState } from "react";
import { analyzeText } from "../api/client";
import ResultCard from "../components/ResultCard";

const SAMPLE_TEXTS = [
  "You are pathetic and nobody wants you here.",
  "I know things are hard right now, but you matter and you are not alone.",
  "Let's discuss the issue calmly and find a better solution together."
];

export default function HomePage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const charCount = text.length;
  const wordCount = useMemo(() => text.trim() ? text.trim().split(/\s+/).length : 0, [text]);

  const onSubmit = async (e) => {
    e.preventDefault();
    const payload = text.trim();
    if (!payload) return;

    setLoading(true);
    setError("");
    try {
      const data = await analyzeText(payload);
      setResult(data);
      setHistory((prev) => [{ text: payload, result: data }, ...prev].slice(0, 6));
    } catch {
      setError("Failed to analyze content. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="stack">
      <article className="panel">
        <form onSubmit={onSubmit} className="stack">
          <div className="row-between">
            <label htmlFor="content">Enter social media text</label>
            <small>{wordCount} words • {charCount} chars</small>
          </div>

          <textarea
            id="content"
            rows="7"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste text for cyberbullying, sentiment, and mental risk analysis..."
          />

          <div className="quick-samples">
            {SAMPLE_TEXTS.map((sample) => (
              <button key={sample} type="button" className="chip" onClick={() => setText(sample)}>
                Use sample
              </button>
            ))}
          </div>

          <div className="row-gap">
            <button type="submit" disabled={loading || !text.trim()}>{loading ? "Analyzing..." : "Analyze"}</button>
            <button type="button" className="secondary" onClick={() => { setText(""); setResult(null); setError(""); }}>
              Reset
            </button>
          </div>
        </form>
        {error && <p className="error">{error}</p>}
      </article>

      <ResultCard result={result} />

      {history.length > 0 && (
        <article className="panel stack">
          <h3>Recent Session Analyses</h3>
          <div className="recent-list">
            {history.map((item, index) => (
              <article key={`${item.text}-${index}`} className="recent-item">
                <p>{item.text}</p>
                <small>{item.result.cyberbullying} • {item.result.sentiment} • {item.result.mentalHealthRisk}</small>
              </article>
            ))}
          </div>
        </article>
      )}
    </section>
  );
}
