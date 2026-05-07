export default function ResultCard({ result }) {
  if (!result) return null;

  const confidence = Number((result.confidenceScore * 100).toFixed(2));
  const danger = result.alert.startsWith("⚠️");

  const copyResult = async () => {
    const payload = JSON.stringify(result, null, 2);
    await navigator.clipboard.writeText(payload);
  };

  return (
    <section className="panel stack">
      <div className="row-between">
        <h2>Analysis Result</h2>
        <button className="secondary" type="button" onClick={copyResult}>Copy JSON</button>
      </div>

      <div className="badge-grid">
        <p className="badge"><span>Cyberbullying</span><strong>{result.cyberbullying}</strong></p>
        <p className="badge"><span>Sentiment</span><strong>{result.sentiment}</strong></p>
        <p className="badge"><span>Mental Risk</span><strong>{result.mentalHealthRisk}</strong></p>
      </div>

      <div className="confidence-wrap">
        <div className="row-between">
          <span>Model confidence</span>
          <strong>{confidence}%</strong>
        </div>
        <div className="confidence-track">
          <div className="confidence-fill" style={{ width: `${confidence}%` }} />
        </div>
      </div>

      <p className={danger ? "alert danger" : "alert safe"}>{result.alert}</p>
    </section>
  );
}
