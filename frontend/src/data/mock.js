// Mock data for Italia Belt website

export const materials = [
  {
    id: 1,
    name: "Gomma PARA",
    category: "Gomma Compatta",
    description: "La gomma para è una gomma naturale che deriva direttamente dalla lavorazione del lattice. Colore nocciola, più morbida delle altre gomme compatte.",
    features: [
      "Eccellente elasticità",
      "Resistenza alla lacerazione e al taglio",
      "Ottima resistenza all'abrasione",
      "Buona resistenza meccanica"
    ],
    priceRange: "€19,50 - €1.800,00",
    basePrice: 19.50,
    pricePerSqm: 13.00, // €/mq
    image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG-8.png",
    thicknessOptions: ["2mm", "3mm", "4mm", "5mm", "6mm"],
    color: "#D2B48C"
  },
  {
    id: 2,
    name: "Gomma EPDM",
    category: "Gomma Compatta",
    description: "Gomma di alta qualità particolarmente resistente agli agenti atmosferici. Ideale per applicazioni all'aperto, mantiene buona elasticità nel tempo.",
    features: [
      "Resistente agli agenti atmosferici",
      "Ideale per esterni",
      "Mantiene elasticità nel tempo",
      "Alta qualità"
    ],
    priceRange: "€18,50 - €975,00",
    basePrice: 18.50,
    pricePerSqm: 12.33,
    image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG-3.png",
    thicknessOptions: ["2mm", "3mm", "4mm", "5mm", "6mm"],
    color: "#2C3E50",
    technicalSheet: "https://italiabelt.it/wp-content/uploads/2025/02/IB_EPDM.pdf"
  },
  {
    id: 3,
    name: "Gomma NBR",
    category: "Gomma Compatta",
    description: "Gomma multiuso di alta qualità, resistente agli oli. Si presta per rivestimento di banchi lavoro, guarnizioni e rivestimenti.",
    features: [
      "Resistente agli oli",
      "Multiuso alta qualità",
      "Per banchi lavoro",
      "Guarnizioni e rivestimenti"
    ],
    priceRange: "€16,00 - €675,00",
    basePrice: 16.00,
    pricePerSqm: 10.67,
    image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG-3.png",
    thicknessOptions: ["2mm", "3mm", "4mm", "5mm", "6mm"],
    color: "#34495E",
    technicalSheet: "https://italiabelt.it/wp-content/uploads/2025/02/IB_NBR.pdf"
  },
  {
    id: 4,
    name: "Gomma SBR",
    category: "Gomma Compatta",
    description: "Utilizzata per impieghi generici dove non è richiesta una particolare resistenza agli agenti chimici o meccanici.",
    features: [
      "Impieghi generici",
      "Buon rapporto qualità/prezzo",
      "Versatile",
      "Facile lavorazione"
    ],
    priceRange: "€11,00 - €420,00",
    basePrice: 11.00,
    pricePerSqm: 7.33,
    image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG-3.png",
    thicknessOptions: ["2mm", "3mm", "4mm", "5mm", "6mm"],
    color: "#7F8C8D",
    technicalSheet: "https://italiabelt.it/wp-content/uploads/2025/02/IB_NBR.pdf"
  },
  {
    id: 5,
    name: "Gomma Silicone Rossa",
    category: "Gomma Compatta",
    description: "Resistente alle alte temperature. Idonea per l'utilizzo in ambiente alimentare, elastica e non invecchia.",
    features: [
      "Resistente alle alte temperature",
      "Uso alimentare certificato",
      "Non invecchia",
      "Eccellente elasticità"
    ],
    priceRange: "€30,00 - €2.160,00",
    basePrice: 30.00,
    pricePerSqm: 20.00,
    image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG-2.png",
    thicknessOptions: ["2mm", "3mm", "4mm", "5mm", "6mm"],
    color: "#E74C3C",
    technicalSheet: "https://italiabelt.it/wp-content/uploads/2025/02/IB_SILROSSO.pdf"
  },
  {
    id: 6,
    name: "Gomma Espansa EPDM",
    category: "Gomma Espansa",
    description: "Gomma espansa leggera e flessibile, ideale per isolamenti e applicazioni che richiedono morbidezza.",
    features: [
      "Leggera e flessibile",
      "Ideale per isolamenti",
      "Morbida al tatto",
      "Ottimo rapporto qualità/prezzo"
    ],
    priceRange: "€6,50 - €233,00",
    basePrice: 6.50,
    pricePerSqm: 4.33,
    image: "https://italiabelt.it/wp-content/uploads/2025/01/Gomma-Espansa-EPDM.jpg",
    thicknessOptions: ["5mm", "10mm", "15mm", "20mm"],
    color: "#95A5A6",
    technicalSheet: "https://italiabelt.it/wp-content/uploads/2025/02/IB_EPDM.pdf"
  },
  {
    id: 7,
    name: "Feltro",
    category: "Feltro",
    description: "Materiale versatile per protezione superfici, isolamento acustico e applicazioni decorative.",
    features: [
      "Protezione superfici",
      "Isolamento acustico",
      "Versatile",
      "Facile applicazione"
    ],
    priceRange: "€16,50 - €135,00",
    basePrice: 16.50,
    pricePerSqm: 11.00,
    image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG-5.png",
    thicknessOptions: ["3mm", "5mm", "8mm", "10mm"],
    color: "#8E44AD",
    technicalSheet: null
  },
  {
    id: 8,
    name: "Fasit-omnia",
    category: "Guarnizioni",
    description: "Materiale per guarnizioni universale, adatto a molteplici applicazioni industriali.",
    features: [
      "Uso universale",
      "Alta tenuta",
      "Resistente",
      "Facile installazione"
    ],
    priceRange: "€10,00 - €112,00",
    basePrice: 10.00,
    pricePerSqm: 6.67,
    image: "https://italiabelt.it/wp-content/uploads/2025/05/Fasit-Omnia.jpg",
    thicknessOptions: ["1mm", "2mm", "3mm", "4mm"],
    color: "#16A085",
    technicalSheet: null
  },
  {
    id: 9,
    name: "Guamotor-G",
    category: "Guarnizioni",
    description: "Guarnizione specifica per applicazioni motore, resistente a temperature e oli.",
    features: [
      "Specifica per motori",
      "Resistente a temperature",
      "Resistente agli oli",
      "Alta affidabilità"
    ],
    priceRange: "€2,80 - €18,00",
    basePrice: 2.80,
    pricePerSqm: 1.87,
    image: "https://italiabelt.it/wp-content/uploads/2025/05/Guamotor-G.jpg",
    thicknessOptions: ["0.5mm", "1mm", "1.5mm", "2mm"],
    color: "#27AE60",
    technicalSheet: null
  }
];

