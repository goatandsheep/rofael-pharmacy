import { Clock, Heart, HouseArrowLeft, Pill, PillBottle, Stethoscope, Users } from 'lucide-react';
import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

import PageHero from '../components/PageHero';
import { getPharmacyConfig, getPharmacyServices } from '../config/pharmacy';

const serviceDescriptions: Record<string, string> = {
  'Prescription dispensing': 'Professional prescription dispensing with medication checks, interaction screening, and clear instructions for safe and effective use.',
  'Medication reviews': 'Comprehensive medication reviews to identify interactions, reduce duplication, and help patients get the most from their treatment.',
  'Patient counseling / medication consultations': 'One-on-one counseling about medication use, possible side effects, dosing, storage, and questions about your treatment plan.',
  'Medication synchronization': 'Coordinate refill dates so eligible prescriptions can be prepared together for a simpler and more predictable pickup schedule.',
  'Blister packs / compliance packaging': 'Customized blister packs and compliance packaging that organize doses by day and time for easier medication management.',
  'Home delivery': 'Convenient home delivery options for eligible prescriptions and pharmacy products when travel to the pharmacy is difficult.',
  'Home visits': 'In-home pharmacy support for patients who need help with medication management, education, or access to pharmaceutical care.',
  'Blood pressure monitoring': 'Blood pressure checks and counseling to help patients understand readings and discuss next steps with their healthcare team.',
  'Diabetes support / monitoring': 'Diabetes support including blood glucose monitoring guidance, medication education, and ongoing help with self-management.',
  'Chronic disease management': 'Ongoing pharmacist support for chronic conditions, including medication review, adherence planning, and healthcare-team coordination.',
  'Medication therapy management': 'Structured medication therapy management to review all medicines, address concerns, and optimize treatment outcomes.',
  'Wound care': 'Pharmacist guidance on wound-care products, appropriate dressing selection, and when to seek medical attention.',
  'Travel health consultations': 'Travel health consultations covering routine medicines, travel-related health considerations, and destination-specific questions.',
  'Smoking cessation support': 'Personalized smoking cessation guidance, medication options, and ongoing encouragement to support a quit plan.',
  'Compounding': 'Customized compounded medications prepared when a commercially available product does not meet a patient’s specific needs.',
  'Pharmacist prescribing': 'Assessment and prescribing for eligible conditions under applicable provincial regulations.',
  'Minor ailment assessments': 'Pharmacist assessment and treatment recommendations for eligible minor ailments, when appropriate.',
  'COVID-19 testing': 'COVID-19 testing services with guidance on eligibility, collection, and next steps.',
  'Health monitoring': 'Regular health monitoring services including blood pressure checks, diabetes support, and tracking of key health indicators.',
  'Clinical services': 'Clinical pharmacy services including medication therapy management, chronic disease support, and collaboration with healthcare providers.',
  'Injection training': 'Hands-on instruction for safe injection techniques, including preparation, administration, sharps disposal, and follow-up questions.',
  'Inhaler technique training': 'Demonstrations and coaching to help patients use inhalers correctly and receive the full benefit of their medication.',
  'Ontario Drug Benefit / senior coverage assistance': 'Help understanding Ontario Drug Benefit eligibility, senior coverage, co-payment applications, and related pharmacy questions.',
  'Financial assistance / drug coverage support': 'Assistance with drug coverage programs, insurance claims, and options for reducing medication costs.',
  'Psychogeriatric support': 'Specialized medication support for seniors with mental health conditions, including family education and medication management.',
  'Effective medication administration support': 'Training and support for medication administration techniques, including injection and inhaler use.',
  'Vaccinations': 'Vaccination services including flu, COVID-19, and other available vaccines, subject to eligibility and current availability.',
};

const coreServiceNames = [
  'Prescription dispensing',
  'Medication reviews',
  'Patient counseling / medication consultations',
  'Medication synchronization',
  'Blister packs / compliance packaging',
  'Home delivery',
  'Home visits',
  'Blood pressure monitoring',
  'Diabetes support / monitoring',
  'Chronic disease management',
  'Medication therapy management',
  'Wound care',
  'Travel health consultations',
  'Smoking cessation support',
  'Compounding',
  'Pharmacist prescribing',
  'Minor ailment assessments',
  'COVID-19 testing',
  'Health monitoring',
  'Clinical services',
];

const specialtyServiceNames = [
  'Injection training',
  'Inhaler technique training',
  'Ontario Drug Benefit / senior coverage assistance',
  'Financial assistance / drug coverage support',
  'Psychogeriatric support',
  'Effective medication administration support',
  'Vaccinations',
];

const onlineServiceNames = [
  'Medication pickup / refill requests',
  'Prescription transfers',
];

