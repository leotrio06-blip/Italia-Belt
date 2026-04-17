import React, { useState, useEffect } from 'react';
import { MessageCircle, X, Send, Minimize2 } from 'lucide-react';

const LiveChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Ciao! 👋 Benvenuto su Italia Belt. Come possiamo aiutarti oggi?",
      sender: "bot",
      time: new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');

  const quickReplies = [
    "Info materiali",
    "Tempi di consegna",
    "Preventivo personalizzato",
    "Assistenza tecnica"
  ];

  const handleSendMessage = (text = inputMessage) => {
    if (!text.trim()) return;

    const newMessage = {
      id: messages.length + 1,
      text: text,
      sender: "user",
      time: new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages([...messages, newMessage]);
    setInputMessage('');

    // Simulate bot response
    setTimeout(() => {
      const botResponse = {
        id: messages.length + 2,
        text: getBotResponse(text),
        sender: "bot",
        time: new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botResponse]);
    }, 1000);
  };

  const getBotResponse = (userMessage) => {
    const msg = userMessage.toLowerCase();
    
    if (msg.includes('materiale') || msg.includes('gomma') || msg.includes('info materiali')) {
      return "Offriamo una vasta gamma di materiali: Gomma PARA, EPDM, NBR, SBR, Silicone e molto altro. Puoi vedere tutti i materiali nella sezione Prodotti o Confronta Materiali. Hai bisogno di aiuto per scegliere?";
    } else if (msg.includes('preventivo')) {
      return "Puoi richiedere un preventivo automatico nella sezione Preventivo. Ti basterà inserire le dimensioni e scegliere il materiale. Oppure posso farti contattare da un nostro tecnico!";
    } else if (msg.includes('consegna') || msg.includes('tempo') || msg.includes('tempi di consegna')) {
      return "I nostri tempi di consegna sono: 3-4 giorni per materiali a stock, 5-7 giorni per lavorazioni personalizzate. Spedizione gratuita sopra €100!";
    } else if (msg.includes('assistenza') || msg.includes('tecnica') || msg.includes('assistenza tecnica')) {
      return "Il nostro team tecnico è disponibile al 0432 573811 dal lunedì al venerdì 8:00-12:00 / 14:00-18:00, oppure scrivi a info@italiabelt.it";
    } else if (msg.includes('prezzo') || msg.includes('costo')) {
      return "I prezzi variano in base al materiale e alle dimensioni. Usa il nostro calcolatore automatico nella sezione Preventivo per un prezzo istantaneo!";
    } else {
      return "Grazie per il tuo messaggio! Un nostro operatore ti risponderà al più presto. Nel frattempo puoi: 📞 Chiamarci al 0432 573811 📧 Scriverci a info@italiabelt.it";
    }
  };

  const handleQuickReply = (reply) => {
    handleSendMessage(reply);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 group"
      >
        <MessageCircle size={28} className="group-hover:scale-110 transition-transform" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse" />
      </button>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 z-50 transition-all duration-300 ${isMinimized ? 'w-80' : 'w-96'}`}>
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col" style={{ height: isMinimized ? '60px' : '600px' }}>
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <MessageCircle size={20} />
            </div>
            <div>
              <h3 className="font-bold">Italia Belt</h3>
              <p className="text-xs text-blue-100">Assistenza Online</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <Minimize2 size={18} />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {!isMinimized && (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      message.sender === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white text-gray-800 rounded-bl-none shadow-md'
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                    <p
                      className={`text-xs mt-1 ${
                        message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                      }`}
                    >
                      {message.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Replies */}
            {messages.length <= 2 && (
              <div className="px-4 py-2 bg-gray-50 border-t border-gray-200">
                <p className="text-xs text-gray-500 mb-2">Risposte rapide:</p>
                <div className="flex flex-wrap gap-2">
                  {quickReplies.map((reply, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickReply(reply)}
                      className="px-3 py-1.5 bg-white hover:bg-blue-50 border border-gray-300 text-gray-700 text-xs rounded-full transition-colors"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="p-4 bg-white border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Scrivi un messaggio..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
                <button
                  onClick={() => handleSendMessage()}
                  className="w-12 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center transition-colors flex-shrink-0"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LiveChat;
