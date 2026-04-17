import React, { useState } from 'react';
import { Calendar, Tag, ArrowRight, Search } from 'lucide-react';

const BlogPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('Tutti');
  const [searchTerm, setSearchTerm] = useState('');

  const blogPosts = [
    {
      id: 1,
      title: "Guida Completa: Come Scegliere il Materiale Giusto per Guarnizioni Industriali",
      excerpt: "Una guida pratica per selezionare il materiale più adatto in base all'applicazione, temperatura, e resistenza chimica richiesta.",
      category: "Guide Tecniche",
      date: "15 Gen 2026",
      image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9157-scaled.jpg",
      readTime: "8 min"
    },
    {
      id: 2,
      title: "EPDM vs NBR: Quale Gomma per Applicazioni Industriali?",
      excerpt: "Confronto dettagliato tra gomma EPDM e NBR: caratteristiche, vantaggi e applicazioni specifiche per aiutarti nella scelta.",
      category: "Confronti Materiali",
      date: "10 Gen 2026",
      image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9161-scaled.jpg",
      readTime: "6 min"
    },
    {
      id: 3,
      title: "Guarnizioni per Uso Alimentare: Normative e Certificazioni",
      excerpt: "Tutto quello che devi sapere su materiali certificati per contatto alimentare, normative FDA e certificazioni EU.",
      category: "Normative",
      date: "5 Gen 2026",
      image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9164-scaled.jpg",
      readTime: "10 min"
    },
    {
      id: 4,
      title: "Resistenza Termica: Materiali per Alte e Basse Temperature",
      excerpt: "Analisi dei materiali più performanti per applicazioni in ambienti con temperature estreme, da -60°C a +200°C.",
      category: "Guide Tecniche",
      date: "28 Dic 2025",
      image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9142-scaled.jpg",
      readTime: "7 min"
    },
    {
      id: 5,
      title: "Lavorazioni CNC su Plastica: Tolleranze e Precisione",
      excerpt: "Come ottenere la massima precisione nelle lavorazioni CNC su materiali plastici: tecniche, tolleranze e best practices.",
      category: "Lavorazioni",
      date: "20 Dic 2025",
      image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9145-scaled.jpg",
      readTime: "9 min"
    },
    {
      id: 6,
      title: "Manutenzione Preventiva: Quando Sostituire le Guarnizioni",
      excerpt: "Segnali di usura e indicazioni pratiche per programmare la manutenzione e sostituzione delle guarnizioni industriali.",
      category: "Manutenzione",
      date: "15 Dic 2025",
      image: "https://italiabelt.it/wp-content/uploads/2025/01/IMG_9150-scaled.jpg",
      readTime: "5 min"
    }
  ];

  const categories = ['Tutti', ...new Set(blogPosts.map(post => post.category))];

  const filteredPosts = blogPosts.filter(post => {
    const matchesCategory = selectedCategory === 'Tutti' || post.category === selectedCategory;
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-gray-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-4">Blog & News Tecnici</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Guide, approfondimenti tecnici e novità dal mondo dei materiali industriali
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Cerca articoli..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-3 rounded-lg font-medium transition-all ${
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
        </div>
      </section>

      {/* Blog Posts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">Nessun articolo trovato.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
              >
                {/* Image */}
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4">
                    <span className="px-3 py-1 bg-blue-600 text-white text-xs font-semibold rounded-full">
                      {post.category}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                    <div className="flex items-center space-x-1">
                      <Calendar size={16} />
                      <span>{post.date}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Tag size={16} />
                      <span>{post.readTime}</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                    {post.title}
                  </h3>

                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {post.excerpt}
                  </p>

                  <button className="group/btn flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-semibold">
                    <span>Leggi l'articolo</span>
                    <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Newsletter CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-xl p-8 text-center text-white">
          <h2 className="text-3xl font-bold mb-3">Resta Aggiornato</h2>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            Iscriviti alla newsletter per ricevere guide tecniche, novità prodotti e consigli degli esperti
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="La tua email"
              className="flex-1 px-4 py-3 rounded-lg text-gray-900 focus:ring-2 focus:ring-white focus:outline-none"
            />
            <button className="px-6 py-3 bg-white text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transition-colors">
              Iscriviti
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BlogPage;
