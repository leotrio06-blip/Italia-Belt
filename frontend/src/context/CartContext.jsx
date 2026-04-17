import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, width, length, thickness, quantity = 1) => {
    const itemId = `${product.id}-${width}-${length}-${thickness}`;
    
    const existingItem = cartItems.find(item => item.id === itemId);
    
    if (existingItem) {
      setCartItems(cartItems.map(item =>
        item.id === itemId
          ? { ...item, quantity: item.quantity + quantity }
          : item
      ));
      toast.success('Quantità aggiornata nel carrello');
    } else {
      // Calculate price based on dimensions
      const widthM = width / 1000;
      const lengthM = length / 1000;
      const area = widthM * lengthM;
      const thicknessValue = parseFloat(thickness.replace('mm', ''));
      const thicknessMultiplier = 1 + (thicknessValue / 10);
      const price = (area * product.pricePerSqm * thicknessMultiplier + product.basePrice).toFixed(2);
      
      const newItem = {
        id: itemId,
        productId: product.id,
        name: product.name,
        image: product.image,
        category: product.category,
        width,
        length,
        thickness,
        quantity,
        price: parseFloat(price),
        area: area.toFixed(4)
      };
      
      setCartItems([...cartItems, newItem]);
      toast.success('Prodotto aggiunto al carrello!');
    }
  };

  const removeFromCart = (itemId) => {
    setCartItems(cartItems.filter(item => item.id !== itemId));
    toast.success('Prodotto rimosso dal carrello');
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(itemId);
      return;
    }
    
    setCartItems(cartItems.map(item =>
      item.id === itemId ? { ...item, quantity: newQuantity } : item
    ));
  };

  const clearCart = () => {
    setCartItems([]);
    toast.success('Carrello svuotato');
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
