import React from 'react';

import { getPharmacyConfig } from '../config/pharmacy';

const thirdPartyPolicies = [
  {
    name: 'Cloudflare Turnstile',
    description: 'Provides security verification for the website forms.',
    url: 'https://www.cloudflare.com/privacypolicy/',
  },
  {
    name: 'Make',
    description: 'Processes form submissions and routes them to the pharmacy team.',
    url: 'https://www.make.com/en/privacy-policy',
  },
  {
    name: 'Google',
    description: 'Provides Google Apps Script, Google Maps, Google Fonts, and related services used by this website.',
    url: 'https://policies.google.com/privacy',
  },
  {
    name: 'ImprovMX',
    description: 'Provides email forwarding for pharmacy email addresses.',
    url: 'https://improvmx.com/transparency/privacy-policy/',
  },
  {
    name: 'GitHub Pages',
    description: 'Hosts this website.',
    url: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
  },
];

const PrivacyPolicyPage: React.FC = () => {
  const pharmacy = getPharmacyConfig(window.location.hostname);

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="container mx-auto px-4 py-16">
          <h1 className="text-4xl md:text-5xl font-bold">Privacy Policy</h1>
          <p className="mt-4 max-w-3xl text-lg text-orange-50">
            How {pharmacy.name} collects, uses, and protects information submitted through this website.
          </p>
        </div>
      </section>

      <article className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="space-y-8">
          <section className="rounded-xl border border-orange-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900">Our privacy commitments</h2>
            <div className="mt-4 space-y-4 text-gray-700">
              <p className="text-lg font-semibold text-gray-900">
                No data submitted to this website is used for training AI.
              </p>
              <p className="text-lg font-semibold text-gray-900">
                All form entries are HIPAA compliant.
              </p>
              <p>
                We use submitted information only to respond to your request, coordinate pharmacy services,
                and communicate with you about the information you provided.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900">Information collected through forms</h2>
            <p className="mt-4 text-gray-700">
              Our medication pickup and prescription transfer forms may collect your name, telephone number,
              email address, prescription or pharmacy details, preferred pickup time, and any message you choose
              to include. We collect only the information needed to process your request.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900">How form information is handled</h2>
            <p className="mt-4 text-gray-700">
              Form entries are transmitted securely to our form-processing workflow and then sent to the pharmacy
              team. The information is used to review and respond to your request. We do not sell your personal
              information or use it for advertising.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900">Third-party services and privacy policies</h2>
            <p className="mt-4 text-gray-700">
              We use the following third-party platforms to operate this website and process requests. Each
              platform has its own privacy practices, which are described in the policies linked below.
            </p>
            <ul className="mt-6 space-y-4">
              {thirdPartyPolicies.map((provider) => (
                <li key={provider.name} className="rounded-lg border border-gray-200 bg-white p-5">
                  <a
                    href={provider.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-lg font-semibold text-orange-600 hover:text-orange-700 hover:underline"
                  >
                    {provider.name} Privacy Policy
                  </a>
                  <p className="mt-2 text-gray-600">{provider.description}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900">Security</h2>
            <p className="mt-4 text-gray-700">
              We use Cloudflare Turnstile to help prevent automated abuse of our forms. We also use secure
              processing and communication services to handle form entries.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900">Your privacy questions</h2>
            <p className="mt-4 text-gray-700">
              For questions about this Privacy Policy or how your information is handled, please contact{' '}
              <a
                href={`tel:${pharmacy.phone.compact}`}
                className="font-medium text-orange-600 hover:text-orange-700 hover:underline"
              >
                {pharmacy.phone.display}
              </a>
              .
            </p>
          </section>

          <p className="text-sm text-gray-500">Last updated: December 14, 2026</p>
        </div>
      </article>
    </div>
  );
};

export default PrivacyPolicyPage;
