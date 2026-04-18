"""
Fallback DWG converter usando approccio subprocess con tentativo multiplo
"""
import subprocess
import tempfile
import os
from pathlib import Path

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
