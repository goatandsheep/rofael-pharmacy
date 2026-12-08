import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

import { getPharmacyConfig } from '../config/pharmacy';

const SEOHead: React.FC = () => {
  const location = useLocation();
  const pharmacy = getPharmacyConfig(window.location.hostname);
  const siteUrl = window.location.origin;

  const getPageMeta = () => {
    switch (location.pathname) {
      case '/':
        return {
          title: `${pharmacy.name} | Your Trusted Community Pharmacy in Mississauga`,
          description: `${pharmacy.name} in Mississauga offers comprehensive pharmaceutical services, medication pickup, and personalized healthcare solutions. Visit us at ${pharmacy.address.streetAddress}.`,
        };
      case '/location':
        return {
          title: `Location & Hours | ${pharmacy.name} Mississauga`,
          description: `Visit ${pharmacy.name} at ${pharmacy.address.streetAddress}, Mississauga. Find our hours, directions, and holiday schedules for convenient medication pickup.`,
        };
      case '/services':
        return {
          title: `Pharmacy Services | ${pharmacy.name}`,
          description: `Comprehensive pharmacy services including prescription dispensing, medication reviews, diabetes support, and specialized senior care at ${pharmacy.name}.`,
        };
      case '/pickup-form':
        return {
          title: `Medication Pickup Form | ${pharmacy.name}`,
          description: `Schedule your medication pickup at ${pharmacy.name}. Complete our simple form to arrange convenient prescription collection.`,
        };
      case '/prescription-transfer':
        return {
          title: `Prescription Transfer | ${pharmacy.name}`,
          description: `Request a prescription transfer to ${pharmacy.name}. Provide your contact and previous pharmacy details and our team will follow up.`,
        };
      default:
        return {
          title: `${pharmacy.name} | Your Trusted Community Pharmacy`,
          description: `Professional pharmacy services in ${pharmacy.address.city}, ${pharmacy.address.province}.`,
        };
    }
  };

  const { title, description } = getPageMeta();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl}/#business`,
    "name": pharmacy.name,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": pharmacy.address.streetAddress,
      "addressLocality": pharmacy.address.city,
      "addressRegion": pharmacy.address.province,
      "postalCode": pharmacy.address.postalCode,
      "addressCountry": pharmacy.address.country
    },
    "telephone": pharmacy.phone.compact,
    "url": siteUrl,
    "openingHours": pharmacy.structuredHours,
    "priceRange": "$$",
    "image": `${siteUrl}/images/${pharmacy.logoFile}`,
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": pharmacy.coordinates.latitude,
      "longitude": pharmacy.coordinates.longitude
    }
  };

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="robots" content="index, follow" />
      <meta name="language" content="en-CA" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${siteUrl}${location.pathname}`} />
      <meta property="og:locale" content="en_CA" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <link rel="canonical" href={`${siteUrl}${location.pathname}`} />
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  );
};

export default SEOHead;