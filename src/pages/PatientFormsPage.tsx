import { ExternalLink, HouseArrowLeft, PillBottle, Syringe, UserGroup } from 'lucide-react';
import React from 'react';
import { Link } from 'react-router-dom';

import PageHero from '../components/PageHero';
import { diabetesSuppliesUrl, seniorFundingFormUrl } from '../config/forms';
import { getPharmacyConfig } from '../config/pharmacy';

const PatientFormsPage: React.FC = () => {
  const pharmacy = getPharmacyConfig(window.location.hostname);

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHero
        title="Patient Forms & Resources"
        description="Find pharmacy forms and helpful resources in one place."
        imageSrc="/images/pharmacy-services.jpg"
        imagePosition="center 60%"
        tone="orange"
      />

      <div className="container mx-auto px-4 py-16">
        <section aria-labelledby="patient-forms-heading">
          <div className="mb-10 text-center">
            <h2 id="patient-forms-heading" className="text-3xl font-bold text-gray-900">
              Patient Forms
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Submit your request online and our pharmacy team will follow up with you.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <Link
              to="/pickup-form"
              className="flex h-full flex-col rounded-xl bg-white p-8 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600"
            >
              <div className="mb-5 flex items-center gap-4">
                <div className="rounded-lg bg-orange-50 p-3">
                  <PillBottle aria-hidden="true" className="h-8 w-8 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Medication Pickup</h3>
              </div>
              <p className="mb-6 leading-relaxed text-gray-600">
                Schedule a prescription refill to be prepared for pickup at the pharmacy.
              </p>
              <span className="mt-auto font-semibold text-orange-600">Complete pickup form</span>
            </Link>

            <Link
              to="/prescription-transfer"
              className="flex h-full flex-col rounded-xl bg-white p-8 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
            >
              <div className="mb-5 flex items-center gap-4">
                <div className="rounded-lg bg-blue-50 p-3">
                  <HouseArrowLeft aria-hidden="true" className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Prescription Transfer</h3>
              </div>
              <p className="mb-6 leading-relaxed text-gray-600">
                Request a prescription transfer from your previous pharmacy to our team.
              </p>
              <span className="mt-auto font-semibold text-blue-600">Complete transfer form</span>
            </Link>
          </div>
        </section>

        <section className="mt-20" aria-labelledby="senior-resources-heading">
          <div className="rounded-2xl border-t-4 border-green-500 bg-gradient-to-r from-green-50 to-blue-50 p-8 md:p-12">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mb-6 flex justify-center">
                <div className="rounded-full bg-green-100 p-4">
                  <UserGroup aria-hidden="true" className="h-10 w-10 text-green-700" />
                </div>
              </div>
              <h2 id="senior-resources-heading" className="text-3xl font-bold text-gray-900">
                Important Resources for Seniors
              </h2>
              <div className="mt-6 space-y-5 text-lg leading-relaxed text-gray-700">
                <p>
                  Once you turn 65, you automatically qualify to have your eligible prescription drug costs
                  covered through the Ontario Drug Benefit (ODB) program. Your ODB coverage starts on the
                  first day of the month after your 65th birthday, if you live in Ontario and have a valid
                  Health Card.
                </p>
                <p className="font-semibold text-gray-900">
                  Fill out the Co-Payment Application for Seniors.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
                <a
                  href={seniorFundingFormUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 rounded-xl bg-red-600 px-6 py-4 text-left text-white transition-all duration-300 hover:-translate-y-1 hover:bg-red-700 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-600"
                >
                  <UserGroup aria-hidden="true" className="h-10 w-10 shrink-0" />
                  <span>
                    <span className="block text-xl font-bold">Ontario Drug Benefit</span>
                    <span className="block text-red-100">Co-Payment Application</span>
                  </span>
                  <ExternalLink aria-hidden="true" className="h-5 w-5 shrink-0" />
                  <span className="sr-only">Opens an external website</span>
                </a>

                <a
                  href={diabetesSuppliesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 rounded-xl bg-blue-600 px-6 py-4 text-left text-white transition-all duration-300 hover:-translate-y-1 hover:bg-blue-700 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
                >
                  <Syringe aria-hidden="true" className="h-10 w-10 shrink-0" />
                  <span>
                    <span className="block text-xl font-bold">Free Syringes & Needles</span>
                    <span className="block text-blue-100">Diabetes supplies support</span>
                  </span>
                  <ExternalLink aria-hidden="true" className="h-5 w-5 shrink-0" />
                  <span className="sr-only">Opens an external website</span>
                </a>
              </div>

              <div className="mt-8 rounded-lg border border-green-200 bg-white p-6">
                <p className="font-medium text-green-800">
                  <strong>Need Help?</strong> Our pharmacy team is here to assist you with ODB applications
                  and answer any questions about senior drug benefits. Call{' '}
                  <a
                    href={`tel:${pharmacy.phone.compact}`}
                    className="font-semibold underline hover:text-green-900"
                  >
                    {pharmacy.phone.display}
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PatientFormsPage;
