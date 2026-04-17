import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { companyInfo } from '../data/mock';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">IB</span>
              </div>
              <div>
                <h3 className="font-bold text-lg">{companyInfo.name}</h3>
                <p className="text-xs text-gray-400">Plastica & Gomma</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Soluzioni su misura per l'industria con qualità e affidabilità.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Link Rapidi</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-400 hover:text-blue-400 transition-colors text-sm">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/prodotti" className="text-gray-400 hover:text-blue-400 transition-colors text-sm">
                  Prodotti
                </Link>
              </li>
              <li>
                <Link to="/preventivo" className="text-gray-400 hover:text-blue-400 transition-colors text-sm">
                  Preventivo
                </Link>
              </li>
              <li>
                <Link to="/galleria" className="text-gray-400 hover:text-blue-400 transition-colors text-sm">
                  Galleria
                </Link>
              </li>
              <li>
                <Link to="/contatti" className="text-gray-400 hover:text-blue-400 transition-colors text-sm">
                  Contatti
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Contatti</h4>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3">
                <MapPin size={18} className="text-blue-400 mt-1 flex-shrink-0" />
                <span className="text-gray-400 text-sm">{companyInfo.address}</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone size={18} className="text-blue-400 flex-shrink-0" />
                <a href={`tel:${companyInfo.phone}`} className="text-gray-400 hover:text-blue-400 transition-colors text-sm">
                  {companyInfo.phone}
                </a>
              </li>
              <li className="flex items-center space-x-3">
                <Mail size={18} className="text-blue-400 flex-shrink-0" />
                <a href={`mailto:${companyInfo.email}`} className="text-gray-400 hover:text-blue-400 transition-colors text-sm">
                  {companyInfo.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Opening Hours */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Orari di Apertura</h4>
            <ul className="space-y-2">
              <li className="flex items-start space-x-3">
                <Clock size={18} className="text-blue-400 mt-1 flex-shrink-0" />
                <div className="text-sm">
                  <p className="text-gray-400">{companyInfo.hours.weekdays}</p>
                  <p className="text-gray-500 mt-1">{companyInfo.hours.saturday}</p>
                  <p className="text-gray-500">{companyInfo.hours.sunday}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 pt-8 mt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} {companyInfo.name}. Tutti i diritti riservati.
            </p>
            <p className="text-gray-500 text-sm">
              P.IVA: {companyInfo.piva}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
