import { MapPin, Menu, Phone, X } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const isMaltonDomain = window.location.hostname.replace(/^www\./, '') === 'maltonpharmacy.ca';
  const logoFile = isMaltonDomain ? 'malton.png' : 'goreway.png';
  const pharmacyName = isMaltonDomain ? 'Malton Pharmacy' : 'Goreway Medical Pharmacy';
  const pharmacyAddress = isMaltonDomain ? '6870 Goreway Dr, Mississauga, ON' : '7330 Goreway Dr, Mississauga, ON';
  const pharmacyPhone = isMaltonDomain ? '+1 (905) 678-6870' : '+1 (905) 671-3784';
  const pharmacyPhoneCompact = isMaltonDomain ? '+19056786870' : '+19056713784';
  const pharmacyMapLink = isMaltonDomain ? 'https://maps.app.goo.gl/LLk9hmoM38muKtzYA' : 'https://maps.app.goo.gl/Ru8ESUU62a1vQzrj6';
  console.log('Is this malton site? ', isMaltonDomain);

  const navigation = [
    { name: 'Home', href: '/' },
    { name: 'Location & Hours', href: '/location' },
    { name: 'Services', href: '/services' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-white shadow-sm border-b-2 border-orange-100 sticky top-0 z-50">
      {/* Top contact bar */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-2">
        <div className="container mx-auto px-4 flex justify-center items-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <Phone aria-hidden="true" className="h-4 w-4" />
            <a className="font-medium" href={`tel:${pharmacyPhoneCompact}`}>{pharmacyPhone}</a>
          </div>
          <address className="hidden sm:flex items-center space-x-2">
            <MapPin aria-hidden="true" className="h-4 w-4" />
            <a href={pharmacyMapLink}>{pharmacyAddress}</a>
          </address>
        </div>
      </div>

      {/* Main header */}
      <div className="container mx-auto px-4 py-4">
        <nav aria-label="Primary navigation" className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <img
              src={`${import.meta.env.BASE_URL}images/${logoFile}`}
              alt={pharmacyName}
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