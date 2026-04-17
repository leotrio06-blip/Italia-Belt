import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Package, Truck, Mail, Phone, Download } from 'lucide-react';

const OrderConfirmationPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    // Load order from localStorage
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const foundOrder = orders.find(o => o.orderId === orderId);
    setOrder(foundOrder);
  }, [orderId]);

  if (!order) {
    return (
      <div className="min-h-screen pt-20 bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <p className="text-gray-600">Caricamento ordine...</p>
      </div>
    );
  }

  const orderDate = new Date(order.date).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Success Message */}
        <div className="text-center mb-12">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={56} className="text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Ordine Confermato!</h1>
          <p className="text-xl text-gray-600 mb-2">Grazie per il tuo acquisto</p>
          <p className="text-gray-500">
            Ordine #{order.orderId}
          </p>
        </div>

        {/* Order Details */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Dettagli Ordine</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Informazioni Spedizione</h3>
              <div className="text-gray-600 space-y-1">
                <p className="font-medium text-gray-900">
                  {order.shipping.firstName} {order.shipping.lastName}
                </p>
                <p>{order.shipping.address}</p>
                <p>{order.shipping.postalCode} {order.shipping.city} ({order.shipping.province})</p>
                <p className="pt-2 flex items-center space-x-2">
                  <Mail size={16} />
                  <span>{order.shipping.email}</span>
                </p>
                <p className="flex items-center space-x-2">
                  <Phone size={16} />
                  <span>{order.shipping.phone}</span>
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Metodo di Pagamento</h3>
              <div className="text-gray-600">
                <p className="font-medium text-gray-900">
                  {order.payment.method === 'card' && 'Carta di Credito/Debito'}
                  {order.payment.method === 'paypal' && 'PayPal'}
                  {order.payment.method === 'bank' && 'Bonifico Bancario'}
                </p>
                <p className="text-2xl font-bold text-blue-600 mt-2">
                  € {order.payment.total}
                </p>
              </div>
            </div>
          </div>

          {/* Products */}
          <div className="border-t border-gray-200 pt-6">
            <h3 className="font-semibold text-gray-900 mb-4">Prodotti Ordinati</h3>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-500">{item.category}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {item.width}mm × {item.length}mm • Spessore: {item.thickness}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Qtà: {item.quantity}</p>
                    <p className="font-bold text-gray-900">€ {(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-blue-50 rounded-2xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Prossimi Passi</h2>
          <div className="space-y-4">
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Mail className="text-white" size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Conferma via Email</h3>
                <p className="text-gray-600 text-sm">
                  Riceverai una conferma dell'ordine all'indirizzo {order.shipping.email}
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Package className="text-white" size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Preparazione</h3>
                <p className="text-gray-600 text-sm">
                  Il tuo ordine verrà preparato e lavorato secondo le specifiche richieste
                </p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Truck className="text-white" size={20} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Spedizione</h3>
                <p className="text-gray-600 text-sm">
                  Riceverai il tracking della spedizione via email. Tempi: 3-7 giorni lavorativi
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => window.print()}
            className="flex-1 py-4 bg-white border-2 border-blue-600 text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center space-x-2"
          >
            <Download size={20} />
            <span>Stampa Conferma</span>
          </button>
          <Link
            to="/prodotti"
            className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-center transition-colors"
          >
            Continua gli Acquisti
          </Link>
        </div>

        {/* Support */}
        <div className="mt-8 text-center text-gray-600">
          <p className="mb-2">Hai domande sull'ordine?</p>
          <div className="flex items-center justify-center space-x-6">
            <a href="tel:0432573811" className="text-blue-600 hover:text-blue-700 font-medium">
              📞 0432 573811
            </a>
            <a href="mailto:info@italiabelt.it" className="text-blue-600 hover:text-blue-700 font-medium">
              ✉️ info@italiabelt.it
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
