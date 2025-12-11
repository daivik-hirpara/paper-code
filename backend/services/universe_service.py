import fitz
from typing import List, Dict, Any, Optional
from core.gemini_client import GeminiClient
import os

class UniverseService:
    def __init__(self):
        self.gemini = GeminiClient()

    async def _extract_text_from_pdf(self, file_bytes: bytes) -> str:
        try:
            doc = fitz.open(stream=file_bytes, filetype="pdf")
            text = ""
            for page in doc:
                text += page.get_text()
            return text
        except Exception as e:
            print(f"Error extracting text: {e}")
            return ""

    async def compare_papers(self, file1: bytes, file2: bytes) -> Dict[str, Any]:
        text1 = await self._extract_text_from_pdf(file1)
        text2 = await self._extract_text_from_pdf(file2)

        text1 = text1[:20000]
        text2 = text2[:20000]

        prompt = f"""
        COMPARE these two research papers.
        
        PAPER A TEXT:
        {text1}
        
        PAPER B TEXT:
        {text2}
        
        Produce a JSON comparison with this strict structure:
        {{
            "paper_a_title": "Title of Paper A",
            "paper_b_title": "Title of Paper B",
            "summary_comparison": "A 2-3 sentence summary of how they differ.",
            "diffs": [
                {{ "category": "Methodology", "a": "Description for A", "b": "Description for B" }},
                {{ "category": "Results", "a": "Description for A", "b": "Description for B" }},
                {{ "category": "Architecture", "a": "Description for A", "b": "Description for B" }}
            ]
        }}
        """
        return await self.gemini.generate_json(prompt, None)

    async def generate_latex(self, file_bytes: bytes) -> Dict[str, Any]:
        text = await self._extract_text_from_pdf(file_bytes)
        text = text[:80000]

        prompt = f"""
        Extract the most important mathematical equations, algorithms, and formulas from this research paper.
        Return them as clean, compilable LaTeX code snippets that can be copy-pasted directly.
        
        DO NOT generate a full document structure (no documentclass, no begin document).
        ONLY extract the core LaTeX for:
        - Key equations (use begin equation or begin align)
        - Algorithms (use algorithm/algorithmic environments if present)
        - Important formulas
        
        CRITICAL: In your JSON response, you MUST escape all backslashes.
        For example: Use "\\\\begin" not "\\begin"
        
        PAPER TEXT:
        {text}

        Return a JSON object with an array of snippets.
        Each snippet must have section name and latex_code with PROPERLY ESCAPED backslashes:
        {{{{
            "snippets": [
                {{{{
                    "section": "Main Equation",
                    "latex_code": "\\\\begin{{{{equation}}}}x = y\\\\end{{{{equation}}}}"
                }}}}
            ]
        }}}}
        """
        return await self.gemini.generate_json(prompt, None)

    async def extract_references(self, file_bytes: bytes) -> Dict[str, Any]:
        text = await self._extract_text_from_pdf(file_bytes)
        text = text[-10000:]

        prompt = f"""
        Analyze the References section of this text.
        Extract the simplified list of cited papers to build a knowledge graph.
        
        TEXT:
        {text}
        
        Return JSON:
        {{
            "references": [
                {{ "title": "Title of cited paper", "year": "2023", "relevance": "High/Medium/Low" }}
            ]
        }}
        """
        return await self.gemini.generate_json(prompt, None)
