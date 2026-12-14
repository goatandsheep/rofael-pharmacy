import hoursSnapshot from '../data/pharmacy-hours.json';
import pharmacyServicesSnapshot from '../data/pharmacy-services.json';

interface RegularHours {
  day: string;
  hours: string;
}

interface SpecialHours {
  holiday: string;
  date: string;
  hours: string;
}

type PharmacyId = 'malton' | 'goreway';
type HoursSource = 'fallback' | 'google';

interface BasePharmacyProfile {
  id: PharmacyId;
  domain: string;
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
  structuredHours: readonly string[];
  vaccinationReferralUrl?: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
}

interface PharmacyProfile extends BasePharmacyProfile {
  weeklyHours: readonly RegularHours[];
  specialHours: readonly SpecialHours[];
  hoursSource: HoursSource;
}

interface HoursSnapshot {
  source: HoursSource;
  locations: Record<PharmacyId, {
    placeId: string;
    weeklyHours: RegularHours[];
    specialHours: SpecialHours[];
  }>;
}

const pharmacyHours = hoursSnapshot as HoursSnapshot;
const pharmacyServices = pharmacyServicesSnapshot as Record<string, readonly string[]>;
const defaultServicesDomain = 'gorewaypharmacy.ca';

const pharmacyProfiles = {
  malton: {
    id: 'malton',
    domain: 'maltonpharmacy.ca',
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
    domain: 'gorewaypharmacy.ca',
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
} satisfies Record<PharmacyId, BasePharmacyProfile>;

export const DEV_PHARMACY_LOCATION_STORAGE_KEY = 'rofael-dev-pharmacy-location';
export const pharmacyLocationOptions = Object.values(pharmacyProfiles).map(({ id, name }) => ({ id, name }));

export function getPharmacyServices(domain: string): readonly string[] {
  return pharmacyServices[domain]
    ?? pharmacyServices[defaultServicesDomain]
    ?? [];
}

function withHours(profile: BasePharmacyProfile): PharmacyProfile {
  const savedHours = pharmacyHours.locations[profile.id];

  return {
    ...profile,
    weeklyHours: savedHours.weeklyHours,
    specialHours: savedHours.specialHours,
    hoursSource: pharmacyHours.source,
  };
}

export function getPharmacyConfig(hostname: string): PharmacyProfile {
  const normalizedHostname = hostname.toLowerCase().replace(/^www\./, '');

  if (import.meta.env.DEV && typeof window !== 'undefined') {
    const developmentLocationId = window.localStorage.getItem(DEV_PHARMACY_LOCATION_STORAGE_KEY);
    const developmentProfile = Object.values(pharmacyProfiles)
      .find((profile) => profile.id === developmentLocationId);

    if (developmentProfile) {
      return withHours(developmentProfile);
    }
  }

  const profile = Object.values(pharmacyProfiles)
    .find((profile) => profile.domain === normalizedHostname)
    ?? pharmacyProfiles.goreway;

  return withHours(profile);
}
