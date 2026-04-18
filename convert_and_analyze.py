#!/usr/bin/env python3
"""
Script per convertire DWG → DXF e analizzare
Richiede ODA File Converter installato
"""
import subprocess
import sys
from pathlib import Path
import tempfile

def trova_oda():
    """Cerca ODA File Converter"""
    paths = [
        "/Applications/ODAFileConverter.app/Contents/MacOS/ODAFileConverter",
        "/usr/local/bin/ODAFileConverter"
    ]
    for p in paths:
        if Path(p).exists():
            return p
    return None

def converti_dwg_a_dxf(dwg_path):
    """Converte DWG a DXF usando ODA"""
    oda = trova_oda()
    if not oda:
        print("❌ ODA File Converter non trovato!")
        print("Installa da: https://www.opendesign.com/guestfiles/oda_file_converter")
        return None
    
    dwg_path = Path(dwg_path)
    temp_dir = Path(tempfile.mkdtemp())
    
    # Converti
    cmd = [oda, str(dwg_path.parent), str(temp_dir), "ACAD2018", "0", "1"]
    subprocess.run(cmd, capture_output=True, timeout=30)
    
    dxf_file = temp_dir / dwg_path.with_suffix('.dxf').name
    if dxf_file.exists():
        print(f"✅ Convertito: {dxf_file}")
        return str(dxf_file)
    return None

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 convert_and_analyze.py file.dwg")
        sys.exit(1)
    
    dwg = sys.argv[1]
    dxf = converti_dwg_a_dxf(dwg)
    
    if dxf:
        print(f"\n✅ File DXF pronto: {dxf}")
        print("Ora puoi:")
        print(f"  1. Caricare {dxf} sul sito web")
        print(f"  2. Oppure: python3 analyze_cad_standalone.py {dxf}")
    else:
        print("\n❌ Conversione fallita")
        print("Alternativa: Esporta come DXF da AutoCAD")
