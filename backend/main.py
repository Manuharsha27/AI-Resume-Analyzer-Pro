"""
AI-Powered Resume Analyzer & ATS Score Checker
Professional FastAPI Backend with Advanced NLP
"""
import os
import re
import json
import uuid
import shutil
from datetime import datetime
from typing import List, Dict, Any, Optional
from pathlib import Path

import pdfplumber
from docx import Document
import spacy
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
from fastapi import FastAPI, File, UploadFile, Form, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

# Initialize spaCy
try:
    nlp = spacy.load("en_core_web_sm")
except:
    import subprocess
    subprocess.run(["python", "-m", "spacy", "download", "en_core_web_sm"])
    nlp = spacy.load("en_core_web_sm")

app = FastAPI(
    title="AI Resume Analyzer Pro",
    description="Professional ATS Resume Scoring & Analysis API",
    version="2.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Storage
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
analysis_db: Dict[str, Dict] = {}

# ============================================================
# COMPREHENSIVE SKILLS DATABASE
# ============================================================
SKILLS_DB = {
    "programming": [
        "python", "java", "javascript", "typescript", "c++", "c#", "go", "rust",
        "ruby", "php", "swift", "kotlin", "scala", "perl", "r", "matlab",
        "sql", "bash", "powershell", "shell scripting"
    ],
    "web_frontend": [
        "react", "vue", "angular", "svelte", "next.js", "nuxt.js", "html",
        "css", "sass", "less", "tailwind css", "bootstrap", "jquery",
        "webpack", "vite", "redux", "zustand", "graphql", "rest api"
    ],
    "web_backend": [
        "fastapi", "flask", "django", "express", "spring boot", "laravel",
        "ruby on rails", "asp.net", "node.js", "nestjs", "go gin",
        "graphql", "rest api", "microservices", "api design"
    ],
    "databases": [
        "mongodb", "postgresql", "mysql", "sqlite", "redis", "elasticsearch",
        "cassandra", "dynamodb", "firebase", "supabase", "neo4j",
        "database design", "sql optimization", "data modeling"
    ],
    "cloud_devops": [
        "aws", "azure", "gcp", "google cloud", "docker", "kubernetes",
        "terraform", "ansible", "jenkins", "github actions", "gitlab ci",
        "circleci", "travisci", "prometheus", "grafana", "elk stack",
        "serverless", "lambda", "ec2", "s3", "cloudformation", "helm"
    ],
    "ai_ml": [
        "machine learning", "deep learning", "nlp", "computer vision",
        "tensorflow", "pytorch", "keras", "scikit-learn", "pandas",
        "numpy", "matplotlib", "seaborn", "plotly", "jupyter",
        "opencv", "hugging face", "transformers", "llm", "openai",
        "langchain", "vector databases", "rag", "fine-tuning",
        "data science", "statistical analysis", "a/b testing"
    ],
    "mobile": [
        "react native", "flutter", "ios", "android", "swift", "kotlin",
        "xamarin", "ionic", "cordova", "mobile app development"
    ],
    "soft_skills": [
        "leadership", "team management", "agile", "scrum", "kanban",
        "project management", "communication", "problem solving",
        "critical thinking", "mentoring", "cross-functional collaboration"
    ],
    "tools": [
        "git", "github", "gitlab", "bitbucket", "jira", "confluence",
        "notion", "slack", "trello", "asana", "linear", "figma",
        "postman", "swagger", "vscode", "intellij", "pycharm"
    ]
}

# Flatten for quick lookup
ALL_SKILLS = []
for category, skills in SKILLS_DB.items():
    ALL_SKILLS.extend(skills)

# ============================================================
# DATA MODELS
# ============================================================
class AnalysisRequest(BaseModel):
    job_description: str = Field(..., min_length=10)
    resume_id: Optional[str] = None

class AnalysisResponse(BaseModel):
    id: str
    ats_score: float
    grade: str
    skill_match: Dict[str, Any]
    experience_match: Dict[str, Any]
    education_match: Dict[str, Any]
    keyword_match: Dict[str, Any]
    format_score: Dict[str, Any]
    missing_skills: List[str]
    suggestions: List[str]
    ai_suggestions: Optional[str] = None
    resume_data: Dict[str, Any]
    job_data: Dict[str, Any]
    created_at: str

# ============================================================
# RESUME PARSER
# ============================================================
class ResumeParser:
    def __init__(self):
        self.email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        self.phone_pattern = r'(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}'
        self.url_pattern = r'https?://(?:[-\w.])+(?:[:\d]+)?(?:/(?:[\w/_.])*(?:\?(?:[\w&=%.])*)?(?:#(?:[\w.])*)?)?'

    def extract_text(self, file_path: str) -> str:
        ext = Path(file_path).suffix.lower()
        if ext == '.pdf':
            return self._extract_pdf(file_path)
        elif ext in ['.docx', '.doc']:
            return self._extract_docx(file_path)
        else:
            raise HTTPException(400, "Unsupported file format. Use PDF or DOCX.")

    def _extract_pdf(self, path: str) -> str:
        text = ""
        try:
            with pdfplumber.open(path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
        except Exception as e:
            raise HTTPException(400, f"PDF extraction failed: {str(e)}")
        return text

    def _extract_docx(self, path: str) -> str:
        text = ""
        try:
            doc = Document(path)
            for para in doc.paragraphs:
                text += para.text + "\n"
            for table in doc.tables:
                for row in table.rows:
                    for cell in row.cells:
                        text += cell.text + " "
                    text += "\n"
        except Exception as e:
            raise HTTPException(400, f"DOCX extraction failed: {str(e)}")
        return text

    def parse(self, text: str) -> Dict[str, Any]:
        return {
            "contact": self._extract_contact(text),
            "skills": self._extract_skills(text),
            "education": self._extract_education(text),
            "experience": self._extract_experience(text),
            "projects": self._extract_projects(text),
            "certifications": self._extract_certifications(text),
            "raw_text": text,
            "word_count": len(text.split()),
            "char_count": len(text)
        }

    def _extract_contact(self, text: str) -> Dict[str, Any]:
        lines = text.split('\n')
        contact = {"name": None, "email": None, "phone": None, "links": []}

        # Email
        emails = re.findall(self.email_pattern, text)
        if emails:
            contact["email"] = emails[0]

        # Phone
        phones = re.findall(self.phone_pattern, text)
        if phones:
            contact["phone"] = phones[0]

        # Links
        links = re.findall(self.url_pattern, text)
        contact["links"] = links[:5]  # Limit to 5

        # Name (first 3 lines, capitalized, not too long)
        for line in lines[:5]:
            line = line.strip()
            if line and len(line.split()) <= 4 and line[0].isupper():
                if not any(x in line.lower() for x in ['resume', 'cv', 'curriculum', 'vitae', 'email', 'phone', 'linkedin']):
                    if all(w[0].isupper() for w in line.split() if w):
                        contact["name"] = line
                        break

        return contact

    def _extract_skills(self, text: str) -> Dict[str, List[str]]:
        text_lower = text.lower()
        found = {cat: [] for cat in SKILLS_DB.keys()}

        for category, skills in SKILLS_DB.items():
            for skill in skills:
                # Check for exact match or word boundary match
                pattern = r'\b' + re.escape(skill) + r'\b'
                if re.search(pattern, text_lower) or skill in text_lower:
                    if skill not in found[category]:
                        found[category].append(skill)

        # Also extract from "Skills" section
        skills_section = self._extract_section(text, ["skills", "technical skills", "core competencies"])
        if skills_section:
            doc = nlp(skills_section)
            for token in doc:
                if token.pos_ in ["NOUN", "PROPN"] and len(token.text) > 2:
                    skill_lower = token.text.lower()
                    for category, skills in SKILLS_DB.items():
                        if any(s in skill_lower for s in skills) and skill_lower not in found[category]:
                            found[category].append(skill_lower)

        return found

    def _extract_education(self, text: str) -> List[Dict[str, Any]]:
        education = []
        edu_keywords = ['bachelor', 'master', 'phd', 'doctorate', 'b.tech', 'm.tech', 
                       'b.e.', 'm.e.', 'b.sc', 'm.sc', 'mba', 'b.a.', 'm.a.', 'high school',
                       'diploma', 'associate', 'degree', 'university', 'college', 'institute']

        lines = text.split('\n')
        for i, line in enumerate(lines):
            line_lower = line.lower().strip()
            if any(kw in line_lower for kw in edu_keywords):
                edu_entry = {
                    "degree": line.strip(),
                    "institution": None,
                    "year": None,
                    "gpa": None
                }

                # Look for institution in nearby lines
                for j in range(max(0, i-2), min(len(lines), i+3)):
                    if j != i and len(lines[j].strip()) > 3:
                        if any(x in lines[j].lower() for x in ['university', 'college', 'institute', 'school']):
                            edu_entry["institution"] = lines[j].strip()

                        # Year
                        year_match = re.search(r'(19|20)\d{2}', lines[j])
                        if year_match and not edu_entry["year"]:
                            edu_entry["year"] = year_match.group()

                        # GPA
                        gpa_match = re.search(r'gpa[\s:]*([0-4]\.\d{1,2})', lines[j].lower())
                        if gpa_match:
                            edu_entry["gpa"] = float(gpa_match.group(1))

                education.append(edu_entry)

        return education

    def _extract_experience(self, text: str) -> Dict[str, Any]:
        exp = {"years": 0, "entries": [], "summary": ""}

        # Extract years of experience
        patterns = [
            r'(\d+)\+?\s*(?:years?|yrs?)\s*(?:of\s*)?experience',
            r'experience[\s:]*(?:of\s*)?(\d+)\+?\s*(?:years?|yrs?)',
        ]
        for pattern in patterns:
            match = re.search(pattern, text.lower())
            if match:
                exp["years"] = int(match.group(1))
                break

        # Extract job entries (simplified)
        lines = text.split('\n')
        current_entry = None
        for i, line in enumerate(lines):
            line = line.strip()
            if not line:
                continue

            # Detect job title patterns
            if re.search(r'([A-Z][a-zA-Z\s]+)(?:at|@|\-|\—)\s*([A-Z][a-zA-Z\s&]+)', line):
                if current_entry:
                    exp["entries"].append(current_entry)
                current_entry = {"title": line, "description": ""}
            elif current_entry and len(line) > 10:
                current_entry["description"] += line + " "

        if current_entry:
            exp["entries"].append(current_entry)

        return exp

    def _extract_projects(self, text: str) -> List[Dict[str, str]]:
        projects = []
        section = self._extract_section(text, ["projects", "personal projects", "key projects"])
        if section:
            lines = section.split('\n')
            for line in lines:
                line = line.strip()
                if line and len(line) > 10 and not line.lower().startswith('project'):
                    projects.append({"name": line[:50], "description": line})
        return projects[:10]

    def _extract_certifications(self, text: str) -> List[str]:
        certs = []
        section = self._extract_section(text, ["certifications", "certificates", "licenses"])
        if section:
            lines = section.split('\n')
            for line in lines:
                line = line.strip()
                if line and len(line) > 5:
                    certs.append(line)
        return certs[:10]

    def _extract_section(self, text: str, headers: List[str]) -> Optional[str]:
        lines = text.split('\n')
        start_idx = None
        for i, line in enumerate(lines):
            line_lower = line.lower().strip()
            if any(h in line_lower for h in headers) and len(line_lower) < 30:
                start_idx = i + 1
                break

        if start_idx is None:
            return None

        section_lines = []
        for i in range(start_idx, min(len(lines), start_idx + 50)):
            line = lines[i].strip()
            if line and line[0].isupper() and len(line) < 30 and any(h in line.lower() for h in 
                ['education', 'experience', 'skills', 'projects', 'summary', 'objective']):
                break
            section_lines.append(line)

        return '\n'.join(section_lines)

# ============================================================
# ATS SCORING ENGINE
# ============================================================
class ATSScorer:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(
            max_features=1000,
            stop_words='english',
            ngram_range=(1, 2),
            min_df=1
        )

        self.weights = {
            "skill_match": 0.35,
            "experience_match": 0.20,
            "education_match": 0.15,
            "keyword_match": 0.15,
            "format_compliance": 0.15
        }

    def score(self, resume_data: Dict, job_text: str) -> Dict[str, Any]:
        job_data = self._parse_job_description(job_text)

        skill_score = self._calculate_skill_match(resume_data["skills"], job_data["skills"])
        exp_score = self._calculate_experience_match(resume_data["experience"], job_data)
        edu_score = self._calculate_education_match(resume_data["education"], job_data)
        keyword_score = self._calculate_keyword_match(resume_data["raw_text"], job_text)
        format_score = self._calculate_format_score(resume_data)

        total = (
            self.weights["skill_match"] * skill_score["score"] +
            self.weights["experience_match"] * exp_score["score"] +
            self.weights["education_match"] * edu_score["score"] +
            self.weights["keyword_match"] * keyword_score["score"] +
            self.weights["format_compliance"] * format_score["score"]
        )

        grade = self._get_grade(total)
        missing = skill_score["missing"]
        suggestions = self._generate_suggestions(total, missing, format_score, resume_data)

        return {
            "ats_score": round(total * 100, 1),
            "grade": grade,
            "skill_match": skill_score,
            "experience_match": exp_score,
            "education_match": edu_score,
            "keyword_match": keyword_score,
            "format_score": format_score,
            "missing_skills": missing,
            "suggestions": suggestions,
            "job_data": job_data
        }

    def _parse_job_description(self, text: str) -> Dict[str, Any]:
        doc = nlp(text)
        skills = []
        keywords = []

        # Extract skills from job description
        text_lower = text.lower()
        for category, skill_list in SKILLS_DB.items():
            for skill in skill_list:
                if skill in text_lower:
                    skills.append(skill)

        # Extract keywords (nouns and proper nouns)
        for token in doc:
            if token.pos_ in ["NOUN", "PROPN"] and len(token.text) > 2:
                keywords.append(token.text.lower())

        # Extract experience requirements
        exp_req = 0
        match = re.search(r'(\d+)\+?\s*(?:years?|yrs?)', text.lower())
        if match:
            exp_req = int(match.group(1))

        # Extract education requirements
        edu_req = None
        edu_levels = ['phd', 'master', 'bachelor', 'degree']
        for level in edu_levels:
            if level in text.lower():
                edu_req = level
                break

        return {
            "skills": list(set(skills)),
            "keywords": list(set(keywords))[:30],
            "required_experience": exp_req,
            "required_education": edu_req,
            "raw_text": text
        }

    def _calculate_skill_match(self, resume_skills: Dict, job_skills: List) -> Dict[str, Any]:
        resume_flat = []
        for cat_skills in resume_skills.values():
            resume_flat.extend(cat_skills)
        resume_flat = list(set(resume_flat))

        matched = []
        missing = []

        for skill in job_skills:
            found = False
            for r_skill in resume_flat:
                if skill in r_skill or r_skill in skill or self._similarity(skill, r_skill) > 0.8:
                    matched.append(skill)
                    found = True
                    break
            if not found:
                missing.append(skill)

        score = len(matched) / max(len(job_skills), 1) if job_skills else 0.5

        return {
            "score": min(score, 1.0),
            "matched": matched,
            "missing": missing,
            "total_job_skills": len(job_skills),
            "total_resume_skills": len(resume_flat)
        }

    def _calculate_experience_match(self, resume_exp: Dict, job_data: Dict) -> Dict[str, Any]:
        resume_years = resume_exp.get("years", 0)
        required = job_data.get("required_experience", 0)

        if required == 0:
            score = 1.0
        elif resume_years >= required:
            score = 1.0
        else:
            score = resume_years / required

        return {
            "score": score,
            "resume_years": resume_years,
            "required_years": required
        }

    def _calculate_education_match(self, resume_edu: List, job_data: Dict) -> Dict[str, Any]:
        required = job_data.get("required_education", "")
        if not required:
            return {"score": 1.0, "required": None, "found": True}

        edu_levels = {"high school": 1, "diploma": 2, "associate": 3, "bachelor": 4, "master": 5, "phd": 6}
        req_level = edu_levels.get(required, 4)

        max_level = 0
        for edu in resume_edu:
            degree = edu.get("degree", "").lower()
            for level_name, level_val in edu_levels.items():
                if level_name in degree and level_val > max_level:
                    max_level = level_val

        score = 1.0 if max_level >= req_level else (max_level / req_level if req_level > 0 else 0.5)

        return {
            "score": score,
            "required": required,
            "highest_degree": max_level,
            "found": max_level > 0
        }

    def _calculate_keyword_match(self, resume_text: str, job_text: str) -> Dict[str, Any]:
        try:
            vectors = self.vectorizer.fit_transform([resume_text, job_text])
            similarity = cosine_similarity(vectors[0:1], vectors[1:2])[0][0]
            return {"score": float(similarity), "similarity": float(similarity)}
        except:
            return {"score": 0.5, "similarity": 0.5}

    def _calculate_format_score(self, resume_data: Dict) -> Dict[str, Any]:
        score = 1.0
        issues = []

        word_count = resume_data.get("word_count", 0)
        if word_count < 200:
            score -= 0.2
            issues.append("Resume is too short (under 200 words)")
        elif word_count > 1000:
            score -= 0.1
            issues.append("Resume is very long (over 1000 words)")

        contact = resume_data.get("contact", {})
        if not contact.get("email"):
            score -= 0.1
            issues.append("Missing email address")
        if not contact.get("phone"):
            score -= 0.05
            issues.append("Missing phone number")

        skills = resume_data.get("skills", {})
        total_skills = sum(len(v) for v in skills.values())
        if total_skills < 5:
            score -= 0.1
            issues.append("Too few skills listed")

        return {"score": max(score, 0), "issues": issues}

    def _similarity(self, s1: str, s2: str) -> float:
        s1, s2 = s1.lower(), s2.lower()
        if s1 == s2:
            return 1.0
        if s1 in s2 or s2 in s1:
            return 0.9
        words1 = set(s1.split())
        words2 = set(s2.split())
        if words1 and words2:
            intersection = words1 & words2
            if intersection:
                return len(intersection) / max(len(words1), len(words2))
        return 0.0

    def _get_grade(self, score: float) -> str:
        if score >= 0.9: return "A+"
        if score >= 0.85: return "A"
        if score >= 0.80: return "A-"
        if score >= 0.75: return "B+"
        if score >= 0.70: return "B"
        if score >= 0.65: return "B-"
        if score >= 0.60: return "C+"
        if score >= 0.55: return "C"
        if score >= 0.50: return "C-"
        return "D"

    def _generate_suggestions(self, total_score: float, missing: List[str], 
                              format_score: Dict, resume_data: Dict) -> List[str]:
        suggestions = []

        if total_score < 0.7:
            suggestions.append("Add more relevant technical skills to match the job requirements")

        if missing:
            if len(missing) <= 3:
                suggestions.append(f"Critical missing skills: {', '.join(missing[:3])}")
            else:
                suggestions.append(f"Missing {len(missing)} skills including: {', '.join(missing[:5])}")

        for issue in format_score.get("issues", []):
            suggestions.append(f"Format issue: {issue}")

        exp = resume_data.get("experience", {})
        if exp.get("years", 0) == 0:
            suggestions.append("Add quantified work experience with years")

        if not resume_data.get("projects"):
            suggestions.append("Include relevant projects to demonstrate practical skills")

        if not suggestions:
            suggestions.append("Great resume! Minor tweaks could make it even stronger.")

        return suggestions

# ============================================================
# AI SUGGESTIONS ENGINE (Simulated - Replace with Gemini API)
# ============================================================
class AISuggestionEngine:
    def generate(self, resume_data: Dict, job_data: Dict, score_data: Dict) -> str:
        missing = score_data.get("missing_skills", [])
        suggestions = score_data.get("suggestions", [])

        prompt = f"""# AI Resume Analysis Report

## Executive Summary
Your resume scored **{score_data.get('ats_score', 0):.1f}%** (Grade: {score_data.get('grade', 'N/A')}) against this job description.

## Key Findings

### Strengths
- Skills identified: {sum(len(v) for v in resume_data.get('skills', {}).values())}
- Education entries: {len(resume_data.get('education', []))}
- Experience entries: {len(resume_data.get('experience', {}).get('entries', []))}

### Critical Gaps
{chr(10).join(f'- {s}' for s in suggestions[:5]) if suggestions else '- No major issues detected'}

### Missing Skills ({len(missing)})
{chr(10).join(f'- {s}' for s in missing[:10]) if missing else '- None! All required skills are present.'}

## Action Plan

1. **Immediate Actions** (This Week)
   {'- Add missing skills to your resume if you have experience with them' if missing else '- Polish your experience descriptions with action verbs'}
   {'- Include specific projects demonstrating ' + missing[0] if missing else '- Quantify your achievements with metrics (%, $, time saved)'}

2. **Short-term Improvements** (Next 2 Weeks)
   - Tailor your resume summary to match the job description keywords
   - Add measurable achievements to each role
   - Ensure all technical skills are backed by project examples

3. **Skill Development** (1-3 Months)
   {'- Learn: ' + ', '.join(missing[:3]) if len(missing) >= 3 else '- Consider adding certifications in relevant technologies'}
   - Practice coding challenges in the required tech stack
   - Build a portfolio project using the missing technologies

## Interview Preparation
- Prepare to discuss your experience with: {', '.join(list(resume_data.get('skills', {}).get('programming', []))[:5])}
- Research the company and prepare questions about their tech stack
- Practice explaining complex projects in simple terms

---
*Generated by AI Resume Analyzer Pro v2.0*"""

        return prompt

# ============================================================
# API ENDPOINTS
# ============================================================
parser = ResumeParser()
scorer = ATSScorer()
ai_engine = AISuggestionEngine()

@app.post("/upload-resume", response_model=Dict[str, str])
async def upload_resume(file: UploadFile = File(...)):
    file_id = str(uuid.uuid4())
    file_ext = Path(file.filename).suffix
    file_path = UPLOAD_DIR / f"{file_id}{file_ext}"

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return {"resume_id": file_id, "filename": file.filename, "status": "uploaded"}

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_resume(
    resume_id: str = Form(...),
    job_description: str = Form(...)
):
    # Find uploaded file
    files = list(UPLOAD_DIR.glob(f"{resume_id}.*"))
    if not files:
        raise HTTPException(404, "Resume not found. Please upload first.")

    file_path = str(files[0])

    # Parse resume
    raw_text = parser.extract_text(file_path)
    resume_data = parser.parse(raw_text)

    # Score
    score_data = scorer.score(resume_data, job_description)

    # AI Suggestions
    ai_suggestions = ai_engine.generate(resume_data, score_data["job_data"], score_data)

    # Build response
    analysis_id = str(uuid.uuid4())
    result = {
        "id": analysis_id,
        "ats_score": score_data["ats_score"],
        "grade": score_data["grade"],
        "skill_match": score_data["skill_match"],
        "experience_match": score_data["experience_match"],
        "education_match": score_data["education_match"],
        "keyword_match": score_data["keyword_match"],
        "format_score": score_data["format_score"],
        "missing_skills": score_data["missing_skills"],
        "suggestions": score_data["suggestions"],
        "ai_suggestions": ai_suggestions,
        "resume_data": resume_data,
        "job_data": score_data["job_data"],
        "created_at": datetime.now().isoformat()
    }

    analysis_db[analysis_id] = result

    return AnalysisResponse(**result)

@app.get("/report/{analysis_id}")
async def get_report(analysis_id: str):
    if analysis_id not in analysis_db:
        raise HTTPException(404, "Analysis not found")
    return analysis_db[analysis_id]

@app.get("/history")
async def get_history(limit: int = 10):
    sorted_items = sorted(
        analysis_db.values(),
        key=lambda x: x["created_at"],
        reverse=True
    )[:limit]
    return {
        "total": len(analysis_db),
        "items": [
            {
                "id": item["id"],
                "ats_score": item["ats_score"],
                "grade": item["grade"],
                "created_at": item["created_at"],
                "missing_skills_count": len(item["missing_skills"])
            }
            for item in sorted_items
        ]
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "2.0.0", "timestamp": datetime.now().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
