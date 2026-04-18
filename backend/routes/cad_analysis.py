from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import ezdxf
from ezdxf.addons import odafc
import tempfile
import os
from pathlib import Path
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

# Material hardness and max cut depth per pass
MATERIAL_HARDNESS = {
    "Gomma PARA": {"shore_a": 65, "max_depth_per_pass": 5},  # mm
    "Gomma EPDM": {"shore_a": 70, "max_depth_per_pass": 5},
    "Gomma NBR": {"shore_a": 75, "max_depth_per_pass": 5},
    "Gomma SBR": {"shore_a": 65, "max_depth_per_pass": 5},
    "Gomma Silicone Rossa": {"shore_a": 55, "max_depth_per_pass": 7},
    "Gomma Espansa EPDM": {"shore_a": 30, "max_depth_per_pass": 10},
    "Feltro": {"shore_a": 40, "max_depth_per_pass": 8},
    "Fasit-omnia": {"shore_a": 50, "max_depth_per_pass": 7},
    "Guamotor-G": {"shore_a": 60, "max_depth_per_pass": 6}
}

# Machine limits
MACHINE_LIMITS = {
    "work_area_x": 1005,  # mm
    "work_area_y": 1005,  # mm
    "max_thickness": 30    # mm
}

class GeometryEntity(BaseModel):
    type: str
    points: List[List[float]]
    length: Optional[float] = None

class CADAnalysisResponse(BaseModel):
    success: bool
    filename: str
    dimensions: Dict[str, float]
    geometry: Dict[str, Any]
    production_plan: Dict[str, Any]
    warnings: List[str]
    errors: List[str]

