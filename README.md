# Paper2Code Studio

Transform research papers into executable code using AI.

## Features

- **Visual Annotation**: Select and analyze regions from PDF papers
- **Code Generation**: Convert paper concepts into Python code
- **LaTeX Extraction**: Extract mathematical equations as LaTeX snippets
- **Paper Comparison**: Compare two research papers side-by-side
- **Connected Papers**: Visualize citation networks with clickable nodes
- **Text-to-Speech**: Listen to paper explanations

## Tech Stack

**Frontend**: Next.js, React, TypeScript, Tailwind CSS, Monaco Editor, Framer Motion

**Backend**: Python, FastAPI, Google Gemini AI, Groq (fallback), PyMuPDF

## Setup

### Prerequisites
- Node.js 18+
- Python 3.10+

### Installation

```bash
# Run setup script (installs all dependencies)
setup.bat
```

Or manually:

```bash
# Backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

### Configuration

1. Copy `.env.example` to `backend/.env`
2. Add your API keys:
   - `GEMINI_API_KEY` - Get from [Google AI Studio](https://aistudio.google.com/)
   - `GROQ_API_KEY` - Get from [Groq Console](https://console.groq.com/)

### Running

```bash
# Start both frontend and backend
start_app.bat
```

Or manually:

```bash
# Terminal 1 - Backend
cd backend
venv\Scripts\activate
uvicorn main:app --reload --port 8000

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Access the app at `http://localhost:3000`

## API Endpoints

- `POST /api/analyze` - Analyze image region from paper
- `POST /api/analyze_text` - Analyze selected text
- `POST /api/tts` - Generate text-to-speech audio
- `POST /api/universe/compare` - Compare two PDFs
- `POST /api/universe/latex` - Extract LaTeX from PDF
- `POST /api/universe/references` - Extract references for knowledge graph

## License

MIT
