import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function App() {
  const [repoInput, setRepoInput] = useState('');
  const [repoData, setRepoData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const parseRepoUrl = (input) => {
    const cleanInput = input.trim();
    
    if (cleanInput.includes('github.com/')) {
      const match = cleanInput.match(/github\.com\/([^\/]+)\/([^\/]+)/);
      return match ? { owner: match[1], repo: match[2].replace(/\.git$/, '') } : null;
    }
    
    const parts = cleanInput.split('/');
    return parts.length === 2 ? { owner: parts[0], repo: parts[1] } : null;
  };

  const analyzeRepository = async () => {
    const repoInfo = parseRepoUrl(repoInput);
    if (!repoInfo) {
      setError('Please enter a valid GitHub repository (format: owner/repo or full URL)');
      return;
    }

    setLoading(true);
    setError('');
    setRepoData(null);
    
    try {
      const response = await axios.get(`${API_BASE_URL}/repo/${repoInfo.owner}/${repoInfo.repo}`);
      setRepoData(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze repository');
    } finally {
      setLoading(false);
    }
  };

  const ScoreBar = ({ label, score, color }) => (
    <div className="score-item">
      <div className="score-label">{label}</div>
      <div className="score-bar-container">
        <div 
          className="score-bar" 
          style={{ width: `${score}%`, backgroundColor: color }}
        ></div>
      </div>
      <div className="score-value">{score}/100</div>
    </div>
  );

  return (
    <div className="app">
      <header className="header">
        <h1>GitHub Explorer with AI Summaries</h1>
        <p>Analyze repository health, code quality, and maintainability</p>
      </header>

      <main className="main">
        <div className="search-container">
          <div className="search-box">
            <input
              type="text"
              className="search-input"
              placeholder="Enter GitHub repository (e.g., facebook/react or https://github.com/facebook/react)"
              value={repoInput}
              onChange={(e) => setRepoInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && analyzeRepository()}
              disabled={loading}
            />
            <button
              className="analyze-btn"
              onClick={analyzeRepository}
              disabled={loading || !repoInput.trim()}
            >
              {loading ? 'Analyzing...' : '?? Analyze Repository'}
            </button>
          </div>
          
          {error && <div className="error">{error}</div>}
        </div>

        {repoData && (
          <div className="results">
            <div className="repo-header">
              <h2 className="repo-title">
                <a 
                  href={`https://github.com/${repoData.repository}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  {repoData.repository}
                </a>
              </h2>
              
              <div className="repo-metrics">
                <div className="metric">
                  <span role="img" aria-label="stars">?</span>
                  <strong>{repoData.analysis.metrics.stars.toLocaleString()}</strong> Stars
                </div>
                <div className="metric">
                  <span role="img" aria-label="forks">??</span>
                  <strong>{repoData.analysis.metrics.forks.toLocaleString()}</strong> Forks
                </div>
                <div className="metric">
                  <span role="img" aria-label="issues">??</span>
                  <strong>{repoData.analysis.metrics.issues}</strong> Issues
                </div>
                <div className="metric">
                  <span role="img" aria-label="contributors">??</span>
                  <strong>{repoData.analysis.metrics.contributors}</strong> Contributors
                </div>
                <div className="metric">
                  <span role="img" aria-label="last commit">??</span>
                  Last commit: <strong>{repoData.analysis.metrics.lastCommit}</strong>
                </div>
              </div>
            </div>

            <div className="summary-card">
              <h3>?? AI Analysis Summary</h3>
              <p className="summary-text">{repoData.analysis.summary}</p>
            </div>

            <div className="scores-card">
              <h3>?? Repository Scores</h3>
              <div className="scores-container">
                <ScoreBar label="Code Quality" score={repoData.analysis.scores.codeQuality} color="#4CAF50" />
                <ScoreBar label="Documentation" score={repoData.analysis.scores.documentation} color="#2196F3" />
                <ScoreBar label="Activity" score={repoData.analysis.scores.activity} color="#FF9800" />
                <ScoreBar label="Community" score={repoData.analysis.scores.community} color="#9C27B0" />
                
                <div className="overall-score">
                  <div className="overall-label">Overall Score</div>
                  <div className="overall-value">{repoData.analysis.scores.overall}/100</div>
                </div>
              </div>
            </div>

            {repoData.analysis.recommendations && repoData.analysis.recommendations.length > 0 && (
              <div className="recommendations-card">
                <h3>?? Recommendations</h3>
                <ul className="recommendations-list">
                  {repoData.analysis.recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>GitHub Explorer with AI Summaries • Powered by React & Node.js</p>
        <p className="note">
          Note: This is a demo. Real GitHub API and AI integration will be implemented.
        </p>
      </footer>
    </div>
  );
}

export default App;
