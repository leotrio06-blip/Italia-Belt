# Analizzatore CAD per Atom Flash Cut - Guida Installazione Mac

## 📥 INSTALLAZIONE

### 1. Installa Python 3 (se non ce l'hai già)
```bash
# Verifica se hai già Python 3
python3 --version

# Se non ce l'hai, installalo con Homebrew:
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
brew install python3
```

### 2. Installa la libreria ezdxf
```bash
pip3 install ezdxf
```

### 3. Scarica lo script
Scarica il file `analyze_cad_standalone.py` sul tuo Mac (es. nella cartella Desktop o Documenti)

### 4. Rendi lo script eseguibile (opzionale)
```bash
chmod +x analyze_cad_standalone.py
```

---

## 🚀 UTILIZZO

### Esempio Base
```bash
python3 analyze_cad_standalone.py /path/to/disegno.dxf --material "Gomma PARA" --thickness 20
```

### Con File DWG (conversione automatica)
```bash
python3 analyze_cad_standalone.py guarnizione.dwg --material "Gomma EPDM" --thickness 15
```

### Salva Output in File di Testo
```bash
python3 analyze_cad_standalone.py disegno.dxf --material "Gomma Silicone Rossa" --thickness 10 --output risultato.txt
```

### Analizza Tutti i File in una Cartella (Batch)
```bash
python3 analyze_cad_standalone.py /path/to/cartella_disegni/ --batch --material "Gomma NBR" --thickness 8
```

---

## 📋 PARAMETRI

| Parametro | Shortcut | Descrizione | Default |
|-----------|----------|-------------|---------|
| `filepath` | - | Path al file DXF/DWG o directory | *richiesto* |
| `--material` | `-m` | Tipo di materiale | Gomma PARA |
| `--thickness` | `-t` | Spessore in mm | 5.0 |
| `--output` | `-o` | Salva output in file | *(opzionale)* |
| `--batch` | `-b` | Analizza tutti i file nella directory | *(flag)* |

---

## 🔧 MATERIALI DISPONIBILI

- `Gomma PARA` (Shore 65, max 5mm/passata)
- `Gomma EPDM` (Shore 70, max 5mm/passata)
- `Gomma NBR` (Shore 75, max 5mm/passata)
- `Gomma SBR` (Shore 65, max 5mm/passata)
- `Gomma Silicone Rossa` (Shore 55, max 7mm/passata)
- `Gomma Espansa EPDM` (Shore 30, max 10mm/passata)
- `Feltro` (Shore 40, max 8mm/passata)
- `Fasit-omnia` (Shore 50, max 7mm/passata)
- `Guamotor-G` (Shore 60, max 6mm/passata)

---

## 📊 OUTPUT

Lo script genera un report completo con:

✅ **Dimensioni Pezzo** (larghezza, altezza, bounding box)  
✅ **Geometrie Estratte** (linee, polilinee, cerchi, archi, spline)  
✅ **Perimetro Totale** (lunghezza taglio)  
✅ **Piano di Lavorazione** (numero passaggi, profondità per passaggio)  
✅ **Validazione Limiti Macchina** (1005×1005mm, max 30mm)  
✅ **Tempo Stimato** (in minuti e ore)  

---

## 📝 ESEMPI PRATICI

### Esempio 1: Guarnizione Rettangolare
```bash
python3 analyze_cad_standalone.py ~/Desktop/guarnizione_rettangolare.dxf \
    --material "Gomma PARA" \
    --thickness 20
```

**Output:**
```
================================================================================
                    ATOM FLASH CUT - ANALIZZATORE CAD
                         Italia Belt S.r.l.
================================================================================

📄 FILE: guarnizione_rettangolare.dxf
📁 PATH: /Users/nome/Desktop/guarnizione_rettangolare.dxf

📐 DIMENSIONI PEZZO
────────────────────────────────────────────────────────────────────────────────
   Larghezza:  500.00 mm
   Altezza:    300.00 mm
   Bounding Box: X[0.00 → 500.00]  Y[0.00 → 300.00]

🔷 GEOMETRIE ESTRATTE
────────────────────────────────────────────────────────────────────────────────
   Linee:       4
   Polilinee:   0
   Cerchi:      0
   Archi:       0
   Spline:      0
   ──────────────────
   TOTALE:      4 entità
   Perimetro:   1600.00 mm

🔧 PIANO DI LAVORAZIONE
================================================================================
   Materiale:              Gomma PARA
   Durezza Shore A:        65
   Spessore Totale:        20 mm
   Max Profondità/Passata: 5 mm
   Numero Passaggi:        4

📋 DETTAGLIO PASSAGGI
────────────────────────────────────────────────────────────────────────────────
   Passaggio  1:  Profondità  5.00 mm  →  Cumulativa  5.00 mm
   Passaggio  2:  Profondità  5.00 mm  →  Cumulativa 10.00 mm
   Passaggio  3:  Profondità  5.00 mm  →  Cumulativa 15.00 mm
   Passaggio  4:  Profondità  5.00 mm  →  Cumulativa 20.00 mm

⏱️  STIME
────────────────────────────────────────────────────────────────────────────────
   Lunghezza Taglio Totale:  1600.00 mm
   Tempo Stimato:            64.00 minuti  (1.07 ore)

================================================================================
                              ✓ ANALISI COMPLETATA
================================================================================
```

### Esempio 2: Batch Processing
```bash
python3 analyze_cad_standalone.py ~/Desktop/disegni_tecnici/ --batch
```

Analizza automaticamente tutti i file `.dxf` e `.dwg` nella cartella

---

## ⚙️ LIMITI MACCHINA

**Atom Flash Cut Taglierina:**
- Piano di lavoro: **1005mm × 1005mm**
- Spessore massimo: **30mm**

Lo script ti avviserà se il pezzo supera questi limiti.

---

## ❓ RISOLUZIONE PROBLEMI

### Errore: "ezdxf non installato"
```bash
pip3 install ezdxf
```

### Errore: "Impossibile leggere DWG"
Il file DWG potrebbe essere troppo vecchio o corrotto.
Soluzione: Esporta come DXF da AutoCAD

### File non trovato
Verifica il path corretto:
```bash
# Mostra il path completo
pwd

# Lista file nella cartella
ls -la /path/to/cartella/
```

---

## 📞 SUPPORTO

Per problemi o domande:
- Email: info@italiabelt.it
- Tel: 0432 573811

---

**Versione:** 1.0  
**Data:** Aprile 2026  
**Compatibilità:** macOS 10.15+, Python 3.8+
