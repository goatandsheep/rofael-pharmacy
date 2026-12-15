import { ChevronDown, ExternalLink, MapPin, Menu, Phone, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { diabetesSuppliesUrl, seniorFundingFormUrl } from '../config/forms';
import {
  DEV_PHARMACY_LOCATION_STORAGE_KEY,
  getPharmacyConfig,
  pharmacyLocationOptions,
} from '../config/pharmacy';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFormsOpen, setIsFormsOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const formsContainerRef = useRef<HTMLElement>(null);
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
  const isFormsActive = ['/forms', '/pickup-form', '/prescription-transfer'].includes(location.pathname);
  const closeMobileMenu = () => {
    setIsMenuOpen(false);
    setIsFormsOpen(false);
  };

  useEffect(() => {
    if (!isFormsOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!formsContainerRef.current?.contains(event.target as Node)) {
        setIsFormsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsFormsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFormsOpen]);

  return (
    <header ref={formsContainerRef} className="bg-white shadow-sm border-b-2 border-orange-100 sticky top-0 z-50">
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
            <div className="relative">
              <button
                type="button"
                aria-expanded={isFormsOpen}
                aria-controls="desktop-forms-menu"
                aria-haspopup="true"
                aria-current={isFormsActive ? 'page' : undefined}
                onClick={() => setIsFormsOpen(!isFormsOpen)}
                className={`flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-2 font-semibold text-white transition-all duration-200 hover:from-orange-600 hover:to-orange-700 hover:shadow-lg hover:-translate-y-0.5 ${isFormsActive ? 'shadow-lg' : ''}`}
              >
                Forms & Resources
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 transition-transform ${isFormsOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <div
                id="desktop-forms-menu"
                hidden={!isFormsOpen}
                className="absolute right-0 top-full z-50 mt-3 w-80 rounded-xl border border-gray-200 bg-white p-3 shadow-xl"
              >
                <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Patient Forms
                </p>
                <Link
                  to="/pickup-form"
                  onClick={() => setIsFormsOpen(false)}
                  className="block rounded-lg px-3 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-700"
                >
                  <span className="block font-semibold">Medication Pickup</span>
                  <span className="mt-1 block text-sm text-gray-500">Schedule a prescription pickup</span>
                </Link>
                <Link
                  to="/prescription-transfer"
                  onClick={() => setIsFormsOpen(false)}
                  className="block rounded-lg px-3 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-700"
                >
                  <span className="block font-semibold">Prescription Transfer</span>
                  <span className="mt-1 block text-sm text-gray-500">Transfer a prescription to our pharmacy</span>
                </Link>

                <div className="my-2 border-t border-gray-200" />
                <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Resources
                </p>
                <a
                  href={seniorFundingFormUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsFormsOpen(false)}
                  className="block rounded-lg px-3 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-700"
                >
                  <span className="flex items-center gap-2 font-semibold">
                    Senior Funding Application
                    <ExternalLink aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <span className="mt-1 block text-sm text-gray-500">
                    Ontario Drug Benefit co-payment application
                    <span className="sr-only"> Opens an external website</span>
                  </span>
                </a>
                <a
                  href={diabetesSuppliesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsFormsOpen(false)}
                  className="block rounded-lg px-3 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-700"
                >
                  <span className="flex items-center gap-2 font-semibold">
                    Free Syringes & Needles
                    <ExternalLink aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <span className="mt-1 block text-sm text-gray-500">
                    Diabetes supplies support for seniors
                    <span className="sr-only"> Opens an external website</span>
                  </span>
                </a>

                <div className="mt-2 border-t border-gray-200 pt-2">
                  <Link
                    to="/forms"
                    onClick={() => setIsFormsOpen(false)}
                    className="block rounded-lg px-3 py-3 text-center font-semibold text-orange-700 hover:bg-orange-50"
                  >
                    View all forms & resources
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => {
              setIsMenuOpen(!isMenuOpen);
              setIsFormsOpen(false);
            }}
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
              closeMobileMenu();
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
                onClick={closeMobileMenu}
                className={`text-gray-700 hover:text-orange-500 font-medium transition-colors duration-200 py-2 ${isActive(item.href) ? 'text-orange-500' : ''
                  }`}
              >
                {item.name}
              </Link>
            ))}
            <div>
              <button
                type="button"
                aria-expanded={isFormsOpen}
                aria-controls="mobile-forms-menu"
                aria-haspopup="true"
                onClick={() => setIsFormsOpen(!isFormsOpen)}
                className="flex w-full items-center justify-between rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 font-semibold text-white"
              >
                Forms & Resources
                <ChevronDown
                  aria-hidden="true"
                  className={`h-5 w-5 transition-transform ${isFormsOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <div id="mobile-forms-menu" hidden={!isFormsOpen} className="mt-2 space-y-2 rounded-lg bg-gray-50 p-3">
                <Link
                  to="/pickup-form"
                  onClick={closeMobileMenu}
                  className="block rounded-lg px-3 py-3 font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-700"
                >
                  Medication Pickup
                </Link>
                <Link
                  to="/prescription-transfer"
                  onClick={closeMobileMenu}
                  className="block rounded-lg px-3 py-3 font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-700"
                >
                  Prescription Transfer
                </Link>
                <a
                  href={seniorFundingFormUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2 rounded-lg px-3 py-3 font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-700"
                >
                  Senior Funding Application
                  <ExternalLink aria-hidden="true" className="h-4 w-4" />
                  <span className="sr-only">Opens an external website</span>
                </a>
                <a
                  href={diabetesSuppliesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2 rounded-lg px-3 py-3 font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-700"
                >
                  Free Syringes & Needles
                  <ExternalLink aria-hidden="true" className="h-4 w-4" />
                  <span className="sr-only">Opens an external website</span>
                </a>
                <Link
                  to="/forms"
                  onClick={closeMobileMenu}
                  className="block rounded-lg px-3 py-3 font-semibold text-orange-700 hover:bg-orange-50"
                >
                  View all forms & resources
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;