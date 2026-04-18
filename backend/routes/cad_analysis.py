"""
CAD Analysis API - Analizza file DWG/DXF per Atom Flash Cut
Estrae geometrie e calcola piano di lavorazione
"""

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse
from pathlib import Path
import tempfile
import os
import math
from typing import Dict, Any, List
import aspose.cad as cad
from aspose.pycore import cast

router = APIRouter()

# =============================================================================
# CONFIGURAZIONE MATERIALI E MACCHINA
# =============================================================================

MATERIALI = {
    "Gomma PARA": {"shore_a": 65, "max_profondita_passata": 2},
    "Gomma EPDM": {"shore_a": 70, "max_profondita_passata": 5},
    "Gomma NBR": {"shore_a": 75, "max_profondita_passata": 5},
    "Gomma SBR": {"shore_a": 65, "max_profondita_passata": 5},
    "Gomma Silicone Rossa": {"shore_a": 55, "max_profondita_passata": 7},
    "Gomma Espansa EPDM": {"shore_a": 30, "max_profondita_passata": 10},
    "Feltro": {"shore_a": 40, "max_profondita_passata": 8},
    "Fasit-omnia": {"shore_a": 50, "max_profondita_passata": 7},
    "Guamotor-G": {"shore_a": 60, "max_profondita_passata": 6}
}

LIMITI_MACCHINA = {
    "area_lavoro_x": 1500,  # mm
    "area_lavoro_y": 1500,  # mm
    "spessore_max": 30      # mm
}

VELOCITA_TAGLIO = 10  # mm/s (1 cm/s)

# =============================================================================
# FUNZIONI DI ANALISI
# =============================================================================

