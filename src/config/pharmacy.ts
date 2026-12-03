interface RegularHours {
  day: string;
  hours: string;
}

interface PharmacyProfile {
  id: string;
  domains: readonly string[];
  name: string;
  logoFile: string;
  address: {
    streetAddress: string;
    city: string;
    province: string;
    postalCode: string;
    country: string;
  };
  phone: {
    display: string;
    compact: string;
  };
  mapUrl: string;
  mapEmbedUrl: string;
  reviewUrl: string;
  regularHours: readonly RegularHours[];
  structuredHours: readonly string[];
  vaccinationReferralUrl?: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

const pharmacyProfiles = {
  malton: {
    id: 'malton',
    domains: ['maltonpharmacy.ca'],
    name: 'Malton Pharmacy',
    logoFile: 'malton.png',
    address: {
      streetAddress: '6870 Goreway Dr',
      city: 'Mississauga',
      province: 'ON',
      postalCode: 'L4V 1P1',
      country: 'CA',
    },
    phone: {
      display: '+1 (905) 678-6870',
      compact: '+19056786870',
    },
    mapUrl: 'https://maps.app.goo.gl/LLk9hmoM38muKtzYA',
    mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d12720.24113035276!2d-79.6445294!3d43.7218761!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b3be820d9b319%3A0x16fc8ab53160aa97!2sMalton%20Medical%20Pharmacy!5e1!3m2!1sen!2sca!4v1790790480386!5m2!1sen!2sca',
    reviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJGbPZIOg7K4gRl6pgMbWK_BY',
    regularHours: [
      { day: 'Sunday & Holidays', hours: 'Closed' },
      { day: 'Monday - Thursday', hours: '9:00 AM - 8:00 PM' },
      { day: 'Friday', hours: '9:00 AM - 6:00 PM' },
      { day: 'Saturday', hours: '9:00 AM - 2:00 PM' },
    ],
    structuredHours: [
      'Mo-Th 09:00-20:00',
      'Fr 09:00-18:00',
      'Sa 09:00-14:00',
    ],
    vaccinationReferralUrl: 'https://gorewaypharmacy.ca',
    coordinates: {
      latitude: 43.7218761,
      longitude: -79.6445294,
    },
  },
  goreway: {
    id: 'goreway',
    domains: ['gorewaypharmacy.ca'],
    name: 'Goreway Medical Pharmacy',
    logoFile: 'goreway.png',
    address: {
      streetAddress: '7330 Goreway Dr',
      city: 'Mississauga',
      province: 'ON',
      postalCode: 'L4T 4J2',
      country: 'CA',
    },
    phone: {
      display: '+1 (905) 671-3784',
      compact: '+19056713784',
    },
    mapUrl: 'https://maps.app.goo.gl/Ru8ESUU62a1vQzrj6',
    mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2883.550600586127!2d-79.6434306877561!3d43.71988757097855!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x882b3bf2b9d3232b%3A0x5ddc3f77687e2178!2sGoreway%20Medical%20Pharmacy!5e0!3m2!1sen!2s!4v1753828453040!5m2!1sen!2s',
    reviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJKyPTufI7K4gReCF-aHc_3F0',
    regularHours: [
      { day: 'Sunday & Holidays', hours: '10:00 AM - 2:00 PM' },
      { day: 'Monday - Friday', hours: '9:30 AM - 7:00 PM' },
      { day: 'Saturday', hours: '9:00 AM - 3:00 PM' },
    ],
    structuredHours: [
      'Su 10:00-14:00',
      'Mo-Fr 09:30-19:00',
      'Sa 09:00-15:00',
    ],
    coordinates: {
      latitude: 43.71988757097855,
      longitude: -79.6434306877561,
    },
  },
} satisfies Record<'malton' | 'goreway', PharmacyProfile>;

export const DEV_PHARMACY_LOCATION_STORAGE_KEY = 'rofael-dev-pharmacy-location';
export const pharmacyLocationOptions = Object.values(pharmacyProfiles).map(({ id, name }) => ({ id, name }));

export function getPharmacyConfig(hostname: string): PharmacyProfile {
  const normalizedHostname = hostname.toLowerCase().replace(/^www\./, '');

  if (import.meta.env.DEV && typeof window !== 'undefined') {
    const developmentLocationId = window.localStorage.getItem(DEV_PHARMACY_LOCATION_STORAGE_KEY);
    const developmentProfile = Object.values(pharmacyProfiles)
      .find((profile) => profile.id === developmentLocationId);

    if (developmentProfile) {
      return developmentProfile;
    }
  }

  return Object.values(pharmacyProfiles)
    .find((profile) => profile.domains.includes(normalizedHostname))
    ?? pharmacyProfiles.goreway;
}
