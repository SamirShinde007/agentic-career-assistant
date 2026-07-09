import { useState } from 'react';
import { Mic, Play, Loader2, Star, ChevronRight, RotateCcw } from 'lucide-react';
import ChatInterface from '../components/ChatInterface';
import { startInterview, evaluateAnswer } from '../services/api';
import './InterviewPrep.css';

const ROLES = [
  'Software Engineer', 'Frontend Developer', 'Backend Developer',
  'Full Stack Developer', 'Data Scientist', 'ML Engineer',
  'Product Manager', 'DevOps Engineer', 'UI/UX Designer',
  'Data Analyst', 'Cloud Architect', 'Cybersecurity Analyst',
];

const LEVELS = ['Junior', 'Mid', 'Senior', 'Lead'];

const ratingColor = (rating) => ({
  'Excellent': 'var(--accent-green)',
  'Good': 'var(--accent-blue)',
  'Average': 'var(--accent-amber)',
  'Below Average': 'var(--accent-amber)',
  'Poor': 'var(--accent-red)',
}[rating] || 'var(--text-secondary)');

export default function InterviewPrep() {
  const [role, setRole] = useState('Software Engineer');
  const [level, setLevel] = useState('Mid');
  const [numQ, setNumQ] = useState(5);
  const [sessionId, setSessionId] = useState('');
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [phase, setPhase] = useState('setup'); // setup | interview | done
  const [evaluations, setEvaluations] = useState([]);
  const [error, setError] = useState('');

  const handleStart = async () => {
    setStarting(true);
    setError('');
    try {
      const res = await startInterview(role, level, numQ);
      setSessionId(res.data.session_id);
      setQuestions(res.data.questions);
      setCurrentQ(0);
      setMessages([
        {
          role: 'ai',
          content: `👋 Welcome to your ${level} ${role} mock interview! I'll ask you ${numQ} questions. Take your time to answer each one thoughtfully.\n\n**Question 1:** ${res.data.questions[0]?.question}`,
        },
      ]);
      setPhase('interview');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to start interview. Check backend connection.');
    } finally {
      setStarting(false);
    }
  };

  const handleSendAnswer = async () => {
    const answer = inputValue.trim();
    if (!answer || loading) return;

    const q = questions[currentQ];
    setMessages((prev) => [...prev, { role: 'user', content: answer }]);
    setInputValue('');
    setLoading(true);

    try {
      const res = await evaluateAnswer(sessionId, q.question, answer, role);
      const ev = res.data.evaluation;
      setEvaluations((prev) => [...prev, { ...ev, question: q.question }]);

      const feedback = `**Score: ${ev.score}/10 — ${ev.rating}**\n\n` +
        `**Strengths:** ${ev.strengths?.join(', ')}\n\n` +
        `**To Improve:** ${ev.improvements?.join(', ')}\n\n` +
        `**Key Points:** ${ev.model_answer_hints}`;

      const nextIdx = currentQ + 1;
      const isLast = nextIdx >= questions.length;

      const nextMsg = isLast
        ? `\n\n🎉 **Interview Complete!** Great job completing the session. Check your results below.`
        : `\n\n**Question ${nextIdx + 1}:** ${questions[nextIdx]?.question}`;

      setMessages((prev) => [...prev, { role: 'ai', content: feedback + nextMsg }]);

      if (isLast) {
        setPhase('done');
      } else {
        setCurrentQ(nextIdx);
      }
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'ai', content: '⚠️ Could not evaluate answer. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const avgScore = evaluations.length
    ? (evaluations.reduce((a, e) => a + e.score, 0) / evaluations.length).toFixed(1)
    : 0;

  const resetSession = () => {
    setPhase('setup');
    setMessages([]);
    setQuestions([]);
    setEvaluations([]);
    setCurrentQ(0);
    setInputValue('');
    setSessionId('');
    setError('');
  };

  return (
    <div className="page-wrapper ip-page">
      <div className="page-header">
        <div className="badge badge-violet" style={{ margin: '0 auto 16px', display: 'inline-flex' }}>
          <Mic size={14} /> AI Interview Coach
        </div>
        <h1>Mock Interview <span className="text-gradient">Preparation</span></h1>
        <p>Practice with AI-generated questions and get instant, detailed feedback on your answers.</p>
      </div>

      <div className="container ip-container">
        {/* Setup Panel */}
        {phase === 'setup' && (
          <div className="ip-setup card animate-fade">
            <h2>Configure Your Interview</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
              Choose your role and experience level to get tailored questions.
            </p>

            <div className="ip-form-grid">
              <div>
                <label>Target Role</label>
                <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label>Experience Level</label>
                <select className="select" value={level} onChange={(e) => setLevel(e.target.value)}>
                  {LEVELS.map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label>Number of Questions</label>
                <select className="select" value={numQ} onChange={(e) => setNumQ(Number(e.target.value))}>
                  {[3, 5, 7, 10].map((n) => <option key={n} value={n}>{n} Questions</option>)}
                </select>
              </div>
            </div>

            {error && <div className="ip-error">⚠️ {error}</div>}

            <button
              className="btn btn-primary"
              onClick={handleStart}
              disabled={starting}
              style={{ width: '100%', justifyContent: 'center', marginTop: 24 }}
            >
              {starting
                ? <><Loader2 size={18} className="ip-spin" /> Generating Questions...</>
                : <><Play size={18} /> Start Interview</>}
            </button>
          </div>
        )}

        {/* Interview Panel */}
        {(phase === 'interview' || phase === 'done') && (
          <div className="ip-interview animate-fade">
            {/* Progress */}
            <div className="ip-progress card-flat">
              <div className="ip-progress-info">
                <span>{role} · {level} Level</span>
                <span>{Math.min(currentQ + (phase === 'done' ? 0 : 0), questions.length)}/{questions.length} answered</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${(Math.min(evaluations.length, questions.length) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Chat */}
            <div className="ip-chat card">
              <ChatInterface
                messages={messages}
                onSendMessage={handleSendAnswer}
                inputValue={inputValue}
                onInputChange={setInputValue}
                isLoading={loading}
                placeholder="Type your answer here..."
                disabled={phase === 'done'}
              />
            </div>

            {/* Results when done */}
            {phase === 'done' && (
              <div className="ip-results animate-fade">
                <div className="ip-results-header card">
                  <div className="ip-results-score">
                    <div className="ip-avg-score">{avgScore}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Avg Score / 10</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3>Interview Complete! 🎉</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 8 }}>
                      You answered {evaluations.length} questions. Here's your detailed breakdown.
                    </p>
                    <button className="btn btn-outline btn-sm" onClick={resetSession} style={{ marginTop: 12 }}>
                      <RotateCcw size={14} /> New Interview
                    </button>
                  </div>
                </div>

                {evaluations.map((ev, i) => (
                  <div key={i} className="ip-eval-card card">
                    <div className="ip-eval-header">
                      <span className="ip-eval-q">Q{i + 1}: {ev.question}</span>
                      <div className="ip-eval-score" style={{ color: ratingColor(ev.rating) }}>
                        {ev.score}/10
                        <span className="ip-eval-rating">{ev.rating}</span>
                      </div>
                    </div>
                    {ev.follow_up && (
                      <div className="ip-followup">💡 Follow-up: <em>{ev.follow_up}</em></div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
