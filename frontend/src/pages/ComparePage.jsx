import React, { useState } from 'react';
import { Check, X, Info } from 'lucide-react';

const ComparePage = () => {
  const [selectedCategory, setSelectedCategory] = useState('Tutti');

  const materials = [
    {
      name: "Gomma PARA",
      category: "Gomma Compatta",
      tempMin: "-30°C",
      tempMax: "+70°C",
      resistenzaOli: "Media",
      resistenzaChimica: "Bassa",
      resistenzaAtmosferica: "Bassa",
      elasticita: "Eccellente",
      abrasione: "Ottima",
      applicazioni: ["Guarnizioni generiche", "Antivibranti", "Tappeti"],
      priceRange: "€€",
      durezza: "60-70 Shore A"
    },
    {
      name: "Gomma EPDM",
      category: "Gomma Compatta",
      tempMin: "-40°C",
      tempMax: "+130°C",
      resistenzaOli: "Bassa",
      resistenzaChimica: "Buona",
      resistenzaAtmosferica: "Eccellente",
      elasticita: "Ottima",
      abrasione: "Buona",
      applicazioni: ["Esterni", "Guarnizioni atmosferiche", "Isolamento"],
      priceRange: "€€",
      durezza: "60-80 Shore A"
    },
    {
      name: "Gomma NBR",
      category: "Gomma Compatta",
      tempMin: "-30°C",
      tempMax: "+100°C",
      resistenzaOli: "Eccellente",
      resistenzaChimica: "Buona",
      resistenzaAtmosferica: "Media",
      elasticita: "Buona",
      abrasione: "Ottima",
      applicazioni: ["Oleodinamica", "Guarnizioni motori", "Banchi lavoro"],
      priceRange: "€€",
      durezza: "70-80 Shore A"
    },
    {
      name: "Gomma SBR",
      category: "Gomma Compatta",
      tempMin: "-30°C",
      tempMax: "+80°C",
      resistenzaOli: "Bassa",
      resistenzaChimica: "Bassa",
      resistenzaAtmosferica: "Media",
      elasticita: "Buona",
      abrasione: "Buona",
      applicazioni: ["Uso generale", "Tappeti", "Protezioni"],
      priceRange: "€",
      durezza: "60-70 Shore A"
    },
    {
      name: "Gomma Silicone",
      category: "Gomma Compatta",
      tempMin: "-60°C",
      tempMax: "+200°C",
      resistenzaOli: "Media",
      resistenzaChimica: "Buona",
      resistenzaAtmosferica: "Eccellente",
      elasticita: "Eccellente",
      abrasione: "Media",
      applicazioni: ["Alimentare", "Alte temperature", "Medicale"],
      priceRange: "€€€",
      durezza: "40-70 Shore A"
    },
    {
      name: "Gomma Espansa EPDM",
      category: "Gomma Espansa",
      tempMin: "-40°C",
      tempMax: "+100°C",
      resistenzaOli: "Bassa",
      resistenzaChimica: "Buona",
      resistenzaAtmosferica: "Eccellente",
      elasticita: "Eccellente",
      abrasione: "Bassa",
      applicazioni: ["Isolamento", "Tenuta finestre", "Anti-vibrazione"],
      priceRange: "€",
      durezza: "20-40 Shore A"
    }
  ];

  const categories = ['Tutti', ...new Set(materials.map(m => m.category))];

  const filteredMaterials = selectedCategory === 'Tutti' 
    ? materials 
    : materials.filter(m => m.category === selectedCategory);

  const ResistanceIndicator = ({ level }) => {
    const colors = {
      'Eccellente': 'bg-green-500',
      'Ottima': 'bg-green-400',
      'Buona': 'bg-blue-400',
      'Media': 'bg-yellow-400',
      'Bassa': 'bg-red-400'
    };
    
    return (
      <div className="flex items-center space-x-2">
        <div className={`w-3 h-3 rounded-full ${colors[level]}`} />
        <span className="text-sm font-medium text-gray-700">{level}</span>
      </div>
    );
  };

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-gray-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-4">Confronta Materiali</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Trova il materiale perfetto per la tua applicazione confrontando caratteristiche tecniche e prestazioni
            </p>
          </div>
        </div>
      </section>

      {/* Filter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  selectedCategory === category
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                  <th className="px-6 py-4 text-left font-semibold">Materiale</th>
                  <th className="px-6 py-4 text-left font-semibold">Range Temperatura</th>
                  <th className="px-6 py-4 text-left font-semibold">Resistenza Oli</th>
                  <th className="px-6 py-4 text-left font-semibold">Resistenza Chimica</th>
                  <th className="px-6 py-4 text-left font-semibold">Resistenza Atmosferica</th>
                  <th className="px-6 py-4 text-left font-semibold">Elasticità</th>
                  <th className="px-6 py-4 text-left font-semibold">Durezza</th>
                  <th className="px-6 py-4 text-left font-semibold">Prezzo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredMaterials.map((material, index) => (
                  <tr key={index} className="hover:bg-blue-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-gray-900">{material.name}</p>
                        <p className="text-sm text-gray-500">{material.category}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="font-medium text-gray-900">{material.tempMin}</p>
                        <p className="text-gray-600">a {material.tempMax}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <ResistanceIndicator level={material.resistenzaOli} />
                    </td>
                    <td className="px-6 py-4">
                      <ResistanceIndicator level={material.resistenzaChimica} />
                    </td>
                    <td className="px-6 py-4">
                      <ResistanceIndicator level={material.resistenzaAtmosferica} />
                    </td>
                    <td className="px-6 py-4">
                      <ResistanceIndicator level={material.elasticita} />
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-700">{material.durezza}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-lg font-bold text-blue-600">{material.priceRange}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Applications Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMaterials.map((material, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
              <h3 className="text-xl font-bold text-gray-900 mb-3">{material.name}</h3>
              <div className="mb-4">
                <p className="text-sm font-semibold text-gray-500 mb-2">APPLICAZIONI CONSIGLIATE:</p>
                <ul className="space-y-2">
                  {material.applicazioni.map((app, i) => (
                    <li key={i} className="flex items-start space-x-2">
                      <Check size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{app}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t border-gray-200">
                <a
                  href="/preventivo"
                  className="block w-full text-center py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Richiedi Preventivo
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-12 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <div className="flex items-start space-x-3">
            <Info className="text-blue-600 flex-shrink-0 mt-1" size={24} />
            <div>
              <h3 className="font-bold text-gray-900 mb-2">Legenda Resistenze</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-sm text-gray-700">Eccellente</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                  <span className="text-sm text-gray-700">Ottima</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-blue-400" />
                  <span className="text-sm text-gray-700">Buona</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <span className="text-sm text-gray-700">Media</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <span className="text-sm text-gray-700">Bassa</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ComparePage;
