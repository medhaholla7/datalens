import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface Props {
  analysis: any;
  filename: string;
}

export default function AnalysisDashboard({ analysis, filename }: Props) {
  const { shape, missing_values, numeric_summary, categorical_summary, distributions } = analysis;

  return (
    <div className="dashboard">
      <h2 className="dashboard-title">Analysis: {filename}</h2>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-value">{shape.rows.toLocaleString()}</div>
          <div className="stat-label">Rows</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{shape.columns}</div>
          <div className="stat-label">Columns</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{Object.values(missing_values).reduce((a: any, b: any) => a + b, 0).toString()}</div>
          <div className="stat-label">Missing Values</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{Object.keys(numeric_summary).length}</div>
          <div className="stat-label">Numeric Cols</div>
        </div>
      </div>

      {Object.keys(numeric_summary).length > 0 && (
        <div className="section">
          <h3>Numeric Summary</h3>
          <div className="table-wrapper">
            <table className="summary-table">
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Mean</th>
                  <th>Median</th>
                  <th>Std Dev</th>
                  <th>Min</th>
                  <th>Max</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(numeric_summary).map(([col, stats]: any) => (
                  <tr key={col}>
                    <td><strong>{col}</strong></td>
                    <td>{stats.mean.toLocaleString()}</td>
                    <td>{stats.median.toLocaleString()}</td>
                    <td>{stats.std.toLocaleString()}</td>
                    <td>{stats.min.toLocaleString()}</td>
                    <td>{stats.max.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {Object.keys(distributions).length > 0 && (
        <div className="section">
          <h3>Distributions</h3>
          <div className="charts-grid">
            {Object.entries(distributions).map(([col, dist]: any) => {
              const data = dist.counts.map((count: number, i: number) => ({
                bin: dist.bins[i].toFixed(1),
                count,
              }));
              return (
                <div key={col} className="chart-card">
                  <h4>{col}</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="bin" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#1B3A6B" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {Object.keys(categorical_summary).length > 0 && (
        <div className="section">
          <h3>Categorical Columns</h3>
          <div className="charts-grid">
            {Object.entries(categorical_summary).map(([col, counts]: any) => {
              const data = Object.entries(counts).map(([name, value]) => ({ name, value }));
              return (
                <div key={col} className="chart-card">
                  <h4>{col}</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" tick={{ fontSize: 10 }} />
                      <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={80} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#2E6B9E" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {/* Correlation Matrix */}
      {Object.keys(analysis.correlation).length > 0 && (
        <div className="section">
          <h3>Correlation Matrix</h3>
          <div className="table-wrapper">
            <table className="summary-table">
              <thead>
                <tr>
                  <th></th>
                  {Object.keys(analysis.correlation).map(col => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(analysis.correlation).map(([row, values]: any) => (
                  <tr key={row}>
                    <td><strong>{row}</strong></td>
                    {Object.entries(values).map(([col, val]: any) => {
                      const abs = Math.abs(val);
                      const bg = val === 1
                        ? "#1B3A6B"
                        : abs > 0.7
                        ? "#2E6B9E"
                        : abs > 0.4
                        ? "#93C5FD"
                        : abs > 0.2
                        ? "#DBEAFE"
                        : "#f8fafc";
                      const color = abs > 0.4 ? "white" : "#334155";
                      return (
                        <td key={col} style={{ background: bg, color, textAlign: "center", fontWeight: 500 }}>
                          {val.toFixed(2)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="section">
        <h3>Missing Values</h3>
        <div className="missing-grid">
          {Object.entries(missing_values).map(([col, count]: any) => (
            <div key={col} className={`missing-card ${count > 0 ? "has-missing" : "no-missing"}`}>
              <div className="missing-col">{col}</div>
              <div className="missing-count">{count} missing</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
