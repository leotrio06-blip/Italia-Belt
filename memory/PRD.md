# Product Requirements Document (PRD)
## Italia Belt - Sito Web Aziendale con Sistema di Preventivazione Automatica

---

## 📋 Informazioni Progetto

**Data Creazione:** 17 Aprile 2026  
**Cliente:** Italia Belt  
**Tipo Progetto:** Sito web aziendale B2B con sistema di preventivo automatico  
**Stato:** Frontend completato con dati mock - Pronto per sviluppo backend

---

## 🎯 Obiettivo del Progetto

Creare un sito web professionale per Italia Belt (azienda di plastica, gomma e guarnizioni) con un sistema di preventivazione automatica che calcoli i prezzi in base a:
- Area del materiale (larghezza × lunghezza)
- Perimetro della guarnizione
- Tipo di materiale selezionato
- Spessore del materiale

---

## 👥 User Personas

### Persona Primaria: Responsabile Acquisti Industriale
- **Obiettivo:** Ottenere preventivi rapidi per materiali tecnici personalizzati
- **Pain Points:** Tempi di risposta lunghi, necessità di disegni tecnici precisi
- **Needs:** Preventivi immediati, specifiche tecniche chiare, tracciabilità ordini

### Persona Secondaria: Tecnico/Ingegnere
- **Obiettivo:** Verificare disponibilità materiali e specifiche tecniche
- **Pain Points:** Mancanza di informazioni tecniche dettagliate online
- **Needs:** Schede tecniche, specifiche materiali, opzioni di personalizzazione

---

## 📊 Dati Aziendali

**Italia Belt**
- **Indirizzo:** Via IV° Novembre, 43/A | 33010 Feletto Umberto (UD)
- **Telefono:** 0432 573811
- **Email:** info@italiabelt.it
- **P.IVA:** 02284800303
- **Orari:** Lun-Ven 8:00-12:00 / 14:00-18:00

---

## 🎨 Architettura Implementata (Frontend)

### Struttura delle Pagine
1. **Homepage** (`/`)
   - Hero section con video/immagine di sfondo
   - Sezione "Perché scegliere Italia Belt" (3 card features)
   - Sezione prodotti in evidenza (primi 6 materiali)
   - CTA section per preventivo

2. **Prodotti** (`/prodotti`)
   - Filtri: Ricerca testuale + Filtro per categoria
   - Grid responsive con 9 materiali
   - Card prodotto con: immagine, nome, descrizione, caratteristiche, spessori disponibili, prezzo range

3. **Preventivo** (`/preventivo`)
   - Form completo preventivo con:
     - Upload disegno tecnico (PDF, DWG, DXF, JPG, PNG - Max 10MB)
     - Selezione materiale
     - Input dimensioni: Larghezza (mm), Lunghezza (mm), Spessore
     - Quantità
     - Informazioni cliente (nome, email, telefono)
     - Note aggiuntive
   - Sezione risultato preventivo con:
     - Dettaglio calcoli
     - Totale con e senza quantità
     - Pulsanti: Scarica PDF, Invia via Email

4. **Galleria** (`/galleria`)
   - Grid immagini 3 colonne
   - Lightbox per visualizzazione immagini

5. **Contatti** (`/contatti`)
   - Form contatto
   - Informazioni aziendali con icone
   - Mappa integrata Google Maps

### Componenti Principali
- `Navbar.jsx` - Navigazione fissa con scroll effect
- `Footer.jsx` - Footer completo con info aziendali
- `mock.js` - Dati mock per materiali, calcolo preventivi, info aziendali

---

## 🧮 Formula di Calcolo Preventivo

```javascript
// Conversione dimensioni da mm a metri
widthM = width / 1000
lengthM = length / 1000

// Calcolo area e perimetro
area = widthM × lengthM  (m²)
perimeter = 2 × (widthM + lengthM)  (m)

// Moltiplicatore spessore
thicknessValue = parseFloat(thickness.replace('mm', ''))
thicknessMultiplier = 1 + (thicknessValue / 10)

// Calcolo costi
materialCost = area × material.pricePerSqm × thicknessMultiplier
perimeterCost = perimeter × 2.5  (€2.50 per metro)
baseCost = material.basePrice

// Totale
totalPrice = materialCost + perimeterCost + baseCost
totalWithQuantity = totalPrice × quantity
```

