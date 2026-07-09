import { useState } from 'react';
import { Map, Loader2, ChevronRight, TrendingUp, BookOpen, Award, DollarSign, Users } from 'lucide-react';
import { getCareerGuidance } from '../services/api';
import './CareerGuidance.css';

const priorityColor = { High: 'badge-red', Medium: 'badge-amber', Low: 'badge-blue' };

export default function CareerGuidance() {
  const [form, setForm] = useState({
    skills: '',
    experience_years: 2,
    current_role: '',
    target_role: '',
    goals: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async () => {
    if (!form.skills || !form.target_role || !form.goals) {
      setError('Please fill in Skills, Target Role, and Career Goals.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await getCareerGuidance(form);
      setResult(res.data.guidance);
    } catch (err) {
      setError(err.response?.data?.detail || 'Career guidance failed. Check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper cg-page">
      <div className="page-header">
        <div className="badge badge-green" style={{ margin: '0 auto 16px', display: 'inline-flex' }}>
          <Map size={14} /> Career Guidance
        </div>
        <h1>AI Career <span className="text-gradient">Roadmap</span></h1>
        <p>Tell us about your skills and goals — our AI will craft a personalized career roadmap with actionable steps.</p>
      </div>

      <div className="container cg-container">
        {/* Form */}
        <div className="cg-form card">
          <h2>Your Career Profile</h2>
          <div className="cg-form-grid">
            <div className="cg-field-full">
              <label>Current Skills *</label>
              <textarea
                className="textarea"
                placeholder="e.g. Python, React, SQL, Machine Learning, REST APIs..."
                value={form.skills}
                onChange={(e) => update('skills', e.target.value)}
                rows={3}
              />
            </div>
            <div>
              <label>Current Role</label>
              <input className="input" placeholder="e.g. Junior Developer" value={form.current_role} onChange={(e) => update('current_role', e.target.value)} />
            </div>
            <div>
              <label>Target Role *</label>
              <input className="input" placeholder="e.g. Senior ML Engineer" value={form.target_role} onChange={(e) => update('target_role', e.target.value)} />
            </div>
            <div>
              <label>Years of Experience</label>
              <select className="select" value={form.experience_years} onChange={(e) => update('experience_years', Number(e.target.value))}>
                {[0, 1, 2, 3, 4, 5, 7, 10, 15].map((n) => (
                  <option key={n} value={n}>{n === 0 ? 'Fresher' : `${n} year${n > 1 ? 's' : ''}`}</option>
                ))}
              </select>
            </div>
            <div className="cg-field-full">
              <label>Career Goals *</label>
              <textarea
                className="textarea"
                placeholder="e.g. I want to transition into AI/ML roles and become a team lead within 3 years..."
                value={form.goals}
                onChange={(e) => update('goals', e.target.value)}
                rows={3}
              />
            </div>
          </div>

          {error && <div className="cg-error">⚠️ {error}</div>}

          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={loading}
            style={{ marginTop: 20, width: '100%', justifyContent: 'center' }}
          >
            {loading
              ? <><Loader2 size={18} className="cg-spin" /> Generating Roadmap...</>
              : <>Generate Career Roadmap <ChevronRight size={18} /></>}
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="cg-loading card">
            <div className="spinner" style={{ width: 48, height: 48 }} />
            <h3>Building your career roadmap...</h3>
            <p>Our AI is analyzing your skills, goals, and market trends to craft a personalized plan.</p>
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <div className="cg-results animate-fade">
            {/* Summary */}
            <div className="cg-summary card">
              <h3>🎯 Career Summary</h3>
              <p>{result.summary}</p>
            </div>

            {/* Career Paths */}
            {result.career_paths?.length > 0 && (
              <div>
                <h3 className="cg-section-title"><TrendingUp size={18} /> Recommended Career Paths</h3>
                <div className="grid-2">
                  {result.career_paths.map((path, i) => (
                    <div key={i} className="cg-path-card card">
                      <div className="cg-path-header">
                        <span className="cg-path-name">{path.path_name}</span>
                        <span className="badge badge-blue">{path.timeline}</span>
                      </div>
                      <p className="cg-path-desc">{path.description}</p>
                      <ul className="cg-path-steps">
                        {path.steps?.map((step, j) => <li key={j}>{step}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skill Gap */}
            {result.skill_gap_analysis && (
              <div className="cg-skills card">
                <h3 className="cg-section-title"><Award size={18} /> Skill Gap Analysis</h3>
                <div className="grid-2">
                  <div>
                    <div className="cg-skills-label cg-skills-label--green">✅ Your Strong Skills</div>
                    <div className="tag-cloud">
                      {result.skill_gap_analysis.existing_strong_skills?.map((s, i) => (
                        <span key={i} className="tag green">{s}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="cg-skills-label">🎯 Skills to Develop</div>
                    <div className="cg-skill-gaps">
                      {result.skill_gap_analysis.skills_to_develop?.map((s, i) => (
                        <div key={i} className="cg-skill-gap">
                          <div className="cg-skill-gap-top">
                            <span className="cg-skill-gap-name">{s.skill}</span>
                            <span className={`badge ${priorityColor[s.priority] || 'badge-blue'}`}>{s.priority}</span>
                          </div>
                          <p className="cg-skill-gap-reason">{s.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Learning Roadmap */}
            {result.learning_roadmap?.length > 0 && (
              <div>
                <h3 className="cg-section-title"><BookOpen size={18} /> Learning Roadmap</h3>
                <div className="cg-roadmap">
                  {result.learning_roadmap.map((phase, i) => (
                    <div key={i} className="cg-roadmap-item">
                      <div className="cg-roadmap-dot" />
                      <div className="cg-roadmap-content">
                        <div className="cg-roadmap-month">{phase.month}</div>
                        <div className="cg-roadmap-focus">{phase.focus}</div>
                        <ul className="cg-roadmap-actions">
                          {phase.actions?.map((a, j) => <li key={j}>{a}</li>)}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Certifications */}
            {result.recommended_certifications?.length > 0 && (
              <div>
                <h3 className="cg-section-title"><Award size={18} /> Recommended Certifications</h3>
                <div className="grid-3">
                  {result.recommended_certifications.map((cert, i) => (
                    <div key={i} className="cg-cert card-flat">
                      <div className="cg-cert-name">{cert.name}</div>
                      <div className="cg-cert-provider">{cert.provider}</div>
                      <p className="cg-cert-relevance">{cert.relevance}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Salary */}
            {result.salary_insights && (
              <div className="cg-salary card">
                <h3 className="cg-section-title"><DollarSign size={18} /> Salary Insights</h3>
                <div className="grid-2">
                  <div className="cg-salary-item">
                    <div className="cg-salary-label">Current Range</div>
                    <div className="cg-salary-value">{result.salary_insights.current_range}</div>
                  </div>
                  <div className="cg-salary-item">
                    <div className="cg-salary-label">Target Range</div>
                    <div className="cg-salary-value cg-salary-value--green">{result.salary_insights.target_range}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Networking Tips */}
            {result.networking_tips?.length > 0 && (
              <div>
                <h3 className="cg-section-title"><Users size={18} /> Networking Tips</h3>
                <ul className="cg-networking">
                  {result.networking_tips.map((tip, i) => <li key={i}>{tip}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
