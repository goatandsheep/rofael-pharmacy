import { AlertCircle, CheckCircle, Clock, Send } from 'lucide-react';
import React, { useRef, useState } from 'react';

import TurnstileWidget, { type TurnstileWidgetHandle } from '../components/TurnstileWidget';
import { getPharmacyConfig } from '../config/pharmacy';

interface TransferFormData {
  fullName: string;
  dateOfBirth: string;
  phoneNumber: string;
  email: string;
  previousPharmacyName: string;
  previousPharmacyPhoneNumber: string;
  previousPrescriptionNumber: string;
  message: string;
  hp_field: string;
}

type TransferFormErrors = Partial<Record<keyof TransferFormData, string>>;

const initialFormData: TransferFormData = {
  fullName: '',
  dateOfBirth: '',
  phoneNumber: '',
  email: '',
  previousPharmacyName: '',
  previousPharmacyPhoneNumber: '',
  previousPrescriptionNumber: '',
  message: '',
  hp_field: '',
};

const requiredFields = [
  'fullName',
  'dateOfBirth',
  'phoneNumber',
  'email',
  'previousPharmacyName',
  'previousPharmacyPhoneNumber',
  'previousPrescriptionNumber',
] as const;

const isValidPhoneNumber = (value: string) => {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
};

const PrescriptionTransferPage: React.FC = () => {
  const pharmacy = getPharmacyConfig(window.location.hostname);
  const [formData, setFormData] = useState<TransferFormData>(initialFormData);
  const [errors, setErrors] = useState<TransferFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [captchaError, setCaptchaError] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const turnstileRef = useRef<TurnstileWidgetHandle | null>(null);

  const updateField = (field: keyof TransferFormData, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleTurnstileTokenChange = (token: string) => {
    setTurnstileToken(token);
    if (token) {
      setCaptchaError(false);
    }
  };

  const validateForm = (): keyof TransferFormData | undefined => {
    const newErrors: TransferFormErrors = {};

    requiredFields.forEach((field) => {
      if (!formData[field].trim()) {
        newErrors[field] = 'This field is required';
      }
    });

    if (formData.dateOfBirth && formData.dateOfBirth > new Date().toISOString().slice(0, 10)) {
      newErrors.dateOfBirth = 'Date of birth cannot be in the future';
    }

    if (formData.phoneNumber && !isValidPhoneNumber(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Enter a valid phone number';
    }

    if (formData.previousPharmacyPhoneNumber && !isValidPhoneNumber(formData.previousPharmacyPhoneNumber)) {
      newErrors.previousPharmacyPhoneNumber = 'Enter a valid pharmacy phone number';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return requiredFields.find((field) => Boolean(newErrors[field]));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const firstInvalidField = validateForm();
    if (firstInvalidField) {
      requestAnimationFrame(() => {
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      });
      return;
    }

    if (!turnstileToken) {
      setCaptchaError(true);
      requestAnimationFrame(() => turnstileRef.current?.focus());
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await fetch('https://hook.eu2.make.com/r2otsch3s5gn4dk16bachdpcldmrkjpt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          turnstileToken,
          formType: 'prescription-transfer',
          timestamp: new Date().toISOString(),
          source: `${pharmacy.name} Prescription Transfer Website`,
        }),
      });

      if (response.ok) {
        setSubmitStatus('success');
        setFormData({ ...initialFormData });
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      console.error('Prescription transfer form submission error:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
      turnstileRef.current?.reset();
    }
  };

  const renderFieldError = (field: keyof TransferFormData) => (
    errors[field] ? (
      <p id={`${field}-error`} className="mt-1 text-sm text-red-600">
        {errors[field]}
      </p>
    ) : null
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-4xl lg:text-5xl font-bold mb-6">Prescription Transfer</h1>
            <p className="text-xl opacity-90 max-w-3xl mx-auto leading-relaxed">
              Request a prescription transfer from your previous pharmacy. Complete the form and our team will contact you.
            </p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto">
          {submitStatus === 'success' && (
            <div role="status" aria-live="polite" aria-atomic="true" className="mb-8 p-6 bg-green-50 border border-green-200 rounded-xl flex items-center space-x-4">
              <CheckCircle aria-hidden="true" className="h-8 w-8 text-green-600 flex-shrink-0" />
              <div>
                <p className="text-lg font-semibold text-green-800">Request Submitted Successfully</p>
                <p className="text-green-700">We received your prescription transfer request. Our team will contact you shortly.</p>
              </div>
            </div>
          )}

          {submitStatus === 'error' && (
            <div role="alert" className="mb-8 p-6 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-4">
              <AlertCircle aria-hidden="true" className="h-8 w-8 text-red-600 flex-shrink-0" />
              <div>
                <p className="text-lg font-semibold text-red-800">Submission Failed</p>
                <p className="text-red-700">
                  We couldn't submit your request. Please try again or call us at {pharmacy.phone.display}.
                </p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <form ref={formRef} noValidate onSubmit={handleSubmit} aria-busy={isSubmitting} className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900">Your Information</h2>

              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                  value={formData.fullName}
                  onChange={(event) => updateField('fullName', event.currentTarget.value)}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 ${errors.fullName ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {renderFieldError('fullName')}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 mb-2">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    id="dateOfBirth"
                    name="dateOfBirth"
                    autoComplete="bday"
                    max={new Date().toISOString().slice(0, 10)}
                    required
                    aria-invalid={Boolean(errors.dateOfBirth)}
                    aria-describedby={errors.dateOfBirth ? 'dateOfBirth-error' : undefined}
                    value={formData.dateOfBirth}
                    onChange={(event) => updateField('dateOfBirth', event.currentTarget.value)}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 ${errors.dateOfBirth ? 'border-red-500' : 'border-gray-300'
                      }`}
                  />
                  {renderFieldError('dateOfBirth')}
                </div>

                <div>
                  <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    id="phoneNumber"
                    name="phoneNumber"
                    autoComplete="tel"
                    required
                    aria-invalid={Boolean(errors.phoneNumber)}
                    aria-describedby={errors.phoneNumber ? 'phoneNumber-error' : undefined}
                    value={formData.phoneNumber}
                    onChange={(event) => updateField('phoneNumber', event.currentTarget.value)}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 ${errors.phoneNumber ? 'border-red-500' : 'border-gray-300'
                      }`}
                  />
                  {renderFieldError('phoneNumber')}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  value={formData.email}
                  onChange={(event) => updateField('email', event.currentTarget.value)}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 ${errors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                />
                {renderFieldError('email')}
              </div>

              <div className="pt-6 border-t border-gray-200 space-y-6">
                <h2 className="text-2xl font-bold text-gray-900">Previous Pharmacy Information</h2>

                <div>
                  <label htmlFor="previousPharmacyName" className="block text-sm font-medium text-gray-700 mb-2">
                    Name of Previous Pharmacy *
                  </label>
                  <input
                    type="text"
                    id="previousPharmacyName"
                    name="previousPharmacyName"
                    required
                    aria-invalid={Boolean(errors.previousPharmacyName)}
                    aria-describedby={errors.previousPharmacyName ? 'previousPharmacyName-error' : undefined}
                    value={formData.previousPharmacyName}
                    onChange={(event) => updateField('previousPharmacyName', event.currentTarget.value)}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 ${errors.previousPharmacyName ? 'border-red-500' : 'border-gray-300'
                      }`}
                  />
                  {renderFieldError('previousPharmacyName')}
                </div>

                <div>
                  <label htmlFor="previousPharmacyPhoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number of Previous Pharmacy *
                  </label>
                  <input
                    type="tel"
                    id="previousPharmacyPhoneNumber"
                    name="previousPharmacyPhoneNumber"
                    autoComplete="tel"
                    required
                    aria-invalid={Boolean(errors.previousPharmacyPhoneNumber)}
                    aria-describedby={errors.previousPharmacyPhoneNumber ? 'previousPharmacyPhoneNumber-error' : undefined}
                    value={formData.previousPharmacyPhoneNumber}
                    onChange={(event) => updateField('previousPharmacyPhoneNumber', event.currentTarget.value)}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 ${errors.previousPharmacyPhoneNumber ? 'border-red-500' : 'border-gray-300'
                      }`}
                  />
                  {renderFieldError('previousPharmacyPhoneNumber')}
                </div>

                <div>
                  <label htmlFor="previousPrescriptionNumber" className="block text-sm font-medium text-gray-700 mb-2">
                    Previous Prescription Number *
                  </label>
                  <input
                    type="text"
                    id="previousPrescriptionNumber"
                    name="previousPrescriptionNumber"
                    required
                    aria-invalid={Boolean(errors.previousPrescriptionNumber)}
                    aria-describedby={errors.previousPrescriptionNumber ? 'previousPrescriptionNumber-error' : undefined}
                    value={formData.previousPrescriptionNumber}
                    onChange={(event) => updateField('previousPrescriptionNumber', event.currentTarget.value)}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 ${errors.previousPrescriptionNumber ? 'border-red-500' : 'border-gray-300'
                      }`}
                  />
                  {renderFieldError('previousPrescriptionNumber')}
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                    Message (Optional)
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={(event) => updateField('message', event.currentTarget.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-200 resize-vertical"
                  />
                </div>
              </div>
              <div className="hidden" aria-hidden="true">
                <input type="text" name="hp_field" tabIndex={-1} autoComplete="off"
                  value={formData.hp_field}
                  onChange={(event) => updateField('hp_field', event.currentTarget.value)}
                />
              </div>
              <div>
                <TurnstileWidget
                  ref={turnstileRef}
                  onTokenChange={handleTurnstileTokenChange}
                  phone={pharmacy.phone}
                />
                {captchaError && (
                  <p role="alert" className="mt-2 text-sm text-red-600">
                    Please complete the security verification.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 text-white px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-200 hover:from-orange-600 hover:to-orange-700 hover:shadow-xl transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-3"
              >
                {isSubmitting ? (
                  <>
                    <Clock aria-hidden="true" className="h-5 w-5 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send aria-hidden="true" className="h-5 w-5" />
                    <span>Submit Transfer Request</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrescriptionTransferPage;
