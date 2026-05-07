import { useEffect, useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  CartesianGrid, LineChart, Line
} from "recharts";
import { fetchAdminFlagged, fetchDashboard } from "../api/client";

const COLORS = ["#ef4444", "#14b8a6"];

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [riskFilter, setRiskFilter] = useState("ALL");
  const [trendMode, setTrendMode] = useState("daily");
  const [flagged, setFlagged] = useState(null);

  useEffect(() => {
    fetchDashboard().then(setData).catch(() => setError("Failed to load dashboard"));
    fetchAdminFlagged().then(setFlagged).catch(() => setFlagged({ totalFlagged: 0, flaggedItems: [] }));
  }, []);

  const chartData = useMemo(() => {
    if (!data) return [];
    return [
      { name: "Cyberbullying", value: Number(data.cyberbullyingPercentage.toFixed(2)) },
      { name: "High Mental Risk", value: Number(data.highMentalRiskPercentage.toFixed(2)) }
    ];
  }, [data]);

  const trendData = useMemo(() => {
    if (!data) return [];
    return trendMode === "daily" ? data.dailyTrend : data.weeklyTrend;
  }, [data, trendMode]);

  const filteredRecent = useMemo(() => {
    if (!data) return [];
    return data.recent.filter((item) => {
      const matchesText = item.text.toLowerCase().includes(query.toLowerCase());
      const matchesRisk = riskFilter === "ALL" ? true : item.mentalHealthRisk === riskFilter;
      return matchesText && matchesRisk;
    });
  }, [data, query, riskFilter]);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="panel">Loading dashboard...</p>;

  return (
    <section className="stack">
      <article className="panel stack">
        <h2>Dashboard</h2>
        <div className="stats">
          <div><span>Total Analyzed</span><strong>{data.totalAnalyzed}</strong></div>
          <div><span>Cyberbullying Rate</span><strong>{data.cyberbullyingPercentage.toFixed(2)}%</strong></div>
          <div><span>High Risk Rate</span><strong>{data.highMentalRiskPercentage.toFixed(2)}%</strong></div>
        </div>

        <div className="charts">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#0f172a" radius={6} />
            </BarChart>
          </ResponsiveContainer>

          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={90} label>
                {chartData.map((entry, i) => <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </article>

      <article className="panel stack">
        <div className="row-between">
          <h3>Trend Timeline</h3>
          <div className="row-gap">
            <button type="button" className={trendMode === "daily" ? "" : "secondary"} onClick={() => setTrendMode("daily")}>Daily</button>
            <button type="button" className={trendMode === "weekly" ? "" : "secondary"} onClick={() => setTrendMode("weekly")}>Weekly</button>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="period" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="total" stroke="#0f172a" strokeWidth={2} />
            <Line type="monotone" dataKey="cyberbullyingCount" stroke="#ef4444" strokeWidth={2} />
            <Line type="monotone" dataKey="highRiskCount" stroke="#14b8a6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </article>

      {flagged && (
        <article className="panel stack">
          <h3>Flagged Content</h3>
          <p className="muted">Total flagged records: {flagged.totalFlagged}</p>
          <div className="recent-list">
            {flagged.flaggedItems.map((item) => (
              <article key={item.id} className="recent-item">
                <p>{item.text}</p>
                <small>{item.cyberbullying} • {item.mentalHealthRisk} • {item.alert}</small>
              </article>
            ))}
          </div>
        </article>
      )}

      <article className="panel stack">
        <div className="row-between">
          <h3>Recent Analyses</h3>
          <div className="row-gap">
            <input className="search" type="text" placeholder="Search text" value={query} onChange={(e) => setQuery(e.target.value)} />
            <select value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)}>
              <option value="ALL">All Risks</option>
              <option value="Low">Low</option>
              <option value="Moderate">Moderate</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>
        <div className="recent-list">
          {filteredRecent.length === 0 && <p>No results found for current filters.</p>}
          {filteredRecent.map((item) => (
            <article key={item.id} className="recent-item">
              <p>{item.text}</p>
              <small>{item.cyberbullying} • {item.sentiment} • {item.mentalHealthRisk} • {(item.confidenceScore * 100).toFixed(2)}%</small>
            </article>
          ))}
        </div>
      </article>
    </section>
  );
}
