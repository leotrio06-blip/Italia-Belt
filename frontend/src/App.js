import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { CartProvider } from "./context/CartContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LiveChat from "./components/LiveChat";
import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import QuotePage from "./pages/QuotePage";
import GalleryPage from "./pages/GalleryPage";
import ContactPage from "./pages/ContactPage";
import FAQPage from "./pages/FAQPage";
import ComparePage from "./pages/ComparePage";
import BlogPage from "./pages/BlogPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import CadAnalysisPage from "./pages/CadAnalysisPage";

function App() {
  return (
    <CartProvider>
      <div className="App">
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/prodotti" element={<ProductsPage />} />
            <Route path="/preventivo" element={<QuotePage />} />
            <Route path="/galleria" element={<GalleryPage />} />
            <Route path="/contatti" element={<ContactPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/confronta" element={<ComparePage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/carrello" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/order-confirmation/:orderId" element={<OrderConfirmationPage />} />
            <Route path="/analisi-cad" element={<CadAnalysisPage />} />
          </Routes>
          <Footer />
          <LiveChat />
          <Toaster position="top-right" richColors />
        </BrowserRouter>
      </div>
    </CartProvider>
  );
}

export default App;