const ServicesPage: React.FC = () => {
  const pharmacy = getPharmacyConfig(window.location.hostname);

  const domainServices = getPharmacyServices(pharmacy.domain)
    .filter((service) => service !== 'Other');

  const onlineServices = [
    {
      icon: <PillBottle aria-hidden="true" className="h-8 w-8 text-orange-500" />,
      title: 'Medication pickup / refill requests',
      description: 'Schedule a prescription refill to be prepared for pickup at the pharmacy.',
      href: '/pickup-form',
      action: 'Schedule a pickup',
    },
    {
      icon: <HouseArrowLeft aria-hidden="true" className="h-8 w-8 text-blue-600" />,
      title: 'Prescription transfers',
      description: 'Request a prescription transfer from your previous pharmacy to our team.',
      href: '/prescription-transfer',
      action: 'Request a transfer',
    },
  ].filter((service) => (
    onlineServiceNames.includes(service.title)
    && domainServices.includes(service.title)
  ));

  const services = domainServices
    .filter((service) => coreServiceNames.includes(service))
    .map((title) => ({
      icon: <Pill className="h-8 w-8 text-orange-500" />,
      title,
      description: serviceDescriptions[title],
    }));

  const faqItems = [
    {
      question: `What pharmacy services are available at ${pharmacy.name}?`,
      answer: `Available services include ${domainServices.join(', ')}. Service availability and eligibility may vary, so call ${pharmacy.phone.display} to confirm details.`,
    },
    ...(domainServices.includes('Medication pickup / refill requests')
      ? [{
          question: 'How do I request a medication pickup?',
          answer: `Use the medication pickup form to provide your prescription details and preferred pickup time. ${pharmacy.name} will contact you to confirm the request.`,
        }]
      : []),
    ...(domainServices.includes('Prescription transfers')
      ? [{
          question: 'How do I transfer a prescription?',
          answer: `Use the prescription transfer form to provide your contact details and previous pharmacy information. ${pharmacy.name} will contact you after the request is received.`,
        }]
      : []),
    {
      question: `Where is ${pharmacy.name} located and when is it open?`,
      answer: `${pharmacy.name} is located at ${pharmacy.address.streetAddress}, ${pharmacy.address.city}, ${pharmacy.address.province} ${pharmacy.address.postalCode}. Current hours are available on the Location & Hours page.`,
    },
  ];

  const faqStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  const specialtyServices = domainServices
    .filter((service) => specialtyServiceNames.includes(service))
    .map((title) => ({
      icon: <Stethoscope className="h-8 w-8 text-blue-600" />,
      title,
      description: serviceDescriptions[title],
    }));

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(faqStructuredData)}
        </script>
      </Helmet>
      <PageHero
        title="Our Pharmacy Services"
        description="Comprehensive pharmaceutical care tailored to your unique health needs. We combine professional expertise with personalized attention to deliver exceptional healthcare services to our community."
        imageSrc="/images/pharmacy-services.jpg"
        imagePosition="center 60%"
        tone="orange"
      />

      <div className="container mx-auto px-4 py-16">
        {/* Online Services */}
        <section className="mb-20" aria-labelledby="online-services-heading">
          <div className="text-center mb-12">
            <h2 id="online-services-heading" className="text-3xl font-bold text-gray-900 mb-4">Online Services</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Conveniently request prescription services online.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8" aria-label="Online pharmacy services">
            {onlineServices.map((service) => (
              <Link
                key={service.title}
                to={service.href}
                className="flex h-full flex-col bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              >
                <div className="flex items-center space-x-4 mb-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    {service.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{service.title}</h3>
                </div>
                <p className="text-gray-600 leading-relaxed mb-4">{service.description}</p>
                <span className="mt-auto pt-4 font-semibold text-blue-600">{service.action}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Core Services */}
        <section className="mb-20" aria-labelledby="core-services-heading">
          <div className="text-center mb-12">
            <h2 id="core-services-heading" className="text-3xl font-bold text-gray-900 mb-4">Core Pharmacy Services</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Essential pharmaceutical services designed to support your health and well-being at every stage of life.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" aria-label="Core pharmacy services">
            {services.map((service, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    {service.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{service.title}</h3>
                </div>
                <p className="text-gray-600 leading-relaxed">{service.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Specialty Services */}
        <section className="mb-20" aria-labelledby="specialty-services-heading">
          <div className="text-center mb-12">
            <h2 id="specialty-services-heading" className="text-3xl font-bold text-gray-900 mb-4">Specialty Services</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Advanced pharmaceutical care services for specialized health conditions and unique patient needs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8" aria-label="Specialty pharmacy services">
            {specialtyServices.map((service, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg p-8 border-l-4 border-blue-500">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    {service.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{service.title}</h3>
                </div>
                <p className="text-gray-600 leading-relaxed">{service.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-20" aria-labelledby="pharmacy-service-faq-heading">
          <div className="text-center mb-12">
            <h2 id="pharmacy-service-faq-heading" className="text-3xl font-bold text-gray-900 mb-4">
              Pharmacy Services FAQ
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Common questions about services, eligibility, requests, and local availability.
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-6">
            {faqItems.map((item) => (
              <article key={item.question} className="bg-white rounded-xl shadow-lg p-8">
                <h3 className="text-xl font-bold text-gray-900 mb-3">{item.question}</h3>
                <p className="text-gray-600 leading-relaxed">{item.answer}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-12 text-white mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Why Choose {pharmacy.name}?</h2>
            <p className="text-xl opacity-90 max-w-3xl mx-auto">
              Our commitment to excellence and patient-centered care sets us apart in the community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-white/20 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">Extended Hours</h3>
              <p className="opacity-90">Open 7 days a week with convenient hours to fit your schedule.</p>
            </div>
            <div className="text-center">
              <div className="bg-white/20 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">Expert Team</h3>
              <p className="opacity-90">Licensed pharmacists with years of experience in community healthcare.</p>
            </div>
            <div className="text-center">
              <div className="bg-white/20 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Heart className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">Personalized Care</h3>
              <p className="opacity-90">Individual attention and customized solutions for each patient's needs.</p>
            </div>
          </div>
        </section>
      </div>

    </div>
  );
};

export default ServicesPage;