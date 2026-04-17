import React, { useState } from 'react';
import { materials } from '../data/mock';
import { Search, Filter, CheckCircle, ShoppingCart, Download } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { toast } from 'sonner';

const ProductsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tutti');
  const { addToCart } = useCart();
  
  // Quick buy configuration
  const [quickBuyConfig, setQuickBuyConfig] = useState({});

  const categories = ['Tutti', ...new Set(materials.map((m) => m.category))];

  const filteredMaterials = materials.filter((material) => {
    const matchesSearch = material.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Tutti' || material.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleQuickBuy = (material) => {
    const config = quickBuyConfig[material.id] || {
      width: '500',
      length: '1000',
      thickness: material.thicknessOptions[0],
      quantity: 1
    };

    if (!config.width || !config.length || !config.thickness) {
      toast.error('Inserisci le dimensioni del prodotto');
      return;
    }

    addToCart(material, parseFloat(config.width), parseFloat(config.length), config.thickness, config.quantity);
  };

  const updateQuickBuyConfig = (materialId, field, value) => {
    setQuickBuyConfig(prev => ({
      ...prev,
      [materialId]: {
        ...(prev[materialId] || { width: '500', length: '1000', thickness: materials.find(m => m.id === materialId).thicknessOptions[0], quantity: 1 }),
        [field]: value
      }
    }));
  };

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-gray-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-4">I Nostri Prodotti</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Scopri la nostra vasta gamma di materiali per ogni esigenza industriale
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Cerca materiale..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredMaterials.map((material) => (
            <div
              key={material.id}
              className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
            >
              {/* Image */}
              <div className="relative h-56 overflow-hidden">
                <img
                  src={material.image}
                  alt={material.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-gray-900 text-xs font-semibold rounded-full">
                    {material.category}
                  </span>
                </div>
                <div className="absolute bottom-4 left-4">
                  <h3 className="text-2xl font-bold text-white mb-1">
                    {material.name}
                  </h3>
                  <p className="text-blue-300 font-semibold text-sm">
                    {material.priceRange}
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                  {material.description}
                </p>

                {/* Features */}
                <div className="space-y-2 mb-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Caratteristiche:
                  </p>
                  {material.features.slice(0, 3).map((feature, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Thickness Options */}
                <div className="pt-4 border-t border-gray-100">
                  <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                    Spessori Disponibili:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {material.thicknessOptions.map((thickness) => (
                      <span
                        key={thickness}
                        className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md font-medium"
                      >
                        {thickness}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Technical Sheet Download */}
                {material.technicalSheet && (
                  <div className="pt-4 border-t border-gray-100 mt-4">
                    <a
                      href={material.technicalSheet}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center space-x-2 w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium rounded-lg transition-colors text-sm"
                    >
                      <Download size={16} />
                      <span>Scarica Scheda Tecnica</span>
                    </a>
                  </div>
                )}

                {/* Quick Buy Configuration */}
                <div className="pt-4 border-t border-gray-100 mt-4">
                  <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider">
                    Acquisto Rapido:
                  </p>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <input
                      type="number"
                      placeholder="Larghezza (mm)"
                      value={quickBuyConfig[material.id]?.width || '500'}
                      onChange={(e) => updateQuickBuyConfig(material.id, 'width', e.target.value)}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <input
                      type="number"
                      placeholder="Lunghezza (mm)"
                      value={quickBuyConfig[material.id]?.length || '1000'}
                      onChange={(e) => updateQuickBuyConfig(material.id, 'length', e.target.value)}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <select
                    value={quickBuyConfig[material.id]?.thickness || material.thicknessOptions[0]}
                    onChange={(e) => updateQuickBuyConfig(material.id, 'thickness', e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {material.thicknessOptions.map((thickness) => (
                      <option key={thickness} value={thickness}>
                        Spessore: {thickness}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleQuickBuy(material)}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 shadow-md hover:shadow-lg"
                  >
                    <ShoppingCart size={18} />
                    <span>Aggiungi al Carrello</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredMaterials.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">
              Nessun prodotto trovato con i criteri selezionati.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default ProductsPage;
