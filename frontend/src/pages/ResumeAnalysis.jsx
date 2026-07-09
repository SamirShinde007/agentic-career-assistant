import { useState } from 'react';
import { FileText, Loader2, ChevronRight, Briefcase, RefreshCw } from 'lucide-react';
import FileUpload from '../components/FileUpload';
import ResumeScore from '../components/ResumeScore';
import { analyzeResume, matchJob } from '../services/api';
import './ResumeAnalysis.css';

export default function ResumeAnalysis() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [sessionId, setSessionId] = useState('');

  // Job Match
  const [jobDesc, setJobDesc] = useState('');
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  const [showJobMatch, setShowJobMatch] = useState(false);

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    setResult(null);
    setMatchResult(null);
    try {
      const res = await analyzeResume(file);
      setResult(res.data.analysis);
      setSessionId(res.data.session_id);
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please check the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleJobMatch = async () => {
    if (!jobDesc.trim() || !sessionId) return;
    setMatchLoading(true);
    try {
      const res = await matchJob(sessionId, jobDesc);
      setMatchResult(res.data.match);
    } catch (err) {
      setError(err.response?.data?.detail || 'Job match failed.');
    } finally {
      setMatchLoading(false);
    }
  };

  const matchColor = (score) => {
    if (score >= 75) return 'var(--accent-green)';
    if (score >= 50) return 'var(--accent-blue)';
    if (score >= 30) return 'var(--accent-amber)';
    return 'var(--accent-red)';
  };

  return (
    <div className="page-wrapper ra-page">
      <div className="page-header">
        <div className="badge badge-blue" style={{ margin: '0 auto 16px', display: 'inline-flex' }}>
          <FileText size={14} /> Resume Analysis
        </div>
        <h1>AI Resume <span className="text-gradient">Analyzer</span></h1>
        <p>Upload your resume and get instant ATS score, section feedback, and improvement tips powered by Google Gemini.</p>
      </div>

      <div className="container ra-container">
        {/* Upload Panel */}
        <div className="ra-upload-panel card">
          <h2>Upload Resume</h2>
          <p className="ra-upload-hint">Supports PDF and DOCX files up to 10MB</p>
          <FileUpload onFileSelect={setFile} isLoading={loading} />

          {error && (
            <div className="ra-error">
              ⚠️ {error}
            </div>
          )}

          <button
            className="btn btn-primary"
            onClick={handleAnalyze}
            disabled={!file || loading}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {loading ? (
              <><Loader2 size={18} className="ra-spin" /> Analyzing with Gemini AI...</>
            ) : (
              <>Analyze Resume <ChevronRight size={18} /></>
            )}
          </button>

          {result && (
            <button
              className="btn btn-outline"
              onClick={() => { setFile(null); setResult(null); setMatchResult(null); setShowJobMatch(false); }}
              style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
            >
              <RefreshCw size={16} /> Analyze New Resume
            </button>
          )}
        </div>

        {/* Results */}
        {loading && (
          <div className="loading-state">
            <div className="ra-loading-card card">
              <div className="spinner" style={{ width: 48, height: 48 }} />
              <h3>Analyzing your resume...</h3>
              <p>Our AI is evaluating ATS compatibility, section quality, and keyword coverage.</p>
              <div className="ra-loading-steps">
                {['Extracting text', 'Analyzing sections', 'Scoring ATS compatibility', 'Generating suggestions'].map((s, i) => (
                  <div key={i} className="ra-loading-step">
                    <div className="ra-loading-dot" style={{ animationDelay: `${i * 0.3}s` }} />
                    {s}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {result && !loading && (
          <div className="animate-fade">
            <ResumeScore data={result} />

            {/* Job Match Section */}
            <div className="ra-jobmatch card" style={{ marginTop: 24 }}>
              <div className="ra-jobmatch-header" onClick={() => setShowJobMatch(!showJobMatch)}>
                <div>
                  <h3><Briefcase size={18} /> Job Description Match</h3>
                  <p>Paste a job description to see how well your resume matches it.</p>
                </div>
                <button className="btn btn-outline btn-sm">
                  {showJobMatch ? 'Hide' : 'Try It'}
                </button>
              </div>

              {showJobMatch && (
                <div className="ra-jobmatch-body animate-fade">
                  <textarea
                    className="textarea"
                    placeholder="Paste the job description here..."
                    value={jobDesc}
                    onChange={(e) => setJobDesc(e.target.value)}
                    rows={6}
                    style={{ marginBottom: 12 }}
                  />
                  <button
                    className="btn btn-primary"
                    onClick={handleJobMatch}
                    disabled={!jobDesc.trim() || matchLoading}
                  >
                    {matchLoading ? <><Loader2 size={16} className="ra-spin" /> Matching...</> : 'Check Job Match'}
                  </button>

                  {matchResult && (
                    <div className="match-result animate-fade">
                      <div className="match-score-header">
                        <div className="match-score-circle" style={{ '--match-color': matchColor(matchResult.match_score) }}>
                          <span>{matchResult.match_score}%</span>
                          <small>Match</small>
                        </div>
                        <div>
                          <div className="match-level" style={{ color: matchColor(matchResult.match_score) }}>
                            {matchResult.match_level} Match
                          </div>
                          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 8 }}>
                            {matchResult.summary}
                          </p>
                        </div>
                      </div>
                      <div className="grid-2" style={{ marginTop: 16 }}>
                        <div>
                          <div className="match-label">✅ Matched Skills</div>
                          <div className="tag-cloud">
                            {matchResult.matched_skills?.map((s, i) => <span key={i} className="tag green">{s}</span>)}
                          </div>
                        </div>
                        <div>
                          <div className="match-label">❌ Missing Skills</div>
                          <div className="tag-cloud">
                            {matchResult.missing_skills?.map((s, i) => <span key={i} className="tag red">{s}</span>)}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