def estrai_geometrie_da_cad(filepath: str) -> Dict[str, Any]:
    """Estrae geometrie da file DWG/DXF usando Aspose.CAD"""
    
    try:
        image = cad.Image.load(filepath)
        cad_image = cast(cad.fileformats.cad.CadImage, image)
        
        geometrie = {
            "linee": [],
            "polilinee": [],
            "cerchi": [],
            "archi": [],
            "spline": [],
            "altro": []
        }
        
        perimetro_totale = 0.0
        min_x = min_y = float('inf')
        max_x = max_y = float('-inf')
        
        # Itera tutte le entità nel modelspace
        for entity in cad_image.entities:
            tipo = entity.type_name
            
            # LINE
            if tipo == "LINE" or str(tipo) == "1":
                try:
                    line_obj = cast(cad.fileformats.cad.cadobjects.CadLine, entity)
                    x1, y1 = line_obj.first_point.x, line_obj.first_point.y
                    x2, y2 = line_obj.second_point.x, line_obj.second_point.y
                    
                    lunghezza = math.sqrt((x2 - x1)**2 + (y2 - y1)**2)
                    
                    geometrie["linee"].append({
                        "inizio": [x1, y1],
                        "fine": [x2, y2],
                        "lunghezza": round(lunghezza, 2)
                    })
                    
                    perimetro_totale += lunghezza
                    min_x = min(min_x, x1, x2)
                    max_x = max(max_x, x1, x2)
                    min_y = min(min_y, y1, y2)
                    max_y = max(max_y, y1, y2)
                except:
                    pass
            
            # CIRCLE
            elif tipo == "CIRCLE" or str(tipo) == "20":
                try:
                    circle_obj = cast(cad.fileformats.cad.cadobjects.CadCircle, entity)
                    cx, cy = circle_obj.center_point.x, circle_obj.center_point.y
                    raggio = circle_obj.radius
                    
                    circonferenza = 2 * math.pi * raggio
                    
                    geometrie["cerchi"].append({
                        "centro": [cx, cy],
                        "raggio": round(raggio, 2),
                        "lunghezza": round(circonferenza, 2)
                    })
                    
                    perimetro_totale += circonferenza
                    min_x = min(min_x, cx - raggio)
                    max_x = max(max_x, cx + raggio)
                    min_y = min(min_y, cy - raggio)
                    max_y = max(max_y, cy + raggio)
                except:
                    pass
            
            # ARC
            elif tipo == "ARC" or str(tipo) == "9":
                try:
                    arc_obj = cast(cad.fileformats.cad.cadobjects.CadArc, entity)
                    cx, cy = arc_obj.center_point.x, arc_obj.center_point.y
                    raggio = arc_obj.radius
                    angolo_inizio = arc_obj.start_angle
                    angolo_fine = arc_obj.end_angle
                    
                    diff_angolo = angolo_fine - angolo_inizio
                    if diff_angolo < 0:
                        diff_angolo += 360
                    
                    lunghezza_arco = (diff_angolo / 360) * 2 * math.pi * raggio
                    
                    geometrie["archi"].append({
                        "centro": [cx, cy],
                        "raggio": round(raggio, 2),
                        "angolo_inizio": round(angolo_inizio, 2),
                        "angolo_fine": round(angolo_fine, 2),
                        "lunghezza": round(lunghezza_arco, 2)
                    })
                    
                    perimetro_totale += lunghezza_arco
                    min_x = min(min_x, cx - raggio)
                    max_x = max(max_x, cx + raggio)
                    min_y = min(min_y, cy - raggio)
                    max_y = max(max_y, cy + raggio)
                except:
                    pass
            
            # LWPOLYLINE / POLYLINE
            elif tipo in ["LWPOLYLINE", "POLYLINE"] or str(tipo) in ["19", "15"]:
                try:
                    poly_obj = cast(cad.fileformats.cad.cadobjects.CadPolyline, entity)
                    punti = []
                    
                    # Estrai vertici
                    if hasattr(poly_obj, 'vertices') and poly_obj.vertices:
                        for vertex in poly_obj.vertices:
                            if hasattr(vertex, 'location_point'):
                                x, y = vertex.location_point.x, vertex.location_point.y
                                punti.append([x, y])
                    
                    if len(punti) > 1:
                        lunghezza = 0
                        for i in range(len(punti) - 1):
                            dx = punti[i+1][0] - punti[i][0]
                            dy = punti[i+1][1] - punti[i][1]
                            lunghezza += math.sqrt(dx**2 + dy**2)
                        
                        geometrie["polilinee"].append({
                            "punti": punti,
                            "lunghezza": round(lunghezza, 2),
                            "chiusa": getattr(poly_obj, 'closed_curve', False)
                        })
                        
                        perimetro_totale += lunghezza
                        
                        for p in punti:
                            min_x = min(min_x, p[0])
                            max_x = max(max_x, p[0])
                            min_y = min(min_y, p[1])
                            max_y = max(max_y, p[1])
                except:
                    pass
            
            # SPLINE
            elif tipo == "SPLINE" or str(tipo) == "100":
                try:
                    spline_obj = cast(cad.fileformats.cad.cadobjects.CadSpline, entity)
                    punti_controllo = []
                    
                    if hasattr(spline_obj, 'control_points') and spline_obj.control_points:
                        for pt in spline_obj.control_points:
                            punti_controllo.append([pt.x, pt.y])
                    
                    if len(punti_controllo) > 1:
                        # Approssimazione lunghezza
                        lunghezza = 0
                        for i in range(len(punti_controllo) - 1):
                            dx = punti_controllo[i+1][0] - punti_controllo[i][0]
                            dy = punti_controllo[i+1][1] - punti_controllo[i][1]
                            lunghezza += math.sqrt(dx**2 + dy**2)
                        
                        geometrie["spline"].append({
                            "punti_controllo": punti_controllo,
                            "lunghezza": round(lunghezza, 2)
                        })
                        
                        perimetro_totale += lunghezza
                        
                        for p in punti_controllo:
                            min_x = min(min_x, p[0])
                            max_x = max(max_x, p[0])
                            min_y = min(min_y, p[1])
                            max_y = max(max_y, p[1])
                except:
                    pass
            else:
                # Altri tipi di entità
                geometrie["altro"].append(str(tipo))
        
        # Calcola dimensioni
        larghezza = max_x - min_x if max_x != float('-inf') else 0
        altezza = max_y - min_y if max_y != float('-inf') else 0
        
        return {
            "geometrie": geometrie,
            "perimetro_totale": round(perimetro_totale, 2),
            "dimensioni": {
                "larghezza": round(larghezza, 2),
                "altezza": round(altezza, 2),
                "min_x": round(min_x, 2) if min_x != float('inf') else 0,
                "max_x": round(max_x, 2) if max_x != float('-inf') else 0,
                "min_y": round(min_y, 2) if min_y != float('inf') else 0,
                "max_y": round(max_y, 2) if max_y != float('-inf') else 0
            },
            "conteggio_entita": {
                "linee": len(geometrie["linee"]),
                "polilinee": len(geometrie["polilinee"]),
                "cerchi": len(geometrie["cerchi"]),
                "archi": len(geometrie["archi"]),
                "spline": len(geometrie["spline"]),
                "altro": len(geometrie["altro"]),
                "totale": sum([
                    len(geometrie["linee"]),
                    len(geometrie["polilinee"]),
                    len(geometrie["cerchi"]),
                    len(geometrie["archi"]),
                    len(geometrie["spline"])
                ])
            }
        }
        
    except Exception as e:
        return {"errore": f"Impossibile leggere file CAD: {str(e)}"}


