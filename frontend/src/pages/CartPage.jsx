import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';

const CartPage = () => {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();

  const shipping = cartItems.length > 0 ? (getCartTotal() >= 100 ? 0 : 15) : 0;
  const tax = getCartTotal() * 0.22; // IVA 22%
  const total = getCartTotal() + shipping + tax;

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen pt-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center py-16">
            <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag size={64} className="text-gray-400" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Il tuo carrello è vuoto</h2>
            <p className="text-gray-600 mb-8">Aggiungi prodotti al carrello per procedere con l'acquisto</p>
            <Link
              to="/prodotti"
              className="inline-flex items-center space-x-2 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
            >
              <span>Scopri i Prodotti</span>
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Header */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-2">Carrello</h1>
          <p className="text-blue-100">{cartItems.length} {cartItems.length === 1 ? 'prodotto' : 'prodotti'} nel carrello</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div key={item.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-center space-x-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-500">{item.category}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-sm text-gray-600">
                      <span className="px-2 py-1 bg-gray-100 rounded">
                        {item.width}mm × {item.length}mm
                      </span>
                      <span className="px-2 py-1 bg-gray-100 rounded">
                        Spessore: {item.thickness}
                      </span>
                      <span className="px-2 py-1 bg-gray-100 rounded">
                        Area: {item.area} m²
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-4">
                    <p className="text-xl font-bold text-blue-600">
                      € {(item.price * item.quantity).toFixed(2)}
                    </p>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="w-12 text-center font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-600 hover:text-red-700 flex items-center space-x-1 text-sm"
                    >
                      <Trash2 size={16} />
                      <span>Rimuovi</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <button
              onClick={clearCart}
              className="w-full py-3 text-red-600 hover:text-red-700 font-medium transition-colors"
            >
              Svuota Carrello
            </button>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-24">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Riepilogo Ordine</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotale</span>
                  <span className="font-semibold">€ {getCartTotal().toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between text-gray-700">
                  <span>Spedizione</span>
                  <span className="font-semibold">
                    {shipping === 0 ? (
                      <span className="text-green-600">GRATIS</span>
                    ) : (
                      `€ ${shipping.toFixed(2)}`
                    )}
                  </span>
                </div>

                {getCartTotal() < 100 && getCartTotal() > 0 && (
                  <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                    Aggiungi € {(100 - getCartTotal()).toFixed(2)} per la spedizione gratuita!
                  </div>
                )}
                
                <div className="flex justify-between text-gray-700">
                  <span>IVA (22%)</span>
                  <span className="font-semibold">€ {tax.toFixed(2)}</span>
                </div>
                
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex justify-between text-xl font-bold text-gray-900">
                    <span>Totale</span>
                    <span className="text-blue-600">€ {total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <Link
                to="/checkout"
                className="block w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-lg text-center shadow-lg hover:shadow-xl transition-all duration-300 mb-3"
              >
                Procedi al Checkout
              </Link>

              <Link
                to="/prodotti"
                className="block w-full py-3 text-center text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                Continua gli Acquisti
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
