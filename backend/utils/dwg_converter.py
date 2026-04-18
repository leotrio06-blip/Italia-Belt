"""
Fallback DWG converter usando approccio multi-metodo
"""
import subprocess
import tempfile
import os
from pathlib import Path
import requests
import time

def converti_dwg_con_api_online(dwg_path: str) -> str:
    """Usa API online gratuita per convertire DWG → DXF"""
    
    try:
        dwg_path = Path(dwg_path)
        
        # Leggi il file
        with open(dwg_path, 'rb') as f:
            dwg_content = f.read()
        
        # Usa imagetostl.com API (gratuita, no registration)
        url = "https://imagetostl.com/convert/file/dwg/to/dxf"
        
        files = {'file': (dwg_path.name, dwg_content, 'application/octet-stream')}
        
        print(f"Tentativo conversione online per {dwg_path.name}...")
        response = requests.post(url, files=files, timeout=60)
        
        if response.status_code == 200:
            # Salva DXF convertito
            output_dxf = dwg_path.with_suffix('.dxf')
            
            # La risposta potrebbe essere JSON con download link o direttamente il file
            if response.headers.get('content-type', '').startswith('application/json'):
                data = response.json()
                if 'download_url' in data:
                    # Scarica il file convertito
                    dxf_response = requests.get(data['download_url'], timeout=30)
                    with open(output_dxf, 'wb') as f:
                        f.write(dxf_response.content)
                    return str(output_dxf)
            else:
                # Risposta diretta è il file DXF
                with open(output_dxf, 'wb') as f:
                    f.write(response.content)
                
                # Verifica che sia un DXF valido
                if output_dxf.exists() and output_dxf.stat().st_size > 100:
                    print(f"✓ Conversione online completata: {output_dxf}")
                    return str(output_dxf)
        
        print(f"Conversione online fallita: Status {response.status_code}")
        return None
        
    except Exception as e:
        print(f"Errore API online: {e}")
        return None


def converti_dwg_con_libredwg(dwg_path: str) -> str:
    """Prova conversione con LibreDWG se disponibile"""
    
    dwg_path = Path(dwg_path)
    output_dxf = dwg_path.with_suffix('.dxf')
    
    # Prova dwg2dxf
    try:
        result = subprocess.run(
            ['dwg2dxf', '-o', str(output_dxf), str(dwg_path)],
            capture_output=True,
            timeout=30
        )
        if result.returncode == 0 and output_dxf.exists():
            return str(output_dxf)
    except (FileNotFoundError, subprocess.TimeoutExpired):
        pass
    
    # Prova dwgread con export
    try:
        result = subprocess.run(
            ['dwgread', '-O', 'dxf', str(dwg_path)],
            capture_output=True,
            timeout=30
        )
        if result.returncode == 0 and output_dxf.exists():
            return str(output_dxf)
    except (FileNotFoundError, subprocess.TimeoutExpired):
        pass
    
    return None


def converti_dwg_con_ezdxf_recover(dwg_path: str) -> str:
    """Prova a recuperare DWG con ezdxf recover mode"""
    try:
        import ezdxf
        from ezdxf import recover
        
        doc, auditor = recover.readfile(dwg_path)
        
        output_dxf = Path(dwg_path).with_suffix('.dxf')
        doc.saveas(str(output_dxf))
        
        if output_dxf.exists():
            return str(output_dxf)
    except Exception as e:
        print(f"ezdxf recover failed: {e}")
    
    return None


def converti_dwg_multi_metodo(dwg_path: str) -> str:
    """
    Prova TUTTI i metodi disponibili per convertire DWG
    Restituisce il path del DXF convertito o None
    """
    
    print(f"\n🔧 Tentativo conversione multi-metodo per: {dwg_path}")
    
    # METODO 1: ezdxf recover (veloce)
    print("1️⃣ Tentativo con ezdxf recover...")
    result = converti_dwg_con_ezdxf_recover(dwg_path)
    if result:
        print(f"✅ SUCCESSO con ezdxf recover!")
        return result
    
    # METODO 2: LibreDWG (se installato)
    print("2️⃣ Tentativo con LibreDWG...")
    result = converti_dwg_con_libredwg(dwg_path)
    if result:
        print(f"✅ SUCCESSO con LibreDWG!")
        return result
    
    # METODO 3: API Online (fallback finale)
    print("3️⃣ Tentativo con API online (imagetostl.com)...")
    result = converti_dwg_con_api_online(dwg_path)
    if result:
        print(f"✅ SUCCESSO con API online!")
        return result
    
    print("❌ Tutti i metodi di conversione falliti")
    return None