def extract_geometry_from_dxf(dxf_path: str) -> Dict[str, Any]:
    """Extract all geometry entities from DXF file"""
    try:
        doc = ezdxf.readfile(dxf_path)
        msp = doc.modelspace()
        
        geometries = {
            "lines": [],
            "polylines": [],
            "circles": [],
            "arcs": [],
            "splines": []
        }
        
        total_length = 0
        min_x = min_y = float('inf')
        max_x = max_y = float('-inf')
        
        # Extract lines
        for entity in msp.query('LINE'):
            start = [entity.dxf.start.x, entity.dxf.start.y]
            end = [entity.dxf.end.x, entity.dxf.end.y]
            length = ((end[0] - start[0])**2 + (end[1] - start[1])**2)**0.5
            
            geometries["lines"].append({
                "points": [start, end],
                "length": length
            })
            total_length += length
            
            # Update bounding box
            min_x = min(min_x, start[0], end[0])
            max_x = max(max_x, start[0], end[0])
            min_y = min(min_y, start[1], end[1])
            max_y = max(max_y, start[1], end[1])
        
        # Extract polylines and lwpolylines
        for entity in msp.query('LWPOLYLINE POLYLINE'):
            points = []
            if entity.dxftype() == 'LWPOLYLINE':
                points = [[p[0], p[1]] for p in entity.get_points('xy')]
            else:
                points = [[v.dxf.location.x, v.dxf.location.y] for v in entity.vertices]
            
            # Calculate polyline length
            length = 0
            for i in range(len(points) - 1):
                dx = points[i+1][0] - points[i][0]
                dy = points[i+1][1] - points[i][1]
                length += (dx**2 + dy**2)**0.5
            
            geometries["polylines"].append({
                "points": points,
                "length": length,
                "closed": entity.is_closed if hasattr(entity, 'is_closed') else entity.dxf.flags & 1
            })
            total_length += length
            
            # Update bounding box
            for p in points:
                min_x = min(min_x, p[0])
                max_x = max(max_x, p[0])
                min_y = min(min_y, p[1])
                max_y = max(max_y, p[1])
        
        # Extract circles
        for entity in msp.query('CIRCLE'):
            center = [entity.dxf.center.x, entity.dxf.center.y]
            radius = entity.dxf.radius
            circumference = 2 * 3.14159 * radius
            
            geometries["circles"].append({
                "center": center,
                "radius": radius,
                "length": circumference
            })
            total_length += circumference
            
            # Update bounding box
            min_x = min(min_x, center[0] - radius)
            max_x = max(max_x, center[0] + radius)
            min_y = min(min_y, center[1] - radius)
            max_y = max(max_y, center[1] + radius)
        
        # Extract arcs
        for entity in msp.query('ARC'):
            center = [entity.dxf.center.x, entity.dxf.center.y]
            radius = entity.dxf.radius
            start_angle = entity.dxf.start_angle
            end_angle = entity.dxf.end_angle
            
            # Calculate arc length
            angle_diff = end_angle - start_angle
            if angle_diff < 0:
                angle_diff += 360
            arc_length = (angle_diff / 360) * 2 * 3.14159 * radius
            
            geometries["arcs"].append({
                "center": center,
                "radius": radius,
                "start_angle": start_angle,
                "end_angle": end_angle,
                "length": arc_length
            })
            total_length += arc_length
            
            # Update bounding box (approximate)
            min_x = min(min_x, center[0] - radius)
            max_x = max(max_x, center[0] + radius)
            min_y = min(min_y, center[1] - radius)
            max_y = max(max_y, center[1] + radius)
        
        # Extract splines
        for entity in msp.query('SPLINE'):
            control_points = [[p[0], p[1]] for p in entity.control_points]
            # Approximate spline length
            approx_length = 0
            for i in range(len(control_points) - 1):
                dx = control_points[i+1][0] - control_points[i][0]
                dy = control_points[i+1][1] - control_points[i][1]
                approx_length += (dx**2 + dy**2)**0.5
            
            geometries["splines"].append({
                "points": control_points,
                "length": approx_length
            })
            total_length += approx_length
            
            # Update bounding box
            for p in control_points:
                min_x = min(min_x, p[0])
                max_x = max(max_x, p[0])
                min_y = min(min_y, p[1])
                max_y = max(max_y, p[1])
        
        # Calculate dimensions
        width = max_x - min_x if max_x != float('-inf') else 0
        height = max_y - min_y if max_y != float('-inf') else 0
        
        return {
            "geometries": geometries,
            "total_perimeter": total_length,
            "dimensions": {
                "width": width,
                "height": height,
                "min_x": min_x if min_x != float('inf') else 0,
                "max_x": max_x if max_x != float('-inf') else 0,
                "min_y": min_y if min_y != float('inf') else 0,
                "max_y": max_y if max_y != float('-inf') else 0
            },
            "entity_counts": {
                "lines": len(geometries["lines"]),
                "polylines": len(geometries["polylines"]),
                "circles": len(geometries["circles"]),
                "arcs": len(geometries["arcs"]),
                "splines": len(geometries["splines"])
            }
        }
        
    except Exception as e:
        logger.error(f"Error extracting geometry: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error reading DXF: {str(e)}")

def calculate_production_plan(material_name: str, thickness_mm: float, dimensions: Dict) -> Dict:
    """Calculate production plan based on material hardness and thickness"""
    
    material_data = MATERIAL_HARDNESS.get(material_name, {"shore_a": 60, "max_depth_per_pass": 5})
    max_depth = material_data["max_depth_per_pass"]
    shore_a = material_data["shore_a"]
    
    # Calculate number of passes needed
    import math
    num_passes = math.ceil(thickness_mm / max_depth)
    
    # Calculate depth for each pass
    passes = []
    remaining_depth = thickness_mm
    for i in range(num_passes):
        if remaining_depth >= max_depth:
            depth = max_depth
        else:
            depth = remaining_depth
        
        passes.append({
            "pass_number": i + 1,
            "depth_mm": round(depth, 2),
            "cumulative_depth_mm": round(min(thickness_mm, (i + 1) * max_depth), 2)
        })
        remaining_depth -= depth
    
    # Estimate cutting time (approximate: 100mm/min cutting speed)
    total_perimeter = dimensions.get("total_perimeter", 0)
    cutting_speed = 100  # mm/min
    time_per_pass = total_perimeter / cutting_speed if total_perimeter > 0 else 0
    total_time = time_per_pass * num_passes
    
    return {
        "material": material_name,
        "shore_a_hardness": shore_a,
        "total_thickness_mm": thickness_mm,
        "max_depth_per_pass_mm": max_depth,
        "number_of_passes": num_passes,
        "passes": passes,
        "estimated_time_minutes": round(total_time, 2),
        "total_cutting_length_mm": round(total_perimeter, 2)
    }

