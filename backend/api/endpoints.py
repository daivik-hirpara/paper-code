from fastapi import APIRouter, UploadFile, File, HTTPException, Body, Response
from typing import List, Optional, Dict, Any
from pydantic import BaseModel
import shutil
import os
import json
from services.pdf_processor import PDFProcessor
from services.project_generator import ProjectGenerator
from core.gemini_client import GeminiClient

router = APIRouter()
pdf_processor = PDFProcessor()
gemini_client = GeminiClient()
from services.universe_service import UniverseService

universe_service = UniverseService()

@router.post("/universe/compare")
async def universe_compare(fileA: UploadFile = File(...), fileB: UploadFile = File(...)):
    try:
        contentA = await fileA.read()
        contentB = await fileB.read()
        return await universe_service.compare_papers(contentA, contentB)
    except Exception as e:
        print(f"Comparison error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/universe/latex")
async def universe_latex(file: UploadFile = File(...)):
    try:
        content = await file.read()
        return await universe_service.generate_latex(content)
    except Exception as e:
        print(f"LaTeX generate error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/universe/references")
async def universe_references(file: UploadFile = File(...)):
    try:
        content = await file.read()
        return await universe_service.extract_references(content)
    except Exception as e:
        print(f"Ref extract error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# In-memory storage for demo purposes
SESSION_STORE = {}

class RegionRequest(BaseModel):
    session_id: str
    page_index: int
    x: float
    y: float
    w: float
    h: float

class TextRequest(BaseModel):
    session_id: str
    text_content: str

class ProjectRequest(BaseModel):
    session_id: str
    code_blocks: List[Dict[str, str]] # List of {filename, content}

@router.get("/health")
async def health_check():
    return {"status": "ok"}

@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    try:
        content = await file.read()
        images = pdf_processor.convert_to_images(content, dpi=150) # Lower DPI for web preview
        
        session_id = file.filename
        SESSION_STORE[session_id] = {
            "pdf_content": content,
            "images_count": len(images)
        }
        
        return {"session_id": session_id, "pages": len(images)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/analyze/region")
async def analyze_region(req: RegionRequest):
    try:
        if req.session_id not in SESSION_STORE:
            raise HTTPException(status_code=404, detail="Session not found")
            
        pdf_content = SESSION_STORE[req.session_id]["pdf_content"]
        
        # Crop High-Res Image for AI
        cropped_img = pdf_processor.crop_region(
            pdf_content, req.page_index, req.x, req.y, req.w, req.h, dpi=300
        )
        
        # Analyze with Vision
        analysis = await gemini_client.analyze_region([cropped_img])
        return analysis
    except Exception as e:
        print(f"Region analysis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/analyze/text")
async def analyze_text(req: TextRequest):
    try:
        analysis = await gemini_client.analyze_text_selection(req.text_content)
        return analysis
    except Exception as e:
        print(f"Text analysis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/project/generate")
async def generate_project(req: ProjectRequest):
    try:
        zip_bytes = project_generator.generate_project_zip(req.code_blocks)
        return Response(
            content=zip_bytes,
            media_type="application/zip",
            headers={"Content-Disposition": "attachment; filename=project.zip"}
        )
    except Exception as e:
         raise HTTPException(status_code=500, detail=str(e))

@router.post("/project/notebook")
async def generate_notebook_endpoint(req: ProjectRequest):
    try:
        notebook_json = project_generator.generate_notebook(req.code_blocks)
        return Response(
            content=notebook_json,
            media_type="application/json",
            headers={"Content-Disposition": "attachment; filename=paper_code.ipynb"}
        )
    except Exception as e:
         raise HTTPException(status_code=500, detail=str(e))

from services.visual_annotator import VisualAnnotator
from gtts import gTTS
import io

visual_annotator = VisualAnnotator()

class TextRequest(BaseModel):
    session_id: str
    text_content: str

@router.post("/analyze/annotate")
async def analyze_annotate(req: RegionRequest):
    try:
        if req.session_id not in SESSION_STORE:
            raise HTTPException(status_code=404, detail="Session not found")
            
        pdf_content = SESSION_STORE[req.session_id]["pdf_content"]
        
        # Crop Image
        cropped_img = pdf_processor.crop_region(
            pdf_content, req.page_index, req.x, req.y, req.w, req.h, dpi=300
        )
        
        # 1. Get Coordinates from AI
        ai_resp = await gemini_client.analyze_annotation([cropped_img])
        items = ai_resp.get("items", [])
        print(f"✨ Magic Annotate found {len(items)} items: {items}")
        
        # 2. Draw on Image
        annotated_b64 = visual_annotator.annotate_image(cropped_img, items)
        
        return {"annotated_image": annotated_b64, "raw_image": gemini_client._image_to_base64(cropped_img)}
    except Exception as e:
        print(f"Annotation error: {e}")
        # Return raw image if annotation fails
        # Assuming we can grab it again or just fail
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/tts")
async def text_to_speech(req: TextRequest):
    try:
        text = req.text_content
        if not text: return Response(content=b"", media_type="audio/mp3")
        
        # Generate Audio
        tts = gTTS(text=text, lang='en')
        buffer = io.BytesIO()
        tts.write_to_fp(buffer)
        buffer.seek(0)
        
        return Response(content=buffer.read(), media_type="audio/mp3")
    except Exception as e:
        print(f"TTS error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
