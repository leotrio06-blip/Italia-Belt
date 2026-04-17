import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

const FAQPage = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqCategories = [
    {
      category: "Materiali e Prodotti",
      questions: [
        {
          q: "Quale materiale scegliere per applicazioni con contatto alimentare?",
          a: "Per applicazioni alimentari consigliamo la Gomma Silicone Rossa, certificata per uso alimentare. Resiste alle alte temperature, è elastica e non invecchia nel tempo. Ideale per guarnizioni in macchinari alimentari."
        },
        {
          q: "Qual è la differenza tra gomma compatta e gomma espansa?",
          a: "La gomma compatta ha una struttura densa e solida, ideale per applicazioni che richiedono resistenza meccanica e tenuta. La gomma espansa è più leggera, morbida e flessibile, perfetta per isolamenti e applicazioni che richiedono comprimibilità."
        },
        {
          q: "Quali materiali resistono meglio agli agenti atmosferici?",
          a: "La Gomma EPDM è particolarmente resistente agli agenti atmosferici, raggi UV e ozono. È la scelta ideale per applicazioni all'aperto che richiedono durata nel tempo e mantengono elasticità anche dopo anni di esposizione."
        },
        {
          q: "Per applicazioni con oli e idrocarburi quale materiale consigliate?",
          a: "La Gomma NBR (Nitrile) è specificamente progettata per resistere agli oli, grassi e idrocarburi. È la scelta standard per guarnizioni su macchinari industriali, motori e sistemi idraulici."
        }
      ]
    },
    {
      category: "Ordini e Preventivi",
      questions: [
        {
          q: "Come funziona il sistema di preventivazione automatica?",
          a: "Il nostro sistema calcola automaticamente il preventivo basandosi sull'area del materiale necessario (larghezza × lunghezza), il perimetro della guarnizione da lavorare e lo spessore scelto. Riceverete immediatamente il prezzo totale."
        },
        {
          q: "Qual è l'ordine minimo?",
          a: "Non abbiamo ordini minimi. Possiamo fornire anche singoli pezzi personalizzati. I prezzi sono ottimizzati per quantità crescenti."
        },
        {
          q: "Il preventivo è vincolante?",
          a: "I preventivi online sono validi per 30 giorni dalla data di emissione. Per ordini confermati, il prezzo viene bloccato al momento dell'ordine."
        },
        {
          q: "Posso modificare un preventivo già richiesto?",
          a: "Sì, puoi richiedere un nuovo preventivo con le modifiche desiderate. Se hai salvato il preventivo precedente nella sezione 'Storico', puoi usarlo come base."
        }
      ]
    },
    {
      category: "Lavorazioni e Personalizzazioni",
      questions: [
        {
          q: "Che tipo di lavorazioni personalizzate offrite?",
          a: "Offriamo taglio su misura (rettangolare e sagomato), foratura, adesivizzazione, lavorazioni CNC di precisione e produzione di guarnizioni da disegno tecnico."
        },
        {
          q: "Quali formati di disegno tecnico accettate?",
          a: "Accettiamo PDF, DWG, DXF e immagini (JPG, PNG). Per lavorazioni complesse, preferibilmente file CAD con quotature precise."
        },
        {
          q: "Quali sono le tolleranze standard?",
          a: "Le tolleranze standard sono ±0.5mm per dimensioni lineari e ±0.2mm per spessore. Per tolleranze più strette, contattateci per una valutazione specifica."
        },
        {
          q: "Posso richiedere forme non rettangolari?",
          a: "Sì, realizziamo qualsiasi forma: circolari, anelli, forme complesse da disegno. Caricate il vostro disegno tecnico nel form preventivo e vi risponderemo con un preventivo personalizzato."
        }
      ]
    },
    {
      category: "Spedizioni e Consegne",
      questions: [
        {
          q: "Quali sono i tempi di consegna standard?",
          a: "Per materiali a stock: 3-4 giorni lavorativi. Per lavorazioni personalizzate: 5-7 giorni lavorativi. Disponibile servizio express su richiesta."
        },
        {
          q: "Spedite in tutta Italia?",
          a: "Sì, spediamo in tutta Italia. Spedizione gratuita per ordini superiori a €100. Per ordini internazionali, contattateci."
        },
        {
          q: "Posso ritirare l'ordine di persona?",
          a: "Sì, è possibile ritirare presso la nostra sede a Feletto Umberto (UD) previo appuntamento durante gli orari di apertura."
        },
        {
          q: "Come posso tracciare il mio ordine?",
          a: "Una volta spedito l'ordine, riceverai via email il numero di tracking del corriere per seguire la spedizione in tempo reale."
        }
      ]
    },
    {
      category: "Assistenza Tecnica",
      questions: [
        {
          q: "Offrite consulenza per la scelta del materiale?",
          a: "Sì, il nostro team tecnico è disponibile per consigliarvi il materiale più adatto alla vostra applicazione. Contattateci per email o telefono."
        },
        {
          q: "Fornite certificazioni dei materiali?",
          a: "Sì, forniamo schede tecniche e certificazioni per tutti i nostri materiali. Sono scaricabili dalla pagina prodotto o su richiesta."
        },
        {
          q: "Posso richiedere campioni prima di ordinare?",
          a: "Sì, possiamo fornire campioni di materiale per test. Contattateci specificando il materiale e l'applicazione prevista."
        },
        {
          q: "Come posso contattare l'assistenza?",
          a: "Siamo disponibili via telefono (0432 573811) dal lunedì al venerdì 8:00-12:00 / 14:00-18:00, oppure via email (info@italiabelt.it) o tramite la live chat sul sito."
        }
      ]
    }
  ];

  const toggleQuestion = (categoryIndex, questionIndex) => {
    const index = `${categoryIndex}-${questionIndex}`;
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-gray-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <HelpCircle size={48} className="text-blue-300" />
              </div>
            </div>
            <h1 className="text-5xl font-bold mb-4">Domande Frequenti</h1>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Trova risposte rapide alle domande più comuni su materiali, ordini e lavorazioni
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="space-y-8">
          {faqCategories.map((category, categoryIndex) => (
            <div key={categoryIndex} className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                <h2 className="text-2xl font-bold text-white">{category.category}</h2>
              </div>
              <div className="divide-y divide-gray-200">
                {category.questions.map((item, questionIndex) => {
                  const index = `${categoryIndex}-${questionIndex}`;
                  const isOpen = openIndex === index;
                  
                  return (
                    <div key={questionIndex} className="transition-all duration-200">
                      <button
                        onClick={() => toggleQuestion(categoryIndex, questionIndex)}
                        className="w-full px-6 py-5 flex items-center justify-between hover:bg-gray-50 transition-colors text-left"
                      >
                        <span className="font-semibold text-gray-900 pr-8 text-lg">
                          {item.q}
                        </span>
                        {isOpen ? (
                          <ChevronUp className="flex-shrink-0 text-blue-600" size={24} />
                        ) : (
                          <ChevronDown className="flex-shrink-0 text-gray-400" size={24} />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-5 pt-2">
                          <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-600">
                            <p className="text-gray-700 leading-relaxed">{item.a}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-xl p-8 text-center text-white">
          <h3 className="text-2xl font-bold mb-3">Non hai trovato la risposta?</h3>
          <p className="text-blue-100 mb-6">
            Il nostro team è pronto ad aiutarti con qualsiasi domanda
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:0432573811"
              className="px-6 py-3 bg-white text-blue-700 font-semibold rounded-lg hover:bg-blue-50 transition-colors"
            >
              Chiamaci: 0432 573811
            </a>
            <a
              href="mailto:info@italiabelt.it"
              className="px-6 py-3 bg-blue-800 hover:bg-blue-900 text-white font-semibold rounded-lg transition-colors"
            >
              Scrivici via Email
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FAQPage;
