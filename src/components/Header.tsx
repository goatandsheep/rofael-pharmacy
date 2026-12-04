import { MapPin, Menu, Phone, X } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import {
  DEV_PHARMACY_LOCATION_STORAGE_KEY,
  getPharmacyConfig,
  pharmacyLocationOptions,
} from '../config/pharmacy';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const pharmacy = getPharmacyConfig(window.location.hostname);
  const developmentLocationId = import.meta.env.DEV
    ? window.localStorage.getItem(DEV_PHARMACY_LOCATION_STORAGE_KEY) ?? ''
    : '';

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Location & Hours', href: '/location' },
    { name: 'Services', href: '/services' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-white shadow-sm border-b-2 border-orange-100 sticky top-0 z-50">
      {import.meta.env.DEV && (
        <div className="bg-gray-900 text-white py-2">
          <div className="container mx-auto px-4 flex justify-center">
            <label htmlFor="dev-pharmacy-location" className="flex items-center gap-2 text-sm">
              <span>Dev location:</span>
              <select
                id="dev-pharmacy-location"
                value={developmentLocationId}
                onChange={(event) => {
                  const selectedLocationId = event.currentTarget.value;
                  if (selectedLocationId) {
                    window.localStorage.setItem(DEV_PHARMACY_LOCATION_STORAGE_KEY, selectedLocationId);
                  } else {
                    window.localStorage.removeItem(DEV_PHARMACY_LOCATION_STORAGE_KEY);
                  }
                  window.location.reload();
                }}
                className="rounded border border-gray-300 bg-white px-2 py-1 text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Use domain default</option>
                {pharmacyLocationOptions.map((option) => (
                  <option key={option.id} value={option.id}>{option.name}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}

      {/* Top contact bar */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-2">
        <div className="container mx-auto px-4 flex justify-center items-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <Phone aria-hidden="true" className="h-4 w-4" />
            <a className="font-medium" href={`tel:${pharmacy.phone.compact}`}>{pharmacy.phone.display}</a>
          </div>
          <address className="hidden sm:flex items-center space-x-2">
            <MapPin aria-hidden="true" className="h-4 w-4" />
            <a href={pharmacy.mapUrl}>
              {pharmacy.address.streetAddress}, {pharmacy.address.city}, {pharmacy.address.province}
            </a>
          </address>
        </div>
      </div>

      {/* Main header */}
      <div className="container mx-auto px-4 py-4">
        <nav aria-label="Primary navigation" className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <img
              src={`${import.meta.env.BASE_URL}images/${pharmacy.logoFile}`}
              alt={pharmacy.name}
              className="h-12 w-auto transition-transform duration-200 hover:scale-105"
              width="266"
              height="89"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={`text-gray-700 hover:text-orange-500 font-medium transition-colors duration-200 relative ${isActive(item.href)
                  ? 'text-orange-500 after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-orange-500'
                  : ''
                  }`}
              >
                {item.name}
              </Link>
            ))}
            <Link
              to="/pickup-form"
              aria-current={isActive('/pickup-form') ? 'page' : undefined}
              className={`bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-2 rounded-lg font-semibold transition-all duration-200 hover:from-orange-600 hover:to-orange-700 hover:shadow-lg transform hover:-translate-y-0.5 ${isActive('/pickup-form') ? 'shadow-lg' : ''
                }`}
            >
              Medication Pickup
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-md hover:bg-gray-100 transition-colors duration-200"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMenuOpen ? (
              <X aria-hidden="true" className="h-6 w-6 text-gray-700" />
            ) : (
              <Menu aria-hidden="true" className="h-6 w-6 text-gray-700" />
            )}
          </button>
        </nav>

        {/* Mobile Navigation */}
        <div
          id="mobile-navigation"
          hidden={!isMenuOpen}
          className="md:hidden mt-4 py-4 border-t border-gray-200"
          onKeyDown={(event) => {
            if (event.key === 'Escape' && isMenuOpen) {
              setIsMenuOpen(false);
              menuButtonRef.current?.focus();
            }
          }}
        >
          <div className="flex flex-col space-y-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                onClick={() => setIsMenuOpen(false)}
                className={`text-gray-700 hover:text-orange-500 font-medium transition-colors duration-200 py-2 ${isActive(item.href) ? 'text-orange-500' : ''
                  }`}
              >
                {item.name}
              </Link>
            ))}
            <Link
              to="/pickup-form"
              aria-current={isActive('/pickup-form') ? 'page' : undefined}
              onClick={() => setIsMenuOpen(false)}
              className={`bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 hover:from-orange-600 hover:to-orange-700 text-center ${isActive('/pickup-form') ? 'shadow-lg' : ''
                }`}
            >
              Medication Pickup
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;