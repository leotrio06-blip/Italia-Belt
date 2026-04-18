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
import ezdxf
import sys
sys.path.append('/app/backend')
from utils.dwg_converter import converti_dwg_con_ezdxf_recover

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
    """Estrae geometrie da file DWG/DXF usando ezdxf con fallback per DWG"""
    
    file_path = Path(filepath)
    
    # Se è DWG, prova a convertirlo
    if file_path.suffix.lower() == '.dwg':
        print(f"Tentativo conversione DWG: {filepath}")
        
        # Tentativo 1: ezdxf recover
        dxf_converted = converti_dwg_con_ezdxf_recover(filepath)
        
        if dxf_converted and Path(dxf_converted).exists():
            print(f"✓ DWG convertito con ezdxf recover: {dxf_converted}")
            filepath = dxf_converted
        else:
            return {
                "errore": "File DWG non supportato. Tentata conversione automatica fallita. "
                         "Per favore, esporta il file come DXF da AutoCAD/LibreCAD."
            }
    
    try:
        doc = ezdxf.readfile(filepath)
        msp = doc.modelspace()
        
        geometrie = {
            "linee": [],
            "polilinee": [],
            "cerchi": [],
            "archi": [],
            "spline": []
        }
        
        perimetro_totale = 0.0
        min_x = min_y = float('inf')
        max_x = max_y = float('-inf')
        
        # ESTRAI LINEE
        for entity in msp.query('LINE'):
            start = [entity.dxf.start.x, entity.dxf.start.y]
            end = [entity.dxf.end.x, entity.dxf.end.y]
            lunghezza = math.sqrt((end[0] - start[0])**2 + (end[1] - start[1])**2)
            
            geometrie["linee"].append({
                "inizio": start,
                "fine": end,
                "lunghezza": round(lunghezza, 2)
            })
            perimetro_totale += lunghezza
            
            min_x = min(min_x, start[0], end[0])
            max_x = max(max_x, start[0], end[0])
            min_y = min(min_y, start[1], end[1])
            max_y = max(max_y, start[1], end[1])
        
        # ESTRAI POLILINEE
        for entity in msp.query('LWPOLYLINE POLYLINE'):
            punti = []
            if entity.dxftype() == 'LWPOLYLINE':
                punti = [[p[0], p[1]] for p in entity.get_points('xy')]
            else:
                punti = [[v.dxf.location.x, v.dxf.location.y] for v in entity.vertices]
            
            lunghezza = 0
            for i in range(len(punti) - 1):
                dx = punti[i+1][0] - punti[i][0]
                dy = punti[i+1][1] - punti[i][1]
                lunghezza += math.sqrt(dx**2 + dy**2)
            
            chiusa = entity.is_closed if hasattr(entity, 'is_closed') else bool(entity.dxf.flags & 1)
            
            geometrie["polilinee"].append({
                "punti": punti,
                "lunghezza": round(lunghezza, 2),
                "chiusa": chiusa
            })
            perimetro_totale += lunghezza
            
            for p in punti:
                min_x = min(min_x, p[0])
                max_x = max(max_x, p[0])
                min_y = min(min_y, p[1])
                max_y = max(max_y, p[1])
        
        # ESTRAI CERCHI
        for entity in msp.query('CIRCLE'):
            centro = [entity.dxf.center.x, entity.dxf.center.y]
            raggio = entity.dxf.radius
            circonferenza = 2 * math.pi * raggio
            
            geometrie["cerchi"].append({
                "centro": centro,
                "raggio": round(raggio, 2),
                "lunghezza": round(circonferenza, 2)
            })
            perimetro_totale += circonferenza
            
            min_x = min(min_x, centro[0] - raggio)
            max_x = max(max_x, centro[0] + raggio)
            min_y = min(min_y, centro[1] - raggio)
            max_y = max(max_y, centro[1] + raggio)
        
        # ESTRAI ARCHI
        for entity in msp.query('ARC'):
            centro = [entity.dxf.center.x, entity.dxf.center.y]
            raggio = entity.dxf.radius
            angolo_inizio = entity.dxf.start_angle
            angolo_fine = entity.dxf.end_angle
            
            diff_angolo = angolo_fine - angolo_inizio
            if diff_angolo < 0:
                diff_angolo += 360
            lunghezza_arco = (diff_angolo / 360) * 2 * math.pi * raggio
            
            geometrie["archi"].append({
                "centro": centro,
                "raggio": round(raggio, 2),
                "angolo_inizio": round(angolo_inizio, 2),
                "angolo_fine": round(angolo_fine, 2),
                "lunghezza": round(lunghezza_arco, 2)
            })
            perimetro_totale += lunghezza_arco
            
            min_x = min(min_x, centro[0] - raggio)
            max_x = max(max_x, centro[0] + raggio)
            min_y = min(min_y, centro[1] - raggio)
            max_y = max(max_y, centro[1] + raggio)
        
        # ESTRAI SPLINE
        for entity in msp.query('SPLINE'):
            punti_controllo = [[p[0], p[1]] for p in entity.control_points]
            
            # Approssimazione lunghezza spline
            lunghezza_approssimata = 0
            for i in range(len(punti_controllo) - 1):
                dx = punti_controllo[i+1][0] - punti_controllo[i][0]
                dy = punti_controllo[i+1][1] - punti_controllo[i][1]
                lunghezza_approssimata += math.sqrt(dx**2 + dy**2)
            
            geometrie["spline"].append({
                "punti_controllo": punti_controllo,
                "lunghezza": round(lunghezza_approssimata, 2)
            })
            perimetro_totale += lunghezza_approssimata
            
            for p in punti_controllo:
                min_x = min(min_x, p[0])
                max_x = max(max_x, p[0])
                min_y = min(min_y, p[1])
                max_y = max(max_y, p[1])
        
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
            # Se è DWG e fallisce, dai messaggio specifico
            if file_ext == '.dwg':
                return JSONResponse(
                    status_code=400,
                    content={
                        "success": False, 
                        "error": "File DWG non supportato direttamente. Per favore, esporta il file come DXF da AutoCAD/LibreCAD e riprova.",
                        "suggestion": "Il nostro sistema supporta al 100% i file DXF. Per convertire: File → Save As → DXF nel tuo software CAD."
                    }
                )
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