def calcola_piano_produzione(materiale: str, spessore_mm: float, perimetro_totale: float) -> Dict[str, Any]:
    """Calcola il piano di lavorazione in base a materiale e spessore"""
    
    if materiale not in MATERIALI:
        return {"errore": f"Materiale '{materiale}' non riconosciuto"}
    
    dati_materiale = MATERIALI[materiale]
    max_profondita = dati_materiale["max_profondita_passata"]
    shore_a = dati_materiale["shore_a"]
    
    # Calcola numero passaggi
    num_passaggi = math.ceil(spessore_mm / max_profondita)
    
    # Dettaglio passaggi
    passaggi = []
    profondita_rimanente = spessore_mm
    
    for i in range(num_passaggi):
        if profondita_rimanente >= max_profondita:
            profondita = max_profondita
        else:
            profondita = profondita_rimanente
        
        passaggi.append({
            "numero": i + 1,
            "profondita_mm": round(profondita, 2),
            "profondita_cumulativa_mm": round(min(spessore_mm, (i + 1) * max_profondita), 2)
        })
        profondita_rimanente -= profondita
    
    # Calcolo lunghezza e tempo
    lunghezza_taglio_totale = perimetro_totale * num_passaggi
    tempo_secondi = lunghezza_taglio_totale / VELOCITA_TAGLIO if lunghezza_taglio_totale > 0 else 0
    tempo_minuti = tempo_secondi / 60
    tempo_ore = tempo_minuti / 60
    
    return {
        "materiale": materiale,
        "durezza_shore_a": shore_a,
        "spessore_totale_mm": spessore_mm,
        "max_profondita_per_passaggio_mm": max_profondita,
        "numero_passaggi": num_passaggi,
        "passaggi": passaggi,
        "perimetro_singola_passata_mm": round(perimetro_totale, 2),
        "lunghezza_taglio_totale_mm": round(lunghezza_taglio_totale, 2),
        "velocita_taglio_mm_s": VELOCITA_TAGLIO,
        "tempo_stimato_secondi": round(tempo_secondi, 2),
        "tempo_stimato_minuti": round(tempo_minuti, 2),
        "tempo_stimato_ore": round(tempo_ore, 3)
    }


def valida_limiti_macchina(dimensioni: Dict, spessore: float) -> List[str]:
    """Valida se il pezzo rientra nei limiti della macchina"""
    
    warnings = []
    larghezza = dimensioni.get("larghezza", 0)
    altezza = dimensioni.get("altezza", 0)
    
    if larghezza > LIMITI_MACCHINA["area_lavoro_x"]:
        warnings.append(f"Larghezza ({larghezza:.1f}mm) supera piano lavoro ({LIMITI_MACCHINA['area_lavoro_x']}mm)")
    
    if altezza > LIMITI_MACCHINA["area_lavoro_y"]:
        warnings.append(f"Altezza ({altezza:.1f}mm) supera piano lavoro ({LIMITI_MACCHINA['area_lavoro_y']}mm)")
    
    if spessore > LIMITI_MACCHINA["spessore_max"]:
        warnings.append(f"Spessore ({spessore}mm) supera massimo lavorabile ({LIMITI_MACCHINA['spessore_max']}mm)")
    
    return warnings


# =============================================================================
# API ENDPOINT
# =============================================================================

@router.post("/cad-analysis")
async def analyze_cad_file(
    file: UploadFile = File(...),
    material: str = Form("Gomma PARA"),
    thickness: float = Form(5.0)
):
    """
    Analizza un file CAD (DWG/DXF) e restituisce geometrie e piano di lavorazione
    """
    
    # Valida tipo file
    if not file.filename:
        raise HTTPException(status_code=400, detail="Nome file mancante")
    
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ['.dxf', '.dwg']:
        raise HTTPException(
            status_code=400, 
            detail="Formato file non supportato. Usa DXF o DWG"
        )
    
    # Valida dimensione (max 10MB)
    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File troppo grande (max 10MB)")
    
    # Salva temporaneamente
    temp_file = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as temp_file:
            temp_file.write(content)
            temp_path = temp_file.name
        
        # Analizza file
        risultati = estrai_geometrie_da_cad(temp_path)
        
        if "errore" in risultati:
            return JSONResponse(
                status_code=400,
                content={"success": False, "error": risultati["errore"]}
            )
        
        # Calcola piano produzione
        piano = calcola_piano_produzione(
            material, 
            thickness, 
            risultati["perimetro_totale"]
        )
        
        if "errore" in piano:
            return JSONResponse(
                status_code=400,
                content={"success": False, "error": piano["errore"]}
            )
        
        # Valida limiti
        warnings = valida_limiti_macchina(risultati["dimensioni"], thickness)
        
        return JSONResponse(content={
            "success": True,
            "filename": file.filename,
            "dimensioni": risultati["dimensioni"],
            "conteggio_entita": risultati["conteggio_entita"],
            "perimetro_totale": risultati["perimetro_totale"],
            "piano_lavorazione": piano,
            "warnings": warnings
        })
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Errore durante l'analisi: {str(e)}")
    
    finally:
        # Cleanup
        if temp_file and os.path.exists(temp_path):
            try:
                os.unlink(temp_path)
            except:
                pass


@router.get("/cad-analysis/materials")
async def get_materials():
    """Restituisce la lista dei materiali disponibili"""
    return {
        "materials": [
            {"name": name, "shore_a": data["shore_a"], "max_depth": data["max_profondita_passata"]}
            for name, data in MATERIALI.items()
        ]
    }


@router.get("/cad-analysis/machine-limits")
async def get_machine_limits():
    """Restituisce i limiti della macchina"""
    return {
        "work_area_x": LIMITI_MACCHINA["area_lavoro_x"],
        "work_area_y": LIMITI_MACCHINA["area_lavoro_y"],
        "max_thickness": LIMITI_MACCHINA["spessore_max"],
        "cutting_speed_mm_s": VELOCITA_TAGLIO
    }
