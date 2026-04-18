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

### 3. (OPZIONALE) Installa ODA File Converter per DWG complessi
Se devi lavorare con file DWG complessi, installa **ODA File Converter** (gratuito):

1. Vai su: https://www.opendesign.com/guestfiles/oda_file_converter
2. Scarica la versione per **macOS**
3. Installa in `/Applications/`

Lo script tenterà prima di leggere DWG direttamente con ezdxf (funziona per molti file). Se fallisce, userà automaticamente ODA File Converter.

### 4. Scarica lo script
Scarica il file `analyze_cad_standalone.py` sul tuo Mac (es. nella cartella Desktop o Documenti)

### 5. Rendi lo script eseguibile (opzionale)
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

- `Gomma PARA` (Shore 65, **max 2mm/passata** ⚠️)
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
✅ **Validazione Limiti Macchina** (1500×1500mm, max 30mm)  
✅ **Tempo Stimato** (in secondi, minuti e ore - velocità: 1cm/s)  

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
   Max Profondità/Passata: 2 mm
   Numero Passaggi:        10

📋 DETTAGLIO PASSAGGI
────────────────────────────────────────────────────────────────────────────────
   Passaggio  1:  Profondità  2.00 mm  →  Cumulativa  2.00 mm
   Passaggio  2:  Profondità  2.00 mm  →  Cumulativa  4.00 mm
   Passaggio  3:  Profondità  2.00 mm  →  Cumulativa  6.00 mm
   Passaggio  4:  Profondità  2.00 mm  →  Cumulativa  8.00 mm
   Passaggio  5:  Profondità  2.00 mm  →  Cumulativa 10.00 mm
   Passaggio  6:  Profondità  2.00 mm  →  Cumulativa 12.00 mm
   Passaggio  7:  Profondità  2.00 mm  →  Cumulativa 14.00 mm
   Passaggio  8:  Profondità  2.00 mm  →  Cumulativa 16.00 mm
   Passaggio  9:  Profondità  2.00 mm  →  Cumulativa 18.00 mm
   Passaggio 10:  Profondità  2.00 mm  →  Cumulativa 20.00 mm

⏱️  STIME
────────────────────────────────────────────────────────────────────────────────
   Perimetro Singola Passata:    1600.00 mm
   Numero Passaggi:              10
   Lunghezza Taglio TOTALE:      16000.00 mm
   Velocità Lama:                10 mm/s  (1 cm/s)

   ⏱️  Tempo Totale:              1600 secondi
                                  26.67 minuti
                                  0.444 ore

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
- Piano di lavoro: **1500mm × 1500mm**
- Spessore massimo: **30mm**
- Velocità taglio: **1 cm/s (10 mm/s)**

Lo script ti avviserà se il pezzo supera questi limiti.

---

## ❓ RISOLUZIONE PROBLEMI

### Errore: "ezdxf non installato"
```bash
pip3 install ezdxf
```

### Errore: "Impossibile leggere DWG"
Lo script prova 2 metodi:

1. **Lettura diretta con ezdxf** (funziona per molti DWG moderni)
2. **ODA File Converter** (se installato)

Se entrambi falliscono:
- Installa ODA File Converter (gratuito): https://www.opendesign.com/guestfiles/oda_file_converter
- Oppure esporta manualmente come DXF da AutoCAD/LibreCAD

### File DWG non si converte
Se vedi il messaggio "ODA FILE CONVERTER NON TROVATO":
1. Scarica ODA da https://www.opendesign.com/guestfiles/oda_file_converter
2. Installa in `/Applications/`
3. Riprova

Lo script cercherà automaticamente ODA in:
- `/Applications/ODAFileConverter.app/Contents/MacOS/ODAFileConverter`
- `/usr/local/bin/ODAFileConverter`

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
