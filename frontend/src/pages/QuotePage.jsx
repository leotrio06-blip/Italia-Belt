import React, { useState } from 'react';
import { Upload, Calculator, FileText, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { materials, calculateQuote } from '../data/mock';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const QuotePage = () => {
  const [formData, setFormData] = useState({
    materialId: '',
    width: '',
    length: '',
    thickness: '',
    quantity: 1,
    notes: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    // Advanced options
    customShape: 'rectangular',
    needDrilling: false,
    needAdhesive: false,
    urgentDelivery: false
  });
  
  const [uploadedFile, setUploadedFile] = useState(null);
  const [quote, setQuote] = useState(null);
  const [showQuote, setShowQuote] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const selectedMaterial = materials.find(m => m.id === parseInt(formData.materialId));

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Il file è troppo grande. Dimensione massima: 10MB');
        return;
      }
      setUploadedFile(file);
      toast.success(`File "${file.name}" caricato con successo`);
      
      // Automatically analyze the drawing
      await analyzeDrawing(file);
    }
  };

  const analyzeDrawing = async (file) => {
    setIsAnalyzing(true);
    toast.info('Analisi disegno in corso con AI...');
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await axios.post(`${API}/analyze-drawing`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      const result = response.data;
      setAnalysisResult(result);
      
      // Auto-fill dimensions if found
      if (result.width) {
        setFormData(prev => ({ ...prev, width: result.width.toString() }));
      }
      if (result.length) {
        setFormData(prev => ({ ...prev, length: result.length.toString() }));
      }
      if (result.thickness && selectedMaterial) {
        // Try to match with available thickness options
        const matchedThickness = selectedMaterial.thicknessOptions.find(
          opt => opt === result.thickness
        );
        if (matchedThickness) {
          setFormData(prev => ({ ...prev, thickness: matchedThickness }));
        }
      }
      
      if (result.confidence === 'high') {
        toast.success('✓ Dimensioni estratte automaticamente!');
      } else if (result.confidence === 'medium') {
        toast.warning('Dimensioni estratte parzialmente. Verifica i valori.');
      } else {
        toast.warning('Impossibile estrarre dimensioni. Inseriscile manualmente.');
      }
      
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error('Errore nell\'analisi del disegno. Inserisci le dimensioni manualmente.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCalculate = (e) => {
    e.preventDefault();

    // Validation
    if (!formData.materialId || !formData.width || !formData.length || !formData.thickness) {
      toast.error('Compila tutti i campi obbligatori');
      return;
    }

    const calculatedQuote = calculateQuote(
      selectedMaterial,
      parseFloat(formData.width),
      parseFloat(formData.length),
      formData.thickness
    );

    if (calculatedQuote) {
      // Calculate additional costs for advanced options
      let additionalCosts = 0;
      const options = [];
      
      if (formData.customShape === 'custom') {
        additionalCosts += 25; // €25 for custom shape cutting
        options.push('Taglio sagomato personalizzato');
      }
      if (formData.needDrilling) {
        additionalCosts += 15; // €15 for drilling
        options.push('Foratura');
      }
      if (formData.needAdhesive) {
        additionalCosts += 20; // €20 for adhesive backing
        options.push('Adesivizzazione');
      }
      if (formData.urgentDelivery) {
        additionalCosts += 30; // €30 for express delivery
        options.push('Consegna express (24-48h)');
      }

      const baseTotal = parseFloat(calculatedQuote.totalPrice);
      const finalTotal = baseTotal + additionalCosts;

      const finalQuote = {
        ...calculatedQuote,
        quantity: parseInt(formData.quantity),
        additionalCosts: additionalCosts.toFixed(2),
        options: options,
        totalWithOptions: finalTotal.toFixed(2),
        totalWithQuantity: (finalTotal * parseInt(formData.quantity)).toFixed(2),
        material: selectedMaterial,
        customerInfo: {
          name: formData.customerName,
          email: formData.customerEmail,
          phone: formData.customerPhone
        },
        notes: formData.notes,
        date: new Date().toLocaleDateString('it-IT'),
        quoteId: `IB-${Date.now()}`
      };
      
      setQuote(finalQuote);
      setShowQuote(true);
      
      // Save to history
      saveQuoteToHistory(finalQuote);
      
      toast.success('Preventivo calcolato con successo!');
    }
  };

  const saveQuoteToHistory = (quoteData) => {
    const history = JSON.parse(localStorage.getItem('quotesHistory') || '[]');
    history.unshift({
      ...quoteData,
      savedAt: new Date().toISOString()
    });
    // Keep only last 10 quotes
    if (history.length > 10) history.pop();
    localStorage.setItem('quotesHistory', JSON.stringify(history));
  };

  const handleDownloadQuote = () => {
    toast.info('Funzione download disponibile dopo integrazione backend');
  };

  const handleSendQuote = () => {
    if (!formData.customerEmail) {
      toast.error('Inserisci un indirizzo email per inviare il preventivo');
      return;
    }
    toast.success('Preventivo inviato via email con successo!');
  };

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-gray-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-4">Richiedi Preventivo</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Calcola automaticamente il preventivo per il tuo pezzo personalizzato
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <Calculator className="text-white" size={24} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Dati del Preventivo
              </h2>
            </div>

            <form onSubmit={handleCalculate} className="space-y-6">
              {/* File Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Carica Disegno Tecnico
                </label>
                <div className="relative border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-500 transition-colors">
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    accept=".pdf,.dwg,.dxf,.jpg,.jpeg,.png"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isAnalyzing}
                  />
                  <div className="text-center">
                    <Upload className="mx-auto text-gray-400 mb-2" size={32} />
                    <p className="text-sm text-gray-600">
                      {uploadedFile ? (
                        <span className="text-blue-600 font-medium flex items-center justify-center space-x-2">
                          <FileText size={16} />
                          <span>{uploadedFile.name}</span>
                          {isAnalyzing && (
                            <span className="inline-flex items-center">
                              <svg className="animate-spin h-4 w-4 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              <span className="ml-2">Analisi AI...</span>
                            </span>
                          )}
                        </span>
                      ) : (
                        <>Clicca o trascina qui il file<br /><span className="text-xs text-gray-500">(PDF, DWG, DXF, JPG, PNG - Max 10MB)</span></>
                      )}
                    </p>
                  </div>
                </div>
                
                {/* AI Analysis Result */}
                {analysisResult && (
                  <div className={`mt-3 p-4 rounded-lg border ${
                    analysisResult.confidence === 'high' ? 'bg-green-50 border-green-200' :
                    analysisResult.confidence === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                    'bg-red-50 border-red-200'
                  }`}>
                    <div className="flex items-start space-x-2">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`mt-0.5 ${
                        analysisResult.confidence === 'high' ? 'text-green-600' :
                        analysisResult.confidence === 'medium' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z"></path>
                        <path d="M12 6v6l4 2"></path>
                      </svg>
                      <div className="flex-1">
                        <p className={`text-sm font-semibold ${
                          analysisResult.confidence === 'high' ? 'text-green-800' :
                          analysisResult.confidence === 'medium' ? 'text-yellow-800' :
                          'text-red-800'
                        }`}>
                          Analisi AI completata ({analysisResult.confidence === 'high' ? 'Alta confidenza' : analysisResult.confidence === 'medium' ? 'Media confidenza' : 'Bassa confidenza'})
                        </p>
                        {analysisResult.notes && (
                          <p className="text-xs text-gray-600 mt-1">{analysisResult.notes}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-2">
                          {analysisResult.width && `Larghezza: ${analysisResult.width}mm`}
                          {analysisResult.length && ` • Lunghezza: ${analysisResult.length}mm`}
                          {analysisResult.thickness && ` • Spessore: ${analysisResult.thickness}`}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Material Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Materiale *
                </label>
                <select
                  name="materialId"
                  value={formData.materialId}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Seleziona materiale</option>
                  {materials.map((material) => (
                    <option key={material.id} value={material.id}>
                      {material.name} - {material.category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dimensions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Larghezza (mm) *
                  </label>
                  <input
                    type="number"
                    name="width"
                    value={formData.width}
                    onChange={handleInputChange}
                    required
                    min="1"
                    placeholder="es. 500"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Lunghezza (mm) *
                  </label>
                  <input
                    type="number"
                    name="length"
                    value={formData.length}
                    onChange={handleInputChange}
                    required
                    min="1"
                    placeholder="es. 1000"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Spessore *
                  </label>
                  <select
                    name="thickness"
                    value={formData.thickness}
                    onChange={handleInputChange}
                    required
                    disabled={!selectedMaterial}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                  >
                    <option value="">Seleziona</option>
                    {selectedMaterial?.thicknessOptions.map((thickness) => (
                      <option key={thickness} value={thickness}>
                        {thickness}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Quantità
                </label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Advanced Options */}
              <div className="pt-4 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Opzioni Avanzate
                </h3>
                
                <div className="space-y-4">
                  {/* Shape Type */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Tipo di Taglio
                    </label>
                    <select
                      name="customShape"
                      value={formData.customShape}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="rectangular">Rettangolare (Standard)</option>
                      <option value="custom">Sagomato da disegno (+€25)</option>
                    </select>
                  </div>

                  {/* Checkbox Options */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="needDrilling"
                        checked={formData.needDrilling}
                        onChange={(e) => setFormData(prev => ({ ...prev, needDrilling: e.target.checked }))}
                        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-gray-700">
                        Foratura <span className="text-blue-600 font-medium">(+€15)</span>
                      </span>
                    </label>

                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="needAdhesive"
                        checked={formData.needAdhesive}
                        onChange={(e) => setFormData(prev => ({ ...prev, needAdhesive: e.target.checked }))}
                        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-gray-700">
                        Adesivizzazione <span className="text-blue-600 font-medium">(+€20)</span>
                      </span>
                    </label>

                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        name="urgentDelivery"
                        checked={formData.urgentDelivery}
                        onChange={(e) => setFormData(prev => ({ ...prev, urgentDelivery: e.target.checked }))}
                        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-gray-700">
                        Consegna Express 24-48h <span className="text-blue-600 font-medium">(+€30)</span>
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Customer Info */}
              <div className="pt-4 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Informazioni di Contatto
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Nome / Azienda
                    </label>
                    <input
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      placeholder="Il tuo nome o ragione sociale"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      name="customerEmail"
                      value={formData.customerEmail}
                      onChange={handleInputChange}
                      placeholder="tua@email.com"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Telefono
                    </label>
                    <input
                      type="tel"
                      name="customerPhone"
                      value={formData.customerPhone}
                      onChange={handleInputChange}
                      placeholder="+39 123 456 7890"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Note Aggiuntive
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Specifiche particolari, tolleranze, ecc..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <Calculator size={20} />
                <span>Calcola Preventivo</span>
              </button>
            </form>
          </div>

          {/* Quote Result Section */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-green-700 rounded-lg flex items-center justify-center">
                <FileText className="text-white" size={24} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Riepilogo Preventivo
              </h2>
            </div>

            {!showQuote ? (
              <div className="flex flex-col items-center justify-center h-96 text-center">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="text-gray-400" size={48} />
                </div>
                <p className="text-gray-500 text-lg">
                  Compila il modulo e calcola il preventivo per visualizzare i dettagli
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Success Message */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start space-x-3">
                  <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                  <div>
                    <p className="text-green-800 font-medium">
                      Preventivo Calcolato con Successo!
                    </p>
                    <p className="text-green-700 text-sm mt-1">
                      Data: {quote.date}
                    </p>
                  </div>
                </div>

                {/* Material Info */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">Materiale Selezionato</h3>
                  <div className="space-y-2">
                    <p className="text-lg font-bold text-blue-600">{quote.material.name}</p>
                    <p className="text-sm text-gray-600">{quote.material.description}</p>
                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
                      {quote.material.category}
                    </span>
                  </div>
                </div>

                {/* Dimensions */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">Dimensioni</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Larghezza</p>
                      <p className="text-lg font-semibold text-gray-900">{quote.dimensions.width} m</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Lunghezza</p>
                      <p className="text-lg font-semibold text-gray-900">{quote.dimensions.length} m</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Spessore</p>
                      <p className="text-lg font-semibold text-gray-900">{quote.dimensions.thickness}</p>
                    </div>
                  </div>
                </div>

                {/* Calculations */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Dettaglio Calcoli</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                      <span className="text-gray-600">Area materiale</span>
                      <span className="font-semibold text-gray-900">{quote.area} m²</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                      <span className="text-gray-600">Perimetro guarnizione</span>
                      <span className="font-semibold text-gray-900">{quote.perimeter} m</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                      <span className="text-gray-600">Costo materiale</span>
                      <span className="font-semibold text-gray-900">€ {quote.materialCost}</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                      <span className="text-gray-600">Costo lavorazione perimetro</span>
                      <span className="font-semibold text-gray-900">€ {quote.perimeterCost}</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                      <span className="text-gray-600">Costo base</span>
                      <span className="font-semibold text-gray-900">€ {quote.baseCost}</span>
                    </div>
                    {quote.options && quote.options.length > 0 && (
                      <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                        <div className="flex-1">
                          <span className="text-gray-600 block">Opzioni aggiuntive:</span>
                          <ul className="text-xs text-gray-500 mt-1 space-y-1">
                            {quote.options.map((opt, i) => (
                              <li key={i}>• {opt}</li>
                            ))}
                          </ul>
                        </div>
                        <span className="font-semibold text-gray-900">€ {quote.additionalCosts}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                      <span className="text-gray-600">Prezzo unitario</span>
                      <span className="font-semibold text-gray-900">€ {quote.totalWithOptions || quote.totalPrice}</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                      <span className="text-gray-600">Quantità</span>
                      <span className="font-semibold text-gray-900">x {quote.quantity}</span>
                    </div>
                  </div>
                </div>

                {/* Total */}
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-6 text-white">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-blue-100 text-sm mb-1">TOTALE PREVENTIVO</p>
                      <p className="text-4xl font-bold">€ {quote.totalWithQuantity}</p>
                    </div>
                    <CheckCircle size={48} className="text-blue-200" />
                  </div>
                  <p className="text-blue-100 text-xs mt-4">
                    * IVA esclusa. Preventivo valido 30 giorni.
                  </p>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    onClick={handleDownloadQuote}
                    className="py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                    <Download size={18} />
                    <span>Scarica PDF</span>
                  </button>
                  <button
                    onClick={handleSendQuote}
                    className="py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                    <FileText size={18} />
                    <span>Invia via Email</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuotePage;
