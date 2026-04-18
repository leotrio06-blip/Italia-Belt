import React, { useState, useCallback } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, Clock, Ruler, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const MATERIALI = [
  { name: "Gomma PARA", shore: 65, depth: 2 },
  { name: "Gomma EPDM", shore: 70, depth: 5 },
  { name: "Gomma NBR", shore: 75, depth: 5 },
  { name: "Gomma SBR", shore: 65, depth: 5 },
  { name: "Gomma Silicone Rossa", shore: 55, depth: 7 },
  { name: "Gomma Espansa EPDM", shore: 30, depth: 10 },
  { name: "Feltro", shore: 40, depth: 8 },
  { name: "Fasit-omnia", shore: 50, depth: 7 },
  { name: "Guamotor-G", shore: 60, depth: 6 }
];

export default function CadAnalysisPage() {
  const [file, setFile] = useState(null);
  const [material, setMaterial] = useState("Gomma PARA");
  const [thickness, setThickness] = useState(5);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const file = files[0];
      const ext = file.name.split('.').pop().toLowerCase();
      if (ext === 'dxf' || ext === 'dwg') {
        setFile(file);
        setError(null);
      } else {
        setError("Formato file non supportato. Usa DXF o DWG.");
      }
    }
  }, []);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const ext = selectedFile.name.split('.').pop().toLowerCase();
      if (ext === 'dxf' || ext === 'dwg') {
        setFile(selectedFile);
        setError(null);
      } else {
        setError("Formato file non supportato. Usa DXF o DWG.");
      }
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError("Seleziona un file CAD");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('material', material);
      formData.append('thickness', thickness.toString());

      const response = await fetch(`${API_URL}/api/cad-analysis`, {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setResult(data);
      } else {
        // Messaggio specifico per DWG
        if (data.suggestion) {
          setError(
            <div>
              <p className="font-semibold mb-2">{data.error}</p>
              <p className="text-sm text-gray-600">{data.suggestion}</p>
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm font-semibold text-blue-900 mb-2">💡 Soluzione Veloce:</p>
                <ol className="text-sm text-blue-800 list-decimal list-inside space-y-1">
                  <li>Apri il file DWG in AutoCAD o LibreCAD</li>
                  <li>Vai su: File → Save As → DXF</li>
                  <li>Carica qui il file DXF - funzionerà al 100%!</li>
                </ol>
              </div>
            </div>
          );
        } else {
          setError(data.error || "Errore durante l'analisi");
        }
      }
    } catch (err) {
      setError("Errore di connessione. Riprova.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Analisi CAD
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Carica i tuoi file DWG/DXF per ottenere analisi dettagliate e tempi di lavorazione per la macchina Atom Flash Cut
          </p>
        </div>

        {/* Upload Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Carica File CAD
            </CardTitle>
            <CardDescription>
              Formati supportati: DXF (100%), DWG (limitato - max 10MB)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Info Box */}
            <Alert className="mb-6 border-blue-200 bg-blue-50">
              <FileText className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-900">
                <p className="font-semibold mb-1">📌 File DWG?</p>
                <p className="text-sm">
                  Per risultati garantiti, esporta il tuo file DWG come <strong>DXF</strong> da AutoCAD/LibreCAD prima di caricarlo. 
                  I file DXF sono supportati al 100%.
                </p>
              </AlertDescription>
            </Alert>
            <div
              className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              {file ? (
                <div className="flex flex-col items-center gap-4">
                  <FileText className="w-16 h-16 text-blue-600" />
                  <div>
                    <p className="font-semibold text-lg">{file.name}</p>
                    <p className="text-sm text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                  <Button variant="outline" onClick={() => setFile(null)}>
                    Rimuovi File
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4">
                  <Upload className="w-16 h-16 text-gray-400" />
                  <div>
                    <p className="text-lg font-semibold text-gray-700 mb-2">
                      Trascina qui il tuo file CAD
                    </p>
                    <p className="text-sm text-gray-500 mb-4">
                      oppure clicca per selezionare
                    </p>
                  </div>
                  <label>
                    <input
                      type="file"
                      className="hidden"
                      accept=".dxf,.dwg"
                      onChange={handleFileChange}
                    />
                    <Button as="span" className="cursor-pointer">
                      Seleziona File
                    </Button>
                  </label>
                </div>
              )}
            </div>

            {/* Parameters */}
            <div className="grid md:grid-cols-2 gap-6 mt-8">
              <div>
                <label className="block text-sm font-medium mb-2">Materiale</label>
                <Select value={material} onValueChange={setMaterial}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MATERIALI.map((mat) => (
                      <SelectItem key={mat.name} value={mat.name}>
                        {mat.name} (Shore {mat.shore})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Spessore (mm)</label>
                <Input
                  type="number"
                  min="1"
                  max="30"
                  value={thickness}
                  onChange={(e) => setThickness(Number(e.target.value))}
                />
              </div>
            </div>

            <Button
              className="w-full mt-6"
              size="lg"
              onClick={handleAnalyze}
              disabled={!file || loading}
            >
              {loading ? "Analisi in corso..." : "Analizza File CAD"}
            </Button>
          </CardContent>
        </Card>

        {/* Error */}
        {error && (
          <Alert variant="destructive" className="mb-8">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Warnings */}
            {result.warnings && result.warnings.length > 0 && (
              <Alert className="border-yellow-500 bg-yellow-50">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription>
                  <ul className="list-disc list-inside">
                    {result.warnings.map((warn, idx) => (
                      <li key={idx} className="text-yellow-800">{warn}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {/* Dimensions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ruler className="w-5 h-5" />
                  Dimensioni Pezzo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Larghezza</p>
                    <p className="text-2xl font-bold">{result.dimensioni.larghezza.toFixed(2)} mm</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Altezza</p>
                    <p className="text-2xl font-bold">{result.dimensioni.altezza.toFixed(2)} mm</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Perimetro Totale</p>
                    <p className="text-2xl font-bold">{result.perimetro_totale.toFixed(2)} mm</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Geometries */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  Geometrie Estratte
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Linee</p>
                    <p className="text-2xl font-bold text-blue-600">{result.conteggio_entita.linee}</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Polilinee</p>
                    <p className="text-2xl font-bold text-green-600">{result.conteggio_entita.polilinee}</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Cerchi</p>
                    <p className="text-2xl font-bold text-purple-600">{result.conteggio_entita.cerchi}</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Archi</p>
                    <p className="text-2xl font-bold text-orange-600">{result.conteggio_entita.archi}</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Spline</p>
                    <p className="text-2xl font-bold text-red-600">{result.conteggio_entita.spline}</p>
                  </div>
                  <div className="text-center p-4 bg-blue-500 rounded-lg text-white">
                    <p className="text-sm mb-1">Totale</p>
                    <p className="text-2xl font-bold">{result.conteggio_entita.totale}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Production Plan */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  Piano di Lavorazione
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Materiale</p>
                    <Badge className="text-base">{result.piano_lavorazione.materiale}</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Shore A</p>
                    <p className="text-xl font-bold">{result.piano_lavorazione.durezza_shore_a}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Spessore</p>
                    <p className="text-xl font-bold">{result.piano_lavorazione.spessore_totale_mm} mm</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Numero Passaggi</p>
                    <p className="text-xl font-bold text-blue-600">{result.piano_lavorazione.numero_passaggi}</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-semibold mb-4">Dettaglio Passaggi</h4>
                  <div className="space-y-2">
                    {result.piano_lavorazione.passaggi.map((pass) => (
                      <div key={pass.numero} className="flex items-center justify-between py-2 border-b border-gray-200 last:border-0">
                        <span className="font-medium">Passaggio {pass.numero}</span>
                        <span className="text-sm text-gray-600">
                          Profondità: {pass.profondita_mm}mm → Cumulativa: {pass.profondita_cumulativa_mm}mm
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Time Estimation */}
            <Card className="border-blue-500 bg-blue-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-900">
                  <Clock className="w-5 h-5" />
                  Tempo Stimato
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-sm text-blue-700 mb-2">Secondi</p>
                    <p className="text-3xl font-bold text-blue-900">
                      {result.piano_lavorazione.tempo_stimato_secondi.toFixed(0)}s
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-blue-700 mb-2">Minuti</p>
                    <p className="text-3xl font-bold text-blue-900">
                      {result.piano_lavorazione.tempo_stimato_minuti.toFixed(2)}m
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-blue-700 mb-2">Ore</p>
                    <p className="text-3xl font-bold text-blue-900">
                      {result.piano_lavorazione.tempo_stimato_ore.toFixed(3)}h
                    </p>
                  </div>
                </div>
                <p className="text-center text-sm text-blue-700 mt-4">
                  Velocità di taglio: {result.piano_lavorazione.velocita_taglio_mm_s} mm/s (1 cm/s)
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
