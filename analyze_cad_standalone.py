#!/usr/bin/env python3
"""
Analizzatore CAD per Atom Flash Cut Taglierina
Analizza file DWG/DXF ed estrae geometrie e piano di lavorazione

Usage:
    python3 analyze_cad_standalone.py /path/to/file.dxf --material "Gomma PARA" --thickness 20
    python3 analyze_cad_standalone.py /path/to/directory/ --batch
"""

import sys
import os
import argparse
from pathlib import Path
import math
import subprocess
import tempfile
import shutil

try:
    import ezdxf
except ImportError:
    print("ERROR: ezdxf non installato. Esegui: pip3 install ezdxf")
    sys.exit(1)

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

# Velocità di taglio: 1 cm/s = 10 mm/s
VELOCITA_TAGLIO = 10  # mm/s

# =============================================================================
# FUNZIONI DI CONVERSIONE DWG
# =============================================================================

def trova_oda_converter():
    """Cerca ODA File Converter sul sistema Mac"""
    percorsi_comuni = [
        "/Applications/ODAFileConverter.app/Contents/MacOS/ODAFileConverter",
        "/usr/local/bin/ODAFileConverter",
        "~/Applications/ODAFileConverter.app/Contents/MacOS/ODAFileConverter",
    ]
    
    for percorso in percorsi_comuni:
        percorso_espanso = Path(percorso).expanduser()
        if percorso_espanso.exists():
            return str(percorso_espanso)
    
    # Prova anche a cercare nel PATH
    try:
        result = subprocess.run(['which', 'ODAFileConverter'], 
                              capture_output=True, text=True, timeout=5)
        if result.returncode == 0 and result.stdout.strip():
            return result.stdout.strip()
    except:
        pass
    
    return None

