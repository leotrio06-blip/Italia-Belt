import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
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

function App() {
  return (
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
        </Routes>
        <Footer />
        <LiveChat />
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </div>
  );
}

export default App;