def validate_machine_limits(dimensions: Dict, thickness: float) -> List[str]:
    """Validate part fits within machine limits"""
    warnings = []
    
    width = dimensions.get("width", 0)
    height = dimensions.get("height", 0)
    
    if width > MACHINE_LIMITS["work_area_x"]:
        warnings.append(f"⚠️ Larghezza ({width:.1f}mm) supera il piano di lavoro ({MACHINE_LIMITS['work_area_x']}mm)")
    
    if height > MACHINE_LIMITS["work_area_y"]:
        warnings.append(f"⚠️ Altezza ({height:.1f}mm) supera il piano di lavoro ({MACHINE_LIMITS['work_area_y']}mm)")
    
    if thickness > MACHINE_LIMITS["max_thickness"]:
        warnings.append(f"⚠️ Spessore ({thickness}mm) supera il massimo lavorabile ({MACHINE_LIMITS['max_thickness']}mm)")
    
    return warnings

@router.post("/analyze-cad", response_model=CADAnalysisResponse)
async def analyze_cad_file(
    file: UploadFile = File(...),
    material: str = "Gomma PARA",
    thickness: float = 5.0
):
    """
    Analyze CAD file (DWG or DXF) and generate production plan
    - Extracts all geometry (lines, polylines, circles, arcs, splines)
    - Calculates dimensions and perimeter
    - Generates multi-pass cutting plan based on material hardness
    - Validates against machine limits
    """
    
    errors = []
    warnings = []
    
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix=Path(file.filename).suffix) as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name
        
        try:
            # Check file type
            file_ext = Path(file.filename).suffix.lower()
            
            if file_ext == '.dwg':
                # Try to read DWG directly (ezdxf supports R2018+)
                try:
                    logger.info("Attempting to read DWG directly...")
                    doc = ezdxf.readfile(tmp_path)
                    # Save as DXF
                    dxf_path = tmp_path.replace('.dwg', '.dxf')
                    doc.saveas(dxf_path)
                    tmp_path = dxf_path
                    logger.info("DWG converted to DXF successfully")
                except Exception as e:
                    errors.append(f"Impossibile leggere DWG: {str(e)}. Usa DXF o AutoCAD R2018+")
                    raise HTTPException(status_code=400, detail="File DWG non supportato. Esporta come DXF.")
            
            elif file_ext != '.dxf':
                raise HTTPException(status_code=400, detail="Formato file non supportato. Usa DXF o DWG.")
            
            # Extract geometry
            logger.info(f"Analyzing CAD file: {file.filename}")
            geometry_data = extract_geometry_from_dxf(tmp_path)
            
            # Calculate production plan
            production_plan = calculate_production_plan(
                material, 
                thickness,
                {"total_perimeter": geometry_data["total_perimeter"]}
            )
            
            # Validate machine limits
            warnings = validate_machine_limits(geometry_data["dimensions"], thickness)
            
            return CADAnalysisResponse(
                success=True,
                filename=file.filename,
                dimensions=geometry_data["dimensions"],
                geometry={
                    "entity_counts": geometry_data["entity_counts"],
                    "total_perimeter_mm": round(geometry_data["total_perimeter"], 2),
                    "geometries": geometry_data["geometries"]
                },
                production_plan=production_plan,
                warnings=warnings,
                errors=errors
            )
            
        finally:
            # Cleanup temp files
            if os.path.exists(tmp_path):
                os.unlink(tmp_path)
            dxf_path = tmp_path.replace('.dwg', '.dxf')
            if os.path.exists(dxf_path):
                os.unlink(dxf_path)
                
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Errore nell'analisi del file: {str(e)}")