export const companyInfo = {
  name: "Italia Belt",
  tagline: "PLASTICA - GOMMA - ARTICOLI TECNICI",
  description: "Offriamo soluzioni su misura per l'industria, con un'ampia gamma di materiali e lavorazioni di precisione per ogni esigenza. Dalla produzione di guarnizioni alle lavorazioni su plastica e gomma, garantiamo qualità e affidabilità per supportare la tua azienda al meglio.",
  address: "Via IV° Novembre, 43/A | 33010 Feletto Umberto (UD)",
  phone: "0432 573811",
  email: "info@italiabelt.it",
  piva: "02284800303",
  hours: {
    weekdays: "Lun-Ven: 8:00 – 12:00 / 14:00 – 18:00",
    saturday: "Sabato: Chiuso",
    sunday: "Domenica: Chiuso"
  }
};

export const galleryImages = [
  "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9157-scaled.jpg",
  "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9161-scaled.jpg",
  "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9164-scaled.jpg",
  "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9142-scaled.jpg",
  "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9145-scaled.jpg",
  "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9150-scaled.jpg",
  "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9155-scaled.jpg"
];

// Calculate quote based on dimensions and material
export const calculateQuote = (material, width, length, thickness) => {
  if (!material || !width || !length || !thickness) {
    return null;
  }

  // Convert mm to meters
  const widthM = width / 1000;
  const lengthM = length / 1000;
  
  // Calculate area (square meters)
  const area = widthM * lengthM;
  
  // Calculate perimeter (meters)
  const perimeter = 2 * (widthM + lengthM);
  
  // Get thickness multiplier (more thickness = higher price)
  const thicknessValue = parseFloat(thickness.replace('mm', ''));
  const thicknessMultiplier = 1 + (thicknessValue / 10);
  
  // Calculate price
  const materialCost = area * material.pricePerSqm * thicknessMultiplier;
  const perimeterCost = perimeter * 2.5; // €2.50 per meter of perimeter
  const baseCost = material.basePrice;
  
  const totalPrice = materialCost + perimeterCost + baseCost;
  
  return {
    area: area.toFixed(4),
    perimeter: perimeter.toFixed(2),
    materialCost: materialCost.toFixed(2),
    perimeterCost: perimeterCost.toFixed(2),
    baseCost: baseCost.toFixed(2),
    totalPrice: totalPrice.toFixed(2),
    dimensions: {
      width: widthM.toFixed(3),
      length: lengthM.toFixed(3),
      thickness: thickness
    }
  };
};

