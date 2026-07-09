import { useEffect, useRef } from 'react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import {
  CheckCircle, AlertCircle, TrendingUp, Award,
  Zap, Tag, Briefcase
} from 'lucide-react';
import './ResumeScore.css';

const gradeColor = (grade) => {
  if (['A+', 'A'].includes(grade)) return '#10b981';
  if (['B+', 'B'].includes(grade)) return '#3b82f6';
  if (['C+', 'C'].includes(grade)) return '#f59e0b';
  return '#ef4444';
};

const scoreColor = (score) => {
  if (score >= 80) return '#10b981';
  if (score >= 60) return '#3b82f6';
  if (score >= 40) return '#f59e0b';
  return '#ef4444';
};

const sectionLabel = (key) => ({
  contact: '📋 Contact Info',
  summary: '📝 Summary',
  experience: '💼 Experience',
  skills: '🛠 Skills',
  education: '🎓 Education',
}[key] || key);

export default function ResumeScore({ data }) {
  const { ats_score, overall_grade, summary, strengths, improvements, sections, missing_keywords, recommended_roles } = data;
  const color = scoreColor(ats_score);

  return (
    <div className="resume-score animate-fade">
      {/* Header Score Card */}
      <div className="resume-score__hero card">
        <div className="resume-score__hero-left">
          <div className="score-ring-wrapper">
            <div style={{ width: 140, height: 140 }}>
              <CircularProgressbar
                value={ats_score}
                styles={buildStyles({
                  pathColor: color,
                  trailColor: 'rgba(255,255,255,0.05)',
                  strokeLinecap: 'round',
                })}
              />
            </div>
            <div className="score-label">
              <div className="score-number" style={{ color }}>{ats_score}</div>
              <div className="score-text">ATS Score</div>
            </div>
          </div>
        </div>
        <div className="resume-score__hero-right">
          <div className="resume-score__grade" style={{ color: gradeColor(overall_grade) }}>
            Grade: {overall_grade}
          </div>
          <p className="resume-score__summary">{summary}</p>
          <div className="tag-cloud" style={{ marginTop: 12 }}>
            {recommended_roles?.map((role, i) => (
              <span key={i} className="tag green">{role}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Section Scores */}
      <div className="resume-score__section">
        <h3><Award size={18} /> Section Breakdown</h3>
        <div className="grid-2" style={{ marginTop: 12 }}>
          {sections && Object.entries(sections).map(([key, val]) => (
            <div className="section-card" key={key}>
              <div className="section-card-header">
                <span className="section-card-title">{sectionLabel(key)}</span>
                <span className="section-card-score" style={{ color: scoreColor(val.score) }}>
                  {val.score}/100
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${val.score}%`, background: scoreColor(val.score) }} />
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 8 }}>{val.feedback}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths */}
      <div className="resume-score__section">
        <h3><CheckCircle size={18} style={{ color: 'var(--accent-green)' }} /> Your Strengths</h3>
        <ul className="resume-score__list resume-score__list--green">
          {strengths?.map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      </div>

      {/* Improvements */}
      <div className="resume-score__section">
        <h3><AlertCircle size={18} style={{ color: 'var(--accent-amber)' }} /> Suggested Improvements</h3>
        <div className="resume-score__improvements">
          {improvements?.map((imp, i) => (
            <div className="improvement-card" key={i}>
              <div className="improvement-section">{imp.section}</div>
              <div className="improvement-issue">⚠️ {imp.issue}</div>
              <div className="improvement-fix">✅ {imp.fix}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Missing Keywords */}
      {missing_keywords?.length > 0 && (
        <div className="resume-score__section">
          <h3><Tag size={18} style={{ color: 'var(--accent-red)' }} /> Missing ATS Keywords</h3>
          <div className="tag-cloud" style={{ marginTop: 10 }}>
            {missing_keywords.map((kw, i) => <span key={i} className="tag red">{kw}</span>)}
          </div>
        </div>
      )}
    </div>
  );
}
