# 🤖 Agentic AI Career Assistant

A full-stack **AI-powered career assistant** built with Google Gemini API, LangChain, FastAPI, React.js, MySQL, and ChromaDB.

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📄 **Resume Analysis** | Upload PDF/DOCX → AI ATS scoring, section feedback, keyword gaps |
| 🎤 **Interview Coach** | Role-specific mock interview with AI-evaluated answers |
| 🗺️ **Career Guidance** | Skill gap analysis, learning roadmap, salary insights |
| 🔍 **Job Match** | Match your resume against any job description |

## 🛠 Tech Stack

- **Frontend**: React.js + Vite, Axios, React Router
- **Backend**: Python, FastAPI, Uvicorn
- **AI**: Google Gemini API (`gemini-1.5-flash`), LangChain
- **Vector DB**: ChromaDB (RAG for resume search)
- **Database**: MySQL (SQLAlchemy ORM)
- **File Parsing**: PyMuPDF (PDF), python-docx (DOCX)
- **Deployment**: Vercel (frontend) + Railway (backend)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/career-assistant.git
cd career-assistant
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate   # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env with your API key and MySQL credentials
```

**Edit `.env`:**
```env
GOOGLE_API_KEY=your_gemini_api_key_here
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=career_assistant
```

```bash
# Start the backend
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000  
API docs at: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at: http://localhost:5173

## 📡 API Endpoints

### Resume
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/resume/analyze` | Upload & analyze resume |
| POST | `/api/resume/job-match` | Match resume vs job description |
| GET | `/api/resume/history/{id}` | Get previous analysis |

### Interview
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/interview/start` | Start mock interview session |
| POST | `/api/interview/evaluate` | Evaluate candidate answer |
| GET | `/api/interview/session/{id}` | Get session history |

### Career
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/career/guidance` | Generate career roadmap |
| GET | `/api/career/session/{id}` | Get previous guidance |

## 🌐 Deployment

### Frontend → Vercel
1. Push `frontend/` to GitHub
2. Import to [Vercel](https://vercel.com)
3. Set env var: `VITE_API_URL=https://your-backend.railway.app`
4. Deploy!

### Backend → Railway
1. Push `backend/` to GitHub
2. Import to [Railway](https://railway.app)
3. Add MySQL service or use Railway's MySQL plugin
4. Set all env vars from `.env.example`
5. Deploy!

## 📁 Project Structure

```
career-assistant/
├── backend/
│   ├── agents/           # LangChain AI agents
│   ├── routers/          # FastAPI route handlers
│   ├── services/         # File parser, Gemini, ChromaDB
│   ├── models/           # SQLAlchemy ORM models
│   ├── main.py           # FastAPI entry point
│   └── requirements.txt
└── frontend/
    └── src/
        ├── components/   # Reusable UI components
        ├── pages/        # Page components
        └── services/     # API service layer
```

## 🔑 Get Your Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/)
2. Sign in with your Google account
3. Click "Get API Key" → Create API Key
4. Copy the key to your `.env` file

---

Built with ❤️ using Google Gemini + LangChain
