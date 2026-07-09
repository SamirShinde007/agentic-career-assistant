import { Link } from 'react-router-dom';
import {
  Brain, FileText, Mic, Map, ArrowRight,
  Zap, Shield, TrendingUp, CheckCircle
} from 'lucide-react';
import './Home.css';

const features = [
  {
    icon: FileText,
    title: 'Resume Analysis',
    description: 'AI-powered ATS scoring with section-by-section feedback, keyword analysis, and actionable improvements.',
    color: '#3b82f6',
    gradient: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(59,130,246,0.05))',
    link: '/resume',
    badge: 'PDF & DOCX',
  },
  {
    icon: Mic,
    title: 'Interview Coach',
    description: 'Role-specific mock interviews with AI-evaluated answers, ratings, and personalized coaching tips.',
    color: '#8b5cf6',
    gradient: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(139,92,246,0.05))',
    link: '/interview',
    badge: 'Any Role',
  },
  {
    icon: Map,
    title: 'Career Guidance',
    description: 'Personalized career path mapping with skill gap analysis, learning roadmap, and salary insights.',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(16,185,129,0.05))',
    link: '/career',
    badge: 'Personalized',
  },
];

const stats = [
  { value: 'Gemini', label: 'Powered by Google AI' },
  { value: 'LangChain', label: 'Agentic AI Framework' },
  { value: 'RAG', label: 'Vector Search' },
  { value: 'FastAPI', label: 'High Performance Backend' },
];

const techStack = [
  { name: 'Google Gemini', desc: 'LLM Engine' },
  { name: 'LangChain', desc: 'Agent Framework' },
  { name: 'FastAPI', desc: 'Backend API' },
  { name: 'React.js', desc: 'Frontend' },
  { name: 'ChromaDB', desc: 'Vector Store' },
  { name: 'MySQL', desc: 'Database' },
];

export default function Home() {
  return (
    <div className="home page-wrapper">
      {/* Hero */}
      <section className="hero">
        <div className="hero__bg-grid" />
        <div className="hero__orbs">
          <div className="hero__orb hero__orb--1" />
          <div className="hero__orb hero__orb--2" />
          <div className="hero__orb hero__orb--3" />
        </div>
        <div className="container hero__content">
          <div className="hero__badge animate-fade">
            <Zap size={14} />
            Powered by Google Gemini + LangChain
          </div>
          <h1 className="hero__title animate-fade delay-1">
            Your AI-Powered
            <br />
            <span className="text-gradient">Career Companion</span>
          </h1>
          <p className="hero__subtitle animate-fade delay-2">
            Analyze your resume, ace interviews, and chart your career path —
            all powered by state-of-the-art Agentic AI.
          </p>
          <div className="hero__actions animate-fade delay-3">
            <Link to="/resume" className="btn btn-primary btn-lg">
              Analyze My Resume <ArrowRight size={18} />
            </Link>
            <Link to="/interview" className="btn btn-outline btn-lg">
              Practice Interview
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-bar">
        <div className="container">
          <div className="stats-bar__grid">
            {stats.map((s, i) => (
              <div key={i} className="stats-bar__item">
                <div className="stats-bar__value">{s.value}</div>
                <div className="stats-bar__label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section container">
        <div className="section-label">Core Features</div>
        <h2 className="section-title">Everything You Need to <span className="text-gradient">Land Your Dream Job</span></h2>
        <div className="features-grid">
          {features.map(({ icon: Icon, title, description, color, gradient, link, badge }) => (
            <Link to={link} key={title} className="feature-card card">
              <div className="feature-card__header">
                <div className="feature-card__icon" style={{ background: gradient, border: `1px solid ${color}33` }}>
                  <Icon size={26} style={{ color }} />
                </div>
                <span className="badge badge-blue">{badge}</span>
              </div>
              <h3 className="feature-card__title">{title}</h3>
              <p className="feature-card__desc">{description}</p>
              <div className="feature-card__cta" style={{ color }}>
                Get Started <ArrowRight size={16} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section className="section how-section">
        <div className="container">
          <div className="section-label">How It Works</div>
          <h2 className="section-title">Agentic AI in <span className="text-gradient">Action</span></h2>
          <div className="how-steps">
            {[
              { step: '01', title: 'Upload or Input', desc: 'Upload your resume PDF/DOCX or enter your career details into the assistant.' },
              { step: '02', title: 'AI Processes', desc: 'LangChain agents orchestrate Gemini API calls with your data for context-aware analysis.' },
              { step: '03', title: 'Get Insights', desc: 'Receive structured feedback, scores, roadmaps, and personalized recommendations instantly.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="how-step">
                <div className="how-step__number">{step}</div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="section container">
        <div className="section-label">Built With</div>
        <h2 className="section-title">Modern <span className="text-gradient">Tech Stack</span></h2>
        <div className="grid-3" style={{ marginTop: 32 }}>
          {techStack.map(({ name, desc }) => (
            <div key={name} className="tech-card card-flat">
              <div className="tech-card__name">{name}</div>
              <div className="tech-card__desc">{desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-section__inner container">
          <h2>Ready to Supercharge Your Career?</h2>
          <p>Upload your resume and get AI-powered feedback in seconds.</p>
          <Link to="/resume" className="btn btn-primary btn-lg">
            Start For Free <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
