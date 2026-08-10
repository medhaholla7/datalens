import { useState } from "react";
import axios from "axios";
import { Upload, FileText, AlertCircle, CheckCircle } from "lucide-react";
import { lazy, Suspense } from "react";
const AnalysisDashboard = lazy(() => import("./components/AnalysisDashboard"));
import "./App.css";

const API_URL = "http://localhost:8000";

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setError(null);
      setAnalysis(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAnalysis(response.data.analysis);
      setFilename(response.data.filename);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSample = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_URL}/sample`);
      setAnalysis(response.data.analysis);
      setFilename(response.data.filename);
    } catch (err) {
      setError("Failed to load sample data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>DataLens</h1>
        <p>Upload a CSV file to instantly analyse your data</p>
      </header>
      <main className="main">
        <div className="upload-card">
          <div className="upload-area">
            <Upload size={40} className="upload-icon" />
            <p>Drop your CSV file here or click to browse</p>
            <input type="file" accept=".csv" onChange={handleFileChange} className="file-input" />
          </div>
          {file && (
            <div className="file-selected">
              <FileText size={16} />
              <span>{file.name}</span>
              <CheckCircle size={16} className="check-icon" />
            </div>
          )}
          {error && (
            <div className="error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}
          <div className="button-group">
            <button onClick={handleUpload} disabled={!file || loading} className="btn btn-primary">
              {loading ? "Analysing..." : "Analyse File"}
            </button>
            <button onClick={handleSample} disabled={loading} className="btn btn-secondary">
              Try Sample Data
            </button>
          </div>
        </div>
        {analysis && filename && (
          <Suspense fallback={<p style={{ textAlign: "center", color: "#64748b" }}>Loading dashboard...</p>}>
            <AnalysisDashboard analysis={analysis} filename={filename} />
          </Suspense>
        )}
      </main>
    </div>
  );
}
