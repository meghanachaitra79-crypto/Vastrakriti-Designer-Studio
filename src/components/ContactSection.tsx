import { type FormEvent, type RefObject, useState } from 'react';
import {
  formatTelHref,
  formatWhatsAppUrl,
  type ServiceItem,
  type StudioSettings,
} from '../data/studioData';
import { ApiClientError, submitCustomerEnquiry } from '../services/studioApi';
import { RevealSection } from './ui/RevealSection';
import { SectionHeading } from './ui/SectionHeading';

interface ContactSectionProps {
  settings: StudioSettings;
  services: ServiceItem[];
  selectedService: string;
  onServiceChange: (service: string) => void;
  nameInputRef: RefObject<HTMLInputElement | null>;
}

interface ConfirmationState {
  id: string;
  customerName: string;
  requestedService: string;
  preferredDate: string;
}

export function ContactSection({
  settings,
  services,
  selectedService,
  onServiceChange,
  nameInputRef,
}: ContactSectionProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationState | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    const phoneValid = /^[0-9+\-\s()]{7,25}$/.test(trimmedPhone);

    if (
      trimmedName.length < 2 ||
      !phoneValid ||
      !emailValid ||
      !preferredDate ||
      !selectedService ||
      trimmedMsg.length < 5
    ) {
      setErrorMsg(
        'Please complete all required fields with a valid phone number, email address, and design message.'
      );
      setConfirmation(null);
      return;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const saved = await submitCustomerEnquiry({
        customerName: trimmedName,
        phone: trimmedPhone,
        email: trimmedEmail,
        requestedService: selectedService,
        preferredDate,
        message: trimmedMsg,
      });

      setConfirmation({
        id: saved.id,
        customerName: saved.customerName,
        requestedService: saved.requestedService,
        preferredDate: saved.preferredDate,
      });
      setFullName('');
      setPhone('');
      setEmail('');
      setPreferredDate('');
      onServiceChange('');
      setMessage('');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Unable to submit your enquiry right now. Please try again shortly.');
      }
      setConfirmation(null);
    } finally {
      setSubmitting(false);
    }
  };

  const serviceOptions =
    services.length > 0
      ? services.map((s) => s.name)
      : [
          'Bridal Blouse Designing',
          'Hand Painting',
          'Embroidery',
          'Saree Customisation',
          'Wedding Packages',
          'Bespoke Consultation',
        ];

  return (
    <section id="contact" className="bg-surface-ivory py-section scroll-mt-20">
      <RevealSection className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <SectionHeading
            eyebrow="Private Consultations"
            title="Visit or Book an Appointment"
            description="Share your occasion, inspiration, or saree customisation ideas. Our studio welcomes scheduled appointments for personalised fittings and design consultations."
          />

          <div className="bg-surface border border-outline-variant rounded-sm p-6 flex flex-col gap-5">
            <div className="flex items-start gap-3">
              <span
                className="material-symbols-outlined text-primary mt-0.5"
                aria-hidden="true"
              >
                mail
              </span>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-accent-muted uppercase tracking-wider">
                  Studio Email
                </span>
                <a
                  href={`mailto:${settings.businessEmail}`}
                  className="font-body text-body-lg text-primary hover:text-secondary underline underline-offset-4 break-all"
                >
                  {settings.businessEmail}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-4 border-t border-outline-variant">
              <span
                className="material-symbols-outlined text-primary mt-0.5"
                aria-hidden="true"
              >
                call
              </span>
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-accent-muted uppercase tracking-wider">
                  Phone / WhatsApp
                </span>
                <a
                  href={formatTelHref(settings.whatsappNumber)}
                  className="font-body text-body-lg text-primary hover:text-secondary underline underline-offset-4 tabular-nums"
                >
                  {settings.whatsappNumber}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-4 border-t border-outline-variant">
              <span
                className="material-symbols-outlined text-primary mt-0.5"
                aria-hidden="true"
              >
                schedule
              </span>
              <div className="flex flex-col gap-1 w-full">
                <span className="font-label text-label-sm text-accent-muted uppercase tracking-wider">
                  Business Hours
                </span>
                <div className="flex justify-between gap-4 text-body-md text-on-surface">
                  <span>Monday – Saturday</span>
                  <span className="font-medium tabular-nums">{settings.weekdayHours}</span>
                </div>
                <div className="flex justify-between gap-4 text-body-md text-on-surface">
                  <span>Sunday</span>
                  <span className="font-medium tabular-nums">{settings.sundayHours}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-outline-variant flex flex-col gap-3">
              <a
                href={formatWhatsAppUrl(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-primary text-on-primary rounded-sm hover:bg-secondary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  chat
                </span>
                <span className="font-label text-label-lg tracking-wider uppercase whitespace-nowrap">
                  WhatsApp Studio Concierge
                </span>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            id="enquiry-form"
            noValidate
            onSubmit={handleSubmit}
            className="bg-surface border border-outline-variant rounded-sm p-8 flex flex-col gap-6"
          >
            <h3 className="font-title text-title-lg text-primary">
              Appointment Enquiry Form
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-primary">Full Name *</span>
                <input
                  ref={nameInputRef}
                  id="enquiry-name"
                  name="fullName"
                  type="text"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-sm text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-primary">
                  Phone Number *
                </span>
                <input
                  id="enquiry-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  required
                  maxLength={25}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your contact number"
                  className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-sm text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-primary">
                  Email Address *
                </span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3 text-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <input
                    id="enquiry-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    required
                    maxLength={150}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-3 bg-surface border border-outline-variant rounded-sm text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-lg text-primary">
                  Preferred Date *
                </span>
                <input
                  id="enquiry-date"
                  name="preferredDate"
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-sm text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-primary">
                Required Service *
              </span>
              <select
                id="enquiry-service"
                name="service"
                required
                value={selectedService}
                onChange={(e) => onServiceChange(e.target.value)}
                className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-sm text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="">Select a customisation service</option>
                {serviceOptions.map((svcName) => (
                  <option key={svcName} value={svcName}>
                    {svcName}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-lg text-primary">
                Message / Design Requirements *
              </span>
              <textarea
                id="enquiry-message"
                name="message"
                rows={4}
                required
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us about your occasion, preferred fabrics, embroidery style, or reference ideas..."
                className="w-full px-4 py-3 bg-surface border border-outline-variant rounded-sm text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            {errorMsg && (
              <div
                id="enquiry-error"
                role="alert"
                className="p-4 bg-surface-ivory border border-error text-error rounded-sm text-body-md"
              >
                {errorMsg}
              </div>
            )}

            {confirmation && (
              <div
                id="enquiry-success"
                role="status"
                className="p-4 bg-surface-ivory border border-accent text-primary rounded-sm flex items-start gap-3"
              >
                <span
                  className="material-symbols-outlined text-primary mt-0.5"
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-lg">
                    Appointment Enquiry Received
                  </span>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Thank you, {confirmation.customerName}. Your enquiry for{' '}
                    <span className="font-medium text-primary">
                      {confirmation.requestedService}
                    </span>{' '}
                    on{' '}
                    <span className="font-medium text-primary tabular-nums">
                      {confirmation.preferredDate}
                    </span>{' '}
                    has been securely saved in Cloud Firestore for our studio team to review
                    during business hours.
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-primary text-on-primary rounded-sm hover:bg-secondary disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-state-change ease-state-change cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  calendar_month
                </span>
                <span className="font-label text-label-lg tracking-wider uppercase">
                  {submitting ? 'Submitting...' : 'Submit Enquiry'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </RevealSection>
    </section>
  );
}
