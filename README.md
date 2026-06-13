# AI Resume Analyzer Pro

## Professional ATS Resume Scoring & Analysis Platform

### Quick Start

#### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
python main.py
```
Backend runs at: http://localhost:8000

#### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at: http://localhost:3000

### Features
- PDF & DOCX Resume Parsing
- 50+ Skills Detection across 9 categories
- Multi-dimensional ATS Scoring (Skill, Experience, Education, Keywords, Format)
- Interactive Charts (Bar, Radar, Doughnut)
- AI-Powered Improvement Suggestions
- Glassmorphism UI Design
- Responsive Layout

### Tech Stack
- **Backend:** FastAPI, spaCy, scikit-learn, pdfplumber
- **Frontend:** React 18, Tailwind CSS, Framer Motion, Chart.js
- **AI/NLP:** spaCy NER, TF-IDF, Cosine Similarity

### API Endpoints
- POST /upload-resume - Upload resume file
- POST /analyze - Analyze resume vs job description
- GET /report/{id} - Get analysis report
- GET /history - List past analyses
- GET /health - Health check
