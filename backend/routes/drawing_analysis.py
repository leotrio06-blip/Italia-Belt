from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import Optional
import os
import base64
from io import BytesIO
from PIL import Image
import fitz  # PyMuPDF for PDF handling
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
from dotenv import load_dotenv
import uuid
import logging

load_dotenv()

router = APIRouter()
logger = logging.getLogger(__name__)

class DrawingAnalysisResponse(BaseModel):
    width: Optional[float] = None
    length: Optional[float] = None
    thickness: Optional[str] = None
    confidence: str
    raw_response: str
    notes: Optional[str] = None

def pdf_to_image_base64(pdf_bytes: bytes) -> str:
    """Convert first page of PDF to base64 image"""
    try:
        pdf_document = fitz.open(stream=pdf_bytes, filetype="pdf")
        first_page = pdf_document[0]
        
        # Render page to image at high resolution
        pix = first_page.get_pixmap(matrix=fitz.Matrix(2, 2))
        img_bytes = pix.tobytes("png")
        
        pdf_document.close()
        
        return base64.b64encode(img_bytes).decode('utf-8')
    except Exception as e:
        logger.error(f"PDF conversion error: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Error converting PDF: {str(e)}")

def image_to_base64(image_bytes: bytes, content_type: str) -> str:
    """Convert image to base64"""
    try:
        # Open and convert image
        img = Image.open(BytesIO(image_bytes))
        
        # Convert to RGB if necessary
        if img.mode in ('RGBA', 'LA', 'P'):
            background = Image.new('RGB', img.size, (255, 255, 255))
            if img.mode == 'P':
                img = img.convert('RGBA')
            background.paste(img, mask=img.split()[-1] if img.mode in ('RGBA', 'LA') else None)
            img = background
        
        # Convert to PNG for consistency
        buffer = BytesIO()
        img.save(buffer, format='PNG')
        img_bytes = buffer.getvalue()
        
        return base64.b64encode(img_bytes).decode('utf-8')
    except Exception as e:
        logger.error(f"Image conversion error: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Error processing image: {str(e)}")

async def analyze_drawing_with_gpt(image_base64: str) -> DrawingAnalysisResponse:
    """Analyze technical drawing using GPT-4 Vision"""
    try:
        api_key = os.getenv('EMERGENT_LLM_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="API key not configured")
        
        # Create unique session for this analysis
        session_id = f"drawing-analysis-{uuid.uuid4()}"
        
        # Initialize GPT-5.1 chat
        chat = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message="You are an expert technical drawing analyzer. Your job is to extract precise dimensions from technical drawings."
        ).with_model("openai", "gpt-5.1")
        
        # Create image content
        image_content = ImageContent(image_base64=image_base64)
        
        # Create analysis prompt
        prompt = """Analyze this technical drawing and extract the following dimensions:

1. WIDTH/LARGHEZZA (in millimeters)
2. LENGTH/LUNGHEZZA (in millimeters)  
3. THICKNESS/SPESSORE (in millimeters)

Look for:
- Dimension lines with measurements
- Annotations and labels
- Scale information
- Any text indicating sizes

Respond ONLY in this exact JSON format:
{
  "width": <number or null>,
  "length": <number or null>,
  "thickness": <number or null>,
  "confidence": "high/medium/low",
  "notes": "Any additional observations"
}

If you cannot find a dimension, use null. Be precise with numbers."""

        # Send message with image
        user_message = UserMessage(
            text=prompt,
            file_contents=[image_content]
        )
        
        response = await chat.send_message(user_message)
        logger.info(f"GPT Response: {response}")
        
        # Parse response
        import json
        try:
            # Try to extract JSON from response
            response_text = response.strip()
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
            
            parsed = json.loads(response_text)
            
            return DrawingAnalysisResponse(
                width=parsed.get('width'),
                length=parsed.get('length'),
                thickness=str(parsed.get('thickness')) + 'mm' if parsed.get('thickness') else None,
                confidence=parsed.get('confidence', 'low'),
                raw_response=response,
                notes=parsed.get('notes')
            )
        except json.JSONDecodeError as e:
            logger.error(f"JSON parse error: {str(e)}")
            # Fallback: return raw response
            return DrawingAnalysisResponse(
                width=None,
                length=None,
                thickness=None,
                confidence='low',
                raw_response=response,
                notes='Could not parse structured response'
            )
            
    except Exception as e:
        logger.error(f"Analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error analyzing drawing: {str(e)}")

@router.post("/analyze-drawing", response_model=DrawingAnalysisResponse)
async def analyze_drawing(file: UploadFile = File(...)):
    """
    Analyze a technical drawing and extract dimensions automatically
    Supports: PDF, JPG, PNG, DWG (as image)
    """
    try:
        # Read file content
        content = await file.read()
        content_type = file.content_type or ''
        
        # Convert to base64 image
        if 'pdf' in content_type.lower() or file.filename.lower().endswith('.pdf'):
            logger.info("Converting PDF to image...")
            image_base64 = pdf_to_image_base64(content)
        elif any(ext in content_type.lower() for ext in ['jpeg', 'jpg', 'png', 'webp']) or \
             any(file.filename.lower().endswith(ext) for ext in ['.jpg', '.jpeg', '.png', '.webp']):
            logger.info("Converting image to base64...")
            image_base64 = image_to_base64(content, content_type)
        else:
            raise HTTPException(
                status_code=400, 
                detail=f"Unsupported file type: {content_type}. Please upload PDF, JPG, PNG, or WEBP."
            )
        
        # Analyze with GPT Vision
        logger.info("Analyzing drawing with GPT-5.1 Vision...")
        result = await analyze_drawing_with_gpt(image_base64)
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Unexpected error: {str(e)}")