---

## 📦 Materiali Disponibili

| ID | Nome | Categoria | Prezzo Base | Prezzo/m² | Range Prezzo |
|----|------|-----------|-------------|-----------|--------------|
| 1 | Gomma PARA | Gomma Compatta | €19.50 | €13.00 | €19.50 - €1,800 |
| 2 | Gomma EPDM | Gomma Compatta | €18.50 | €12.33 | €18.50 - €975 |
| 3 | Gomma NBR | Gomma Compatta | €16.00 | €10.67 | €16.00 - €675 |
| 4 | Gomma SBR | Gomma Compatta | €11.00 | €7.33 | €11.00 - €420 |
| 5 | Gomma Silicone Rossa | Gomma Compatta | €30.00 | €20.00 | €30.00 - €2,160 |
| 6 | Gomma Espansa EPDM | Gomma Espansa | €6.50 | €4.33 | €6.50 - €233 |
| 7 | Feltro | Feltro | €16.50 | €11.00 | €16.50 - €135 |
| 8 | Fasit-omnia | Guarnizioni | €10.00 | €6.67 | €10.00 - €112 |
| 9 | Guamotor-G | Guarnizioni | €2.80 | €1.87 | €2.80 - €18 |

### Spessori Disponibili per Materiale:
- **Gomma Compatta:** 2mm, 3mm, 4mm, 5mm, 6mm
- **Gomma Espansa:** 5mm, 10mm, 15mm, 20mm
- **Feltro:** 3mm, 5mm, 8mm, 10mm
- **Guarnizioni (Fasit):** 1mm, 2mm, 3mm, 4mm
- **Guarnizioni (Guamotor):** 0.5mm, 1mm, 1.5mm, 2mm

---

## ✅ Funzionalità Implementate (17/04/2026)

### Frontend Completato:
- [x] Homepage con hero section e sezioni informative
- [x] Pagina prodotti con filtri e ricerca
- [x] Sistema di preventivo automatico con calcolo in tempo reale
- [x] Upload file per disegni tecnici (frontend)
- [x] Form contatto
- [x] Galleria immagini con lightbox
- [x] Navigazione responsive
- [x] Footer completo
- [x] Toast notifications per feedback utente
- [x] Design moderno e professionale
- [x] Dati mock per tutti i materiali e prezzi

### Funzionalità Mock:
- Calcolo preventivi (logica implementata, dati mock)
- Upload file (UI implementata, salvataggio da fare)
- Invio email preventivo (UI implementata, invio da fare)
- Form contatto (UI implementata, invio da fare)

---

## 🔄 Prossimi Passi - Backend Development

### 1. Database Models (MongoDB)
```javascript
// Materials Collection
{
  id: Number,
  name: String,
  category: String,
  description: String,
  features: [String],
  priceRange: String,
  basePrice: Number,
  pricePerSqm: Number,
  thicknessOptions: [String],
  color: String,
  active: Boolean,
  createdAt: Date,
  updatedAt: Date
}

// Quotes Collection
{
  quoteId: String,
  customerInfo: {
    name: String,
    email: String,
    phone: String
  },
  material: {
    id: Number,
    name: String,
    category: String
  },
  dimensions: {
    width: Number,  // mm
    length: Number, // mm
    thickness: String
  },
  quantity: Number,
  calculations: {
    area: Number,
    perimeter: Number,
    materialCost: Number,
    perimeterCost: Number,
    baseCost: Number,
    unitPrice: Number,
    totalPrice: Number
  },
  notes: String,
  drawingFile: {
    filename: String,
    path: String,
    size: Number,
    mimetype: String
  },
  status: String,  // 'draft', 'sent', 'accepted', 'rejected'
  createdAt: Date,
  expiresAt: Date
}

// Contact Messages Collection
{
  messageId: String,
  name: String,
  email: String,
  phone: String,
  subject: String,
  message: String,
  status: String,  // 'new', 'read', 'replied'
  createdAt: Date
}
```

