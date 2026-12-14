import { Heart, MapPin, Phone } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';

import { getPharmacyConfig } from '../config/pharmacy';

const Footer: React.FC = () => {
  const pharmacy = getPharmacyConfig(window.location.hostname);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Contact Information */}
          <div>
            <h2 className="text-xl font-bold mb-6 text-orange-400">Contact Information</h2>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-orange-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-medium">Address</p>
                  <p className="text-gray-300 text-sm">
                    {pharmacy.address.streetAddress}<br />
                    {pharmacy.address.city}, {pharmacy.address.province} {pharmacy.address.postalCode}<br />
                    Canada
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-orange-400" />
                <div>
                  <p className="font-medium">Phone</p>
                  <a href={`tel:${pharmacy.phone.compact}`} className="text-gray-300 hover:text-orange-400 transition-colors duration-200">
                    {pharmacy.phone.display}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Hours */}
          <div>
            <h2 className="text-xl font-bold mb-6 text-orange-400">Hours of Operation</h2>
            <div className="space-y-2 text-sm">
              {pharmacy.weeklyHours.map((schedule, index) => (
                <div key={index} className="flex justify-between">
                  <span className="text-gray-300">{schedule.day}</span>
                  <span>{schedule.hours}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="text-xl font-bold mb-6 text-orange-400">Quick Links</h2>
            <div className="space-y-3">
              {/* <a href="/location" className="block text-gray-300 hover:text-orange-400 transition-colors duration-200">
                Location & Hours
              </a> */}
              <a href="/services" className="block text-gray-300 hover:text-orange-400 transition-colors duration-200">
                Our Services
              </a>
              <a href="/pickup-form" className="block text-gray-300 hover:text-orange-400 transition-colors duration-200">
                Medication Pickup Form
              </a>
              <Link to="/privacy-policy" className="block text-gray-300 hover:text-orange-400 transition-colors duration-200">
                Privacy Policy
              </Link>
              <a href={pharmacy.mapUrl} target="_blank" rel="noopener noreferrer" className="block text-gray-300 hover:text-orange-400 transition-colors duration-200">
                Get Directions
              </a>
              <a href={pharmacy.reviewUrl} target="_blank" rel="noopener noreferrer" className="block text-gray-300 hover:text-orange-400 transition-colors duration-200">
                Leave a review
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-8 pt-8 text-center space-y-4">
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-2 sm:space-y-0 sm:space-x-8 text-sm text-gray-400">
            <p>&copy; {currentYear} Rofael Group. All rights reserved.</p>
            <p className="flex items-center space-x-1">
              <span>Website designed with</span>
              <Heart className="h-4 w-4 text-red-500" />
              <span>by</span>
              <a
                href="https://clockout.ca"
                target="_blank"
                rel="noopener noreferrer"
                className="text-orange-400 hover:text-orange-300 transition-colors duration-200 font-medium"
              >
                ClockOut Automations
              </a>
              <span>and</span>
              <a
                href="https://meta.communote.net"
                target="_blank"
                rel="noopener noreferrer"
                className="text-orange-400 hover:text-orange-300 transition-colors duration-200 font-medium"
              >
                Communote Inc.
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;