def converti_dwg_con_oda(dwg_path, output_dir=None):
    """Converte DWG a DXF usando ODA File Converter"""
    
    oda_path = trova_oda_converter()
    
    if not oda_path:
        print("\n" + "="*80)
        print("⚠️  ODA FILE CONVERTER NON TROVATO")
        print("="*80)
        print("\nPer convertire file DWG, installa ODA File Converter (GRATUITO):")
        print("\n1. Vai su: https://www.opendesign.com/guestfiles/oda_file_converter")
        print("2. Scarica la versione per macOS")
        print("3. Installa in /Applications/")
        print("\nOppure esporta manualmente il file come DXF da AutoCAD/LibreCAD")
        print("="*80 + "\n")
        return None
    
    dwg_path = Path(dwg_path)
    
    # Crea directory temporanea per output
    if output_dir is None:
        temp_dir = Path(tempfile.mkdtemp())
    else:
        temp_dir = Path(output_dir)
        temp_dir.mkdir(parents=True, exist_ok=True)
    
    try:
        print(f"🔄 Conversione DWG → DXF con ODA File Converter...")
        
        # Comando ODA: input_folder output_folder output_version recurse audit
        cmd = [
            oda_path,
            str(dwg_path.parent),
            str(temp_dir),
            "ACAD2018",  # Versione DXF output (compatibilità)
            "0",  # Non ricorsivo
            "1"   # Audit
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        
        # Cerca il file DXF generato
        dxf_name = dwg_path.stem + ".dxf"
        dxf_output = temp_dir / dxf_name
        
        if dxf_output.exists():
            print(f"✓ Conversione completata: {dxf_output}")
            return str(dxf_output)
        else:
            print(f"❌ Conversione fallita. File DXF non trovato in {temp_dir}")
            return None
            
    except subprocess.TimeoutExpired:
        print("❌ Timeout durante la conversione DWG")
        return None
    except Exception as e:
        print(f"❌ Errore durante conversione: {e}")
        return None

def converti_dwg_a_dxf(dwg_path):
    """
    Converte DWG a DXF provando diversi metodi:
    1. Lettura diretta con ezdxf (supporto limitato)
    2. ODA File Converter (se installato)
    """
    
    dwg_path = Path(dwg_path)
    
    # METODO 1: Prova lettura diretta con ezdxf
    print(f"🔄 Tentativo lettura diretta DWG con ezdxf...")
    try:
        doc = ezdxf.readfile(str(dwg_path))
        
        # Crea file DXF temporaneo
        dxf_path = dwg_path.with_suffix('.dxf')
        doc.saveas(str(dxf_path))
        
        print(f"✓ DWG letto direttamente e convertito: {dxf_path}")
        return str(dxf_path)
        
    except Exception as e:
        print(f"   Lettura diretta fallita: {e}")
    
    # METODO 2: Usa ODA File Converter
    print(f"🔄 Tentativo conversione con ODA File Converter...")
    dxf_converted = converti_dwg_con_oda(dwg_path)
    
    if dxf_converted:
        return dxf_converted
    
    # FALLIMENTO
    print("\n❌ IMPOSSIBILE CONVERTIRE DWG")
    print("Suggerimenti:")
    print("  1. Installa ODA File Converter (gratuito)")
    print("  2. Esporta manualmente come DXF da AutoCAD/LibreCAD")
    print("  3. Usa un file DXF invece di DWG\n")
    
    return None

# =============================================================================
# FUNZIONI DI ANALISI
# =============================================================================

def estrai_geometrie_da_dxf(filepath):
    """Estrae tutte le geometrie da un file DXF"""
    
    try:
        doc = ezdxf.readfile(filepath)
        msp = doc.modelspace()
    except Exception as e:
        return {"errore": f"Impossibile leggere file: {e}"}
    
    geometrie = {
        "linee": [],
        "polilinee": [],
        "cerchi": [],
        "archi": [],
        "spline": []
    }
    
    perimetro_totale = 0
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
            "lunghezza": lunghezza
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
            "lunghezza": lunghezza,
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
            "raggio": raggio,
            "lunghezza": circonferenza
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
            "raggio": raggio,
            "angolo_inizio": angolo_inizio,
            "angolo_fine": angolo_fine,
            "lunghezza": lunghezza_arco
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
            "lunghezza": lunghezza_approssimata
        })
        perimetro_totale += lunghezza_approssimata
        
        for p in punti_controllo:
            min_x = min(min_x, p[0])
            max_x = max(max_x, p[0])
            min_y = min(min_y, p[1])
            max_y = max(max_y, p[1])
    
    # CALCOLA DIMENSIONI
    larghezza = max_x - min_x if max_x != float('-inf') else 0
    altezza = max_y - min_y if max_y != float('-inf') else 0
    
    return {
        "geometrie": geometrie,
        "perimetro_totale": perimetro_totale,
        "dimensioni": {
            "larghezza": larghezza,
            "altezza": altezza,
            "min_x": min_x if min_x != float('inf') else 0,
            "max_x": max_x if max_x != float('-inf') else 0,
            "min_y": min_y if min_y != float('inf') else 0,
            "max_y": max_y if max_y != float('-inf') else 0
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

def calcola_piano_produzione(materiale, spessore_mm, perimetro_totale):
    """Calcola il piano di lavorazione in base a durezza materiale"""
    
    if materiale not in MATERIALI:
        return {"errore": f"Materiale '{materiale}' non riconosciuto"}
    
    dati_materiale = MATERIALI[materiale]
    max_profondita = dati_materiale["max_profondita_passata"]
    shore_a = dati_materiale["shore_a"]
    
    # Calcola numero passaggi necessari
    num_passaggi = math.ceil(spessore_mm / max_profondita)
    
    # Genera dettagli per ogni passaggio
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
    
    # CALCOLO LUNGHEZZA TAGLIO TOTALE
    # La lama deve percorrere il perimetro per ogni passaggio
    lunghezza_taglio_totale = perimetro_totale * num_passaggi
    
    # CALCOLO TEMPO con velocità 1cm/s = 10mm/s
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

def valida_limiti_macchina(dimensioni, spessore):
    """Valida se il pezzo rientra nei limiti della macchina"""
    
    warnings = []
    
    larghezza = dimensioni.get("larghezza", 0)
    altezza = dimensioni.get("altezza", 0)
    
    if larghezza > LIMITI_MACCHINA["area_lavoro_x"]:
        warnings.append(f"⚠️  LARGHEZZA ({larghezza:.1f}mm) SUPERA PIANO LAVORO ({LIMITI_MACCHINA['area_lavoro_x']}mm)")
    
    if altezza > LIMITI_MACCHINA["area_lavoro_y"]:
        warnings.append(f"⚠️  ALTEZZA ({altezza:.1f}mm) SUPERA PIANO LAVORO ({LIMITI_MACCHINA['area_lavoro_y']}mm)")
    
    if spessore > LIMITI_MACCHINA["spessore_max"]:
        warnings.append(f"⚠️  SPESSORE ({spessore}mm) SUPERA MASSIMO LAVORABILE ({LIMITI_MACCHINA['spessore_max']}mm)")
    
    return warnings

# =============================================================================
# OUTPUT FORMATTATO
# =============================================================================

def stampa_banner():
    print("\n" + "="*80)
    print(" "*20 + "ATOM FLASH CUT - ANALIZZATORE CAD")
    print(" "*25 + "Italia Belt S.r.l.")
    print("="*80 + "\n")

def stampa_analisi(filepath, risultati, piano, warnings):
    """Stampa i risultati dell'analisi in formato leggibile"""
    
    stampa_banner()
    
    print(f"📄 FILE: {Path(filepath).name}")
    print(f"📁 PATH: {filepath}\n")
    
    if "errore" in risultati:
        print(f"❌ ERRORE: {risultati['errore']}\n")
        return
    
    # DIMENSIONI
    print("📐 DIMENSIONI PEZZO")
    print("-" * 80)
    dim = risultati["dimensioni"]
    print(f"   Larghezza:  {dim['larghezza']:.2f} mm")
    print(f"   Altezza:     {dim['altezza']:.2f} mm")
    print(f"   Bounding Box: X[{dim['min_x']:.2f} → {dim['max_x']:.2f}]  Y[{dim['min_y']:.2f} → {dim['max_y']:.2f}]")
    print()
    
    # GEOMETRIE
    print("🔷 GEOMETRIE ESTRATTE")
    print("-" * 80)
    conteggio = risultati["conteggio_entita"]
    print(f"   Linee:       {conteggio['linee']}")
    print(f"   Polilinee:   {conteggio['polilinee']}")
    print(f"   Cerchi:      {conteggio['cerchi']}")
    print(f"   Archi:       {conteggio['archi']}")
    print(f"   Spline:      {conteggio['spline']}")
    print(f"   ──────────────────")
    print(f"   TOTALE:      {conteggio['totale']} entità")
    print(f"   Perimetro:   {risultati['perimetro_totale']:.2f} mm")
    print()
    
    # WARNINGS
    if warnings:
        print("⚠️  AVVERTENZE")
        print("-" * 80)
        for w in warnings:
            print(f"   {w}")
        print()
    
    # PIANO PRODUZIONE
    if "errore" in piano:
        print(f"❌ ERRORE PIANO: {piano['errore']}\n")
        return
    
    print("🔧 PIANO DI LAVORAZIONE")
    print("=" * 80)
    print(f"   Materiale:              {piano['materiale']}")
    print(f"   Durezza Shore A:        {piano['durezza_shore_a']}")
    print(f"   Spessore Totale:        {piano['spessore_totale_mm']} mm")
    print(f"   Max Profondità/Passata: {piano['max_profondita_per_passaggio_mm']} mm")
    print(f"   Numero Passaggi:        {piano['numero_passaggi']}")
    print()
    
    print("📋 DETTAGLIO PASSAGGI")
    print("-" * 80)
    for p in piano["passaggi"]:
        print(f"   Passaggio {p['numero']:2d}:  Profondità {p['profondita_mm']:5.2f} mm  →  Cumulativa {p['profondita_cumulativa_mm']:5.2f} mm")
    print()
    
    print("⏱️  STIME")
    print("-" * 80)
    print(f"   Perimetro Singola Passata:    {piano['perimetro_singola_passata_mm']:.2f} mm")
    print(f"   Numero Passaggi:              {piano['numero_passaggi']}")
    print(f"   Lunghezza Taglio TOTALE:      {piano['lunghezza_taglio_totale_mm']:.2f} mm")
    print(f"   Velocità Lama:                {piano['velocita_taglio_mm_s']} mm/s  (1 cm/s)")
    print()
    print(f"   ⏱️  Tempo Totale:              {piano['tempo_stimato_secondi']:.0f} secondi")
    print(f"                                  {piano['tempo_stimato_minuti']:.2f} minuti")
    print(f"                                  {piano['tempo_stimato_ore']:.3f} ore")
    print()
    
    print("="*80)
    print(" "*30 + "✓ ANALISI COMPLETATA")
    print("="*80 + "\n")

def salva_output_testuale(filepath, risultati, piano, warnings, output_file):
    """Salva l'output in un file di testo"""
    
    with open(output_file, 'w', encoding='utf-8') as f:
        # Redirect stdout al file
        import sys
        old_stdout = sys.stdout
        sys.stdout = f
        
        stampa_analisi(filepath, risultati, piano, warnings)
        
        sys.stdout = old_stdout
    
    print(f"✓ Output salvato in: {output_file}")

# =============================================================================
# MAIN
# =============================================================================

def main():
    parser = argparse.ArgumentParser(
        description='Analizzatore CAD per Atom Flash Cut',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Esempi:
  %(prog)s disegno.dxf --material "Gomma PARA" --thickness 20
  %(prog)s disegno.dwg --material "Gomma EPDM" --thickness 10 --output risultato.txt
  %(prog)s /path/to/directory/ --batch

Materiali disponibili:
  - Gomma PARA
  - Gomma EPDM
  - Gomma NBR
  - Gomma SBR
  - Gomma Silicone Rossa
  - Gomma Espansa EPDM
  - Feltro
  - Fasit-omnia
  - Guamotor-G
        """
    )
    
    parser.add_argument('filepath', help='Path al file DXF/DWG o directory')
    parser.add_argument('-m', '--material', default='Gomma PARA', help='Tipo di materiale (default: Gomma PARA)')
    parser.add_argument('-t', '--thickness', type=float, default=5.0, help='Spessore in mm (default: 5.0)')
    parser.add_argument('-o', '--output', help='File output (opzionale)')
    parser.add_argument('-b', '--batch', action='store_true', help='Processa tutti i file DXF/DWG nella directory')
    
    args = parser.parse_args()
    
    # Controlla se è un file o directory
    path = Path(args.filepath)
    
    if not path.exists():
        print(f"❌ ERRORE: Il path '{args.filepath}' non esiste!")
        sys.exit(1)
    
    # Modalità batch (directory)
    if path.is_dir() or args.batch:
        if path.is_file():
            path = path.parent
        
        files = list(path.glob('*.dxf')) + list(path.glob('*.DXF')) + list(path.glob('*.dwg')) + list(path.glob('*.DWG'))
        
        if not files:
            print(f"❌ Nessun file DXF/DWG trovato in {path}")
            sys.exit(1)
        
        print(f"\n🔍 Trovati {len(files)} file CAD in {path}\n")
        
        for f in files:
            print(f"\n{'='*80}")
            print(f"Analisi di: {f.name}")
            print('='*80)
            
            risultati = estrai_geometrie_da_dxf(str(f))
            piano = calcola_piano_produzione(args.material, args.thickness, risultati.get("perimetro_totale", 0))
            warnings = valida_limiti_macchina(risultati.get("dimensioni", {}), args.thickness)
            
            stampa_analisi(str(f), risultati, piano, warnings)
        
        return
    
    # Modalità singolo file
    if not (path.suffix.lower() in ['.dxf', '.dwg']):
        print(f"❌ ERRORE: Il file deve essere DXF o DWG")
        sys.exit(1)
    
    # Converti DWG a DXF se necessario
    if path.suffix.lower() == '.dwg':
        dxf_path = converti_dwg_a_dxf(str(path))
        
        if not dxf_path:
            print("❌ Conversione DWG fallita. Impossibile procedere.")
            sys.exit(1)
        
        path = Path(dxf_path)
    
    # Analizza file
    risultati = estrai_geometrie_da_dxf(str(path))
    piano = calcola_piano_produzione(args.material, args.thickness, risultati.get("perimetro_totale", 0))
    warnings = valida_limiti_macchina(risultati.get("dimensioni", {}), args.thickness)
    
    # Output
    if args.output:
        salva_output_testuale(str(path), risultati, piano, warnings, args.output)
    else:
        stampa_analisi(str(path), risultati, piano, warnings)

if __name__ == "__main__":
    main()
