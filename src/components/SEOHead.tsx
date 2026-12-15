import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

import { getPharmacyConfig, getPharmacyServices } from '../config/pharmacy';

const knownPaths = new Set(['/', '/location', '/services', '/forms', '/pickup-form', '/prescription-transfer', '/privacy-policy']);

const SEOHead: React.FC = () => {
  const location = useLocation();
  const pharmacy = getPharmacyConfig(window.location.hostname);
  const siteUrl = window.location.origin;
  const isKnownPage = knownPaths.has(location.pathname);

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
          title: `Pharmacy Services in Mississauga | ${pharmacy.name}`,
          description: `Explore prescription dispensing, medication reviews, vaccinations, chronic disease support, compliance packaging, and other pharmacy services at ${pharmacy.name}.`,
        };
      case '/forms':
        return {
          title: `Patient Forms & Resources | ${pharmacy.name}`,
          description: `Access medication pickup, prescription transfer, Ontario Drug Benefit, and diabetes supplies resources from ${pharmacy.name}.`,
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
      case '/privacy-policy':
        return {
          title: `Privacy Policy | ${pharmacy.name}`,
          description: `Read the privacy policy for ${pharmacy.name}, including how website form information is handled and the third-party services used.`,
        };
      default:
        return {
          title: `Page Not Found | ${pharmacy.name}`,
          description: `The requested page could not be found. Visit ${pharmacy.name} for pharmacy services, location details, and hours in Mississauga.`,
        };
    }
  };

  const { title, description } = getPageMeta();

  const services = getPharmacyServices(pharmacy.domain)
    .filter((service) => service !== 'Other');

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    "@id": `${siteUrl}/#business`,
    "name": pharmacy.name,
    "description": `${pharmacy.name} provides comprehensive pharmacy care and prescription services in Mississauga.`,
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
    "logo": `${siteUrl}/images/${pharmacy.logoFile}`,
    "hasMap": pharmacy.mapUrl,
    "areaServed": {
      "@type": "City",
      "name": pharmacy.address.city
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": pharmacy.coordinates.latitude,
      "longitude": pharmacy.coordinates.longitude
    },
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Pharmacy Services",
      "itemListElement": services.map((service) => ({
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": service
        }
      }))
    }
  };

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="robots" content={isKnownPage ? 'index, follow' : 'noindex, follow'} />
      <meta name="language" content="en-CA" />
      <meta property="og:site_name" content={pharmacy.name} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={`${siteUrl}${location.pathname}`} />
      <meta property="og:locale" content="en_CA" />
      <meta property="og:image" content={`${siteUrl}/images/${pharmacy.logoFile}`} />
      <meta property="og:image:alt" content={`${pharmacy.name} logo`} />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${siteUrl}/images/${pharmacy.logoFile}`} />
      {isKnownPage && <link rel="canonical" href={`${siteUrl}${location.pathname}`} />}
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  );
};

export default SEOHead;