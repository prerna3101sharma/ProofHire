import React, { useState } from 'react';
import axios from 'axios';
import {
  Upload,
  FileText,
  AlertCircle,
  User as Github, // Temporary alias to bypass the Github icon export issue
  Code,
  ExternalLink,
  Loader2,
  BarChart3,
  TrendingUp,
  LayoutDashboard
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import './App.css';

const API_BASE_URL = 'http://localhost:8000';

function App() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setError(null);
    } else {
      setError('Please select a valid PDF file.');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(`${API_BASE_URL}/analyze_resume`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(response.data);
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.response?.data?.detail || 'Analysis failed. Check your backend.');
    } finally {
      setLoading(false);
    }
  };

  const getLeetCodeData = () => {
    if (!result?.stats?.leetcode || typeof result.stats.leetcode === 'string') return null;
    const stats = result.stats.leetcode;
    const data = [
      { name: 'Easy', count: stats.Easy || 0, color: '#00b8a3' },
      { name: 'Medium', count: stats.Medium || 0, color: '#ffc01e' },
      { name: 'Hard', count: stats.Hard || 0, color: '#ff375f' },
    ].filter(d => d.count > 0);
    return data.length > 0 ? data : null;
  };

  const leetCodeData = getLeetCodeData();

  return (
    <div className="container">
      <header style={{ textAlign: 'center', marginBottom: '50px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px' }}>
          <LayoutDashboard size={40} color="#3b82f6" />
          <h1 className="hero-title">ProofHire AI</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginTop: '10px' }}>Advanced Resume Ranking & Platform Intelligence</p>
      </header>

      <main>
        {!result && !loading && (
          <section className="glass-card fadeIn" style={{ padding: '40px', textAlign: 'center' }}>
            <div
              className="drop-zone"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files[0];
                if (f?.type === 'application/pdf') setFile(f);
              }}
              onClick={() => document.getElementById('fileInput').click()}
            >
              <Upload size={48} color="var(--accent-color)" />
              <h3 style={{ marginTop: '15px' }}>{file ? file.name : 'Upload Candidate Resume PDF'}</h3>
              <p style={{ color: 'var(--text-secondary)' }}>Drag and drop or click to browse</p>
              <input id="fileInput" type="file" accept=".pdf" onChange={handleFileChange} style={{ display: 'none' }} />
            </div>

            {error && <div className="error-msg"><AlertCircle size={18} /> {error}</div>}

            <button className="btn-primary" onClick={handleUpload} disabled={!file} style={{ margin: '30px auto 0' }}>
              Run Analysis Intelligence
            </button>
          </section>
        )}

        {loading && (
          <div className="loading-state fadeIn">
            <Loader2 size={60} className="animate-spin" color="var(--accent-color)" />
            <h2>Synthesizing Intelligence...</h2>
            <p>Evaluating coding profiles and platform metrics</p>
          </div>
        )}

        {result && (
          <div className="fadeIn">
            {/* Dashboard Hero */}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) 2fr', gap: '20px', marginBottom: '20px' }}>
              <div className="glass-card" style={{ padding: '30px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Candidate Score</span>
                <div className="score-badge" style={{ margin: '20px auto' }}>{result.score}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: result.score > 70 ? 'var(--success-color)' : 'var(--warning-color)' }}>
                  <TrendingUp size={20} />
                  <span>{result.score > 70 ? 'High Potential' : 'Review Required'}</span>
                </div>
              </div>
              <div className="glass-card" style={{ padding: '30px' }}>
                <h3 className="section-title"><FileText size={20} color="var(--accent-color)" /> Executive Summary</h3>
                <p className="summary-text" style={{ fontSize: '1.05rem' }}>{result.summary}</p>
              </div>
            </div>

            {/* Analysis Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3 className="section-title"><BarChart3 size={20} color="#ffc01e" /> Problem Solving Skills</h3>
                <div style={{ height: '220px', marginTop: '20px' }}>
                  {leetCodeData ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={leetCodeData}>
                        <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip
                          contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                        />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={40}>
                          {leetCodeData.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="empty-state">No solved problem data available</div>
                  )}
                </div>
              </div>

              <div className="glass-card" style={{ padding: '24px' }}>
                <h3 className="section-title"><Github size={20} color="#60a5fa" /> Development Activity</h3>
                <div style={{ display: 'flex', height: '220px', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                  {result.stats.github?.public_repos ? (
                    <>
                      <div style={{ fontSize: '4.5rem', fontWeight: '800', color: '#60a5fa', lineHeight: '1' }}>{result.stats.github.public_repos}</div>
                      <div style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '5px' }}>Public Repositories</div>
                      <div style={{ display: 'flex', gap: '15px', marginTop: '25px' }}>
                        <div className="tag">{result.stats.github.followers} Followers</div>
                      </div>
                    </>
                  ) : <div className="empty-state">No repository metrics detected</div>}
                </div>
              </div>
            </div>

            {/* Platform Shortcuts */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              {Object.entries(result.links).map(([platform, url]) => {
                if (platform === 'linkedin') return null; // Filtered
                return (
                  <div key={platform} className="glass-card stat-card" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      {platform === 'github' && <Github size={22} />}
                      {platform === 'leetcode' && <Code size={22} color="#FFA116" />}
                      {platform === 'codeforces' && <Code size={22} color="#3182CE" />}
                      <span style={{ textTransform: 'capitalize', fontWeight: '600', fontSize: '1.1rem' }}>{platform}</span>
                    </div>
                    <a href={url} target="_blank" rel="noopener noreferrer" className="platform-link">
                      View Profile <ExternalLink size={14} />
                    </a>
                  </div>
                );
              })}
            </div>

            <div style={{ textAlign: 'center', marginTop: '50px' }}>
              <button className="btn-secondary" onClick={() => { setResult(null); setFile(null); }}>
                Analyze New Candidate
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
