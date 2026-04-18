# 📘 Guida: Convertire DWG in DXF per Italia Belt CAD Analysis

## 🎯 Perché DXF?

Il sito web **Italia Belt** supporta al **100%** i file **DXF** per l'analisi CAD.  
I file **DWG** hanno supporto limitato (circa 40%) a causa del formato proprietario.

**Soluzione**: Converti i tuoi DWG in DXF prima di caricarli sul sito.

---

## 🔧 Metodo 1: Con AutoCAD (Windows/Mac)

### Passi:
1. Apri il file `.dwg` in AutoCAD
2. Vai su: **File → Save As**
3. Nel menu "Tipo file", seleziona: **AutoCAD 2018 DXF (*.dxf)**
4. Salva il file
5. Carica il file `.dxf` sul sito → Funziona al 100%! ✅

**Tempo**: 30 secondi per file

---

## 🔧 Metodo 2: Con LibreCAD (Gratis, Mac/Linux/Windows)

LibreCAD è un software CAD gratuito e open-source.

### Download:
- Mac: https://librecad.org/
- Windows: https://librecad.org/
- Linux: `sudo apt install librecad`

### Passi:
1. Apri LibreCAD
2. **File → Open** il tuo `.dwg`
3. **File → Save As**
4. Seleziona formato: **DXF**
5. Salva
6. Carica sul sito Italia Belt ✅

---

## 🔧 Metodo 3: Script Python Automatico (Mac/Linux)

Se hai molti file DWG da convertire, usa il nostro script automatico.

### Requisiti:
- Python 3
- ODA File Converter (gratuito)

### Download ODA:
https://www.opendesign.com/guestfiles/oda_file_converter

### Installa ODA:
1. Scarica la versione per il tuo sistema operativo
2. Mac: Installa in `/Applications/`
3. Linux: Installa pacchetto DEB o RPM

### Usa lo script:

```bash
# Scarica gli script dal sito Italia Belt:
# - analyze_cad_standalone.py
# - convert_and_analyze.py

# Installa ezdxf
pip3 install ezdxf

# Converti e analizza
python3 convert_and_analyze.py tuo_file.dwg

# Oppure converti solo
python3 convert_and_analyze.py tuo_file.dwg --convert-only
```

Il file DXF verrà creato nella stessa cartella.

---

## 📊 Comparazione Metodi

| Metodo | Tempo | Costo | Batch | Raccomandato Per |
|--------|-------|-------|-------|------------------|
| **AutoCAD** | 30s/file | Licenza | ❌ | Utenti AutoCAD |
| **LibreCAD** | 1min/file | Gratis | ❌ | Pochi file occasionali |
| **Script ODA** | 5s/file | Gratis | ✅ | Molti file, automazione |

---

## ❓ FAQ

### Q: Perché il sito non converte DWG automaticamente?
**A**: I file DWG sono un formato proprietario molto complesso. La conversione richiede software specializzato (ODA) che è troppo pesante per un server web. Per garantire velocità e affidabilità, abbiamo scelto di supportare nativamente il formato DXF (standard aperto).

### Q: Perdo qualità convertendo in DXF?
**A**: No! DXF mantiene tutte le geometrie (linee, cerchi, archi, spline) con precisione identica. È uno standard documentato da Autodesk.

### Q: Alcuni DWG funzionano sul sito?
**A**: Sì, DWG semplici e moderni (~40%) funzionano. Ma per garantire il 100% di successo, usa DXF.

### Q: Quanto è grande un file DXF rispetto a DWG?
**A**: Circa 2-3x più grande (DXF è testo, DWG è binario), ma resta sotto i 10MB per la maggior parte dei disegni.

---

## 💡 Suggerimento Professionale

Se lavori frequentemente con file CAD:

1. **Crea una cartella dedicata per i DXF**
   ```
   /Documenti/Italia_Belt_DXF/
   ```

2. **Converti in batch prima di lavorare**
   - Usa lo script ODA per convertire tutti i DWG → DXF
   - Mantieni una copia DXF sempre pronta

3. **Workflow consigliato**:
   ```
   Progettazione (DWG) → Export DXF → Analisi Italia Belt → Produzione
   ```

---

## 🆘 Supporto

Se hai difficoltà con la conversione:

1. Verifica che il file DWG si apra correttamente in AutoCAD/LibreCAD
2. Prova a salvare come DXF versione 2018 o 2013
3. Controlla che il file non sia corrotto
4. Contatta il supporto Italia Belt: [email/telefono]

---

**Creato da Italia Belt S.r.l. - Marzo 2024**  
Per l'analisi CAD: https://italiabelt.it/analisi-cad