### 2. API Endpoints da Implementare

#### Materials API
- `GET /api/materials` - Lista tutti i materiali
- `GET /api/materials/:id` - Dettagli materiale specifico
- `GET /api/materials/category/:category` - Materiali per categoria

#### Quotes API
- `POST /api/quotes/calculate` - Calcola preventivo
- `POST /api/quotes/create` - Crea e salva preventivo
- `GET /api/quotes/:id` - Recupera preventivo
- `POST /api/quotes/:id/send-email` - Invia preventivo via email
- `GET /api/quotes/:id/pdf` - Genera e scarica PDF preventivo
- `POST /api/quotes/upload-drawing` - Upload disegno tecnico (chunked)

#### Contact API
- `POST /api/contact/send` - Invia messaggio di contatto
- `POST /api/contact/email` - Invia email diretta

### 3. Integrazioni Necessarie
- **File Upload:** Sistema chunked upload per file grandi (disegni tecnici)
- **PDF Generation:** Libreria per generare PDF preventivi (es. PDFKit, Puppeteer)
- **Email Service:** Sistema invio email (SMTP o servizio come SendGrid)
- **Storage:** Sistema persistente per file caricati

### 4. Frontend Integration Tasks
- Rimuovere dati mock da `mock.js`
- Collegare tutte le API calls al backend
- Implementare gestione errori e loading states
- Aggiungere validazione form lato client
- Implementare retry logic per upload file
- Aggiungere progress bar per upload

---

## 🎯 Backlog Prioritizzato

### P0 (Must Have - Backend MVP)
- [ ] Setup MongoDB collections e models
- [ ] API materiali (CRUD)
- [ ] API preventivi (calcolo, salvataggio, recupero)
- [ ] Upload file disegni tecnici (chunked)
- [ ] Generazione PDF preventivo
- [ ] Sistema invio email preventivi
- [ ] API form contatti
- [ ] Integrazione frontend-backend completa

### P1 (Should Have)
- [ ] Admin panel per gestione materiali
- [ ] Sistema autenticazione admin
- [ ] Dashboard ordini/preventivi
- [ ] Notifiche email automatiche
- [ ] Sistema backup database
- [ ] Analytics e tracking

### P2 (Nice to Have)
- [ ] Sistema CRM integrato
- [ ] Chat dal vivo
- [ ] Multi-lingua (IT/EN)
- [ ] Sistema feedback clienti
- [ ] Blog/News section
- [ ] Integrazione ERP esistente

---

## 🔐 Note Tecniche

### Stack Tecnologico
- **Frontend:** React 19, React Router, Tailwind CSS, Shadcn UI
- **Backend:** FastAPI, Python
- **Database:** MongoDB (Motor async driver)
- **Storage:** File system locale (da valutare S3 per produzione)

### Environment Variables
```
# Frontend
REACT_APP_BACKEND_URL=https://company-portal-124.preview.emergentagent.com

# Backend (da aggiungere)
MONGO_URL=mongodb://localhost:27017/
DB_NAME=italia_belt
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=
UPLOAD_DIR=/app/uploads
MAX_FILE_SIZE=10485760  # 10MB
```

---

## 📝 Note di Implementazione

1. **Calcolo Preventivi:** La formula attuale è un placeholder. Verificare con il cliente se rispecchia la loro logica di pricing reale.

2. **File Upload:** Implementare chunked upload per gestire file grandi (DWG, PDF) senza timeout.

3. **Validazione File:** Verificare integrità e formato file caricati (virus scan consigliato per produzione).

4. **Email Templates:** Creare template HTML professionali per invio preventivi e conferme.

5. **Performance:** Considerare caching per materiali (raramente cambiano) e CDN per immagini.

6. **SEO:** Aggiungere meta tags, sitemap, robots.txt per indicizzazione Google.

---

**Ultimo Aggiornamento:** 17 Aprile 2026  
**Version:** 1.0 - Frontend MVP Completato
