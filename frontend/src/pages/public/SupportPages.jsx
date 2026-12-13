import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, HelpCircle, ShieldOff } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { Breadcrumbs } from '../../components/Breadcrumbs';

export function AboutPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: 'About SmartAutos' }]} />
        <div className="card-surface space-y-6 p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-[#243447]">About SmartAutos</h1>
          <p className="text-sm leading-relaxed text-[#64748B]">
            SmartAutos is an AI-assisted automotive spare parts e-commerce marketplace designed for Pakistan&apos;s car owners, mechanics, and spare parts dealers. It combines conventional e-commerce workflows (search, cart, checkout, order lifecycle, and reviews) with eight smart features. Part request matching and wishlist alerts work today; rule-based compatibility and fraud checks work today, and the other AI services are coming soon.
          </p>

          <section id="ai-limitations" className="rounded-[12px] border border-amber-200 bg-amber-50/70 p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div className="space-y-2 text-xs leading-relaxed text-[#243447]">
                <h2 className="text-sm font-bold">Automated Checks, AI Features &amp; Limitations</h2>
                <p>
                  • <strong>Advisory Results:</strong> Compatibility checks, condition grades, price suggestions, fraud risk levels, comparison summaries, and maintenance advice are strictly advisory. Compatibility and fraud checks currently use fixed rules; several other features are not built yet.
                </p>
                <p>
                  • <strong>Visible Surface Analysis Only:</strong> Condition analysis inspects uploaded photos for visible rust, scratches, dents, and cracks; it cannot detect internal mechanical or electrical defects.
                </p>
                <p>
                  • <strong>Catalogue Fitment Basis:</strong> Compatibility relies on verified fitment records; unrecorded vehicle/part pairs return <em>Uncertain</em> and are never shown as compatible.
                </p>
                <p>
                  • <strong>Not a Professional Diagnosis:</strong> Car Problem Advisor results do not replace inspection by a qualified mechanic.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}

export function HelpPage() {
  const faqs = [
    {
      q: 'How does the Compatibility Check work?',
      a: 'On a product page, choose your vehicle or pick one from My Garage. It is compared with our fitment catalogue by part and OEM number, and the answer is Compatible, Not compatible or Uncertain. If the catalogue has no record, the answer is Uncertain.',
    },
    {
      q: 'Can one account both buy and sell spare parts?',
      a: 'Yes. A single verified account can hold both Buyer and Seller roles. Sellers must provide a phone number and contact details before publishing their first listing.',
    },
    {
      q: 'How long do Spare Part Requests stay open?',
      a: 'Part requests remain Open for 30 days unless closed earlier by the buyer, after which they automatically expire.',
    },
    {
      q: 'What payment methods are supported?',
      a: 'Cash on Delivery (selected by default) and Online Payment via an external sandbox gateway. SmartAutos never stores card numbers.',
    },
  ];

  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: 'Help & FAQs' }]} />
        <div className="card-surface p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-[#28566A]" />
            <h1 className="text-2xl font-bold text-[#243447]">Help &amp; Frequently Asked Questions</h1>
          </div>
          <div className="mt-6 space-y-4">
            {faqs.map((item, idx) => (
              <div key={idx} className="rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-4">
                <h2 className="text-sm font-bold text-[#243447]">{item.q}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export function PrivacyPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: 'Privacy Information' }]} />
        <div className="card-surface space-y-4 p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-[#243447]">Privacy Information</h1>
          <div className="rounded-[10px] border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
            Draft placeholder policy text — requires project-owner and legal approval before production deployment.
          </div>
          <p className="text-sm leading-relaxed text-[#64748B]">
            • Personal identifiers, passwords, and payment details are never transmitted to external AI language model providers.
          </p>
          <p className="text-sm leading-relaxed text-[#64748B]">
            • Delivery addresses and phone numbers are visible only to the buyer, the seller fulfilling that specific order, and authorized administrators.
          </p>
          <p className="text-sm leading-relaxed text-[#64748B]">
            • Buyer personal contact details are never disclosed when broadcasting matched spare part requests to sellers.
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}

export function TermsPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: 'Terms of Use' }]} />
        <div className="card-surface space-y-4 p-6 sm:p-8">
          <h1 className="text-2xl font-bold text-[#243447]">Terms of Use</h1>
          <div className="rounded-[10px] border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
            Draft placeholder terms — requires project-owner approval before production deployment.
          </div>
          <p className="text-sm leading-relaxed text-[#64748B]">
            • Counterfeit parts, stolen items, and listings requesting off-platform advance payments are prohibited and subject to removal by administrators.
          </p>
          <p className="text-sm leading-relaxed text-[#64748B]">
            • Prices are listed in Pakistani Rupees (PKR). Sellers manage delivery arrangements directly once an order is confirmed.
          </p>
          <p className="text-sm leading-relaxed text-[#64748B]">
            • AI outputs (compatibility, condition grades, price estimates, and maintenance advice) are advisory aids and do not constitute certified mechanical inspections or authenticity guarantees.
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}

export function UnauthorizedPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="card-surface p-8">
          <ShieldOff className="mx-auto h-12 w-12 text-red-600" />
          <h1 className="mt-4 text-xl font-bold text-[#243447]">Unauthorized Access</h1>
          <p className="mt-2 text-sm text-[#64748B]">
            Your account does not have permission to view this page. Role-based access control restricts this section to authorized users.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/" className="btn-primary">Return Home</Link>
            <Link to="/login" className="btn-secondary">Sign In</Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="card-surface p-8">
          <p className="text-4xl font-extrabold text-[#28566A]">404</p>
          <h1 className="mt-2 text-xl font-bold text-[#243447]">Page Not Found</h1>
          <p className="mt-2 text-sm text-[#64748B]">
            The page you requested could not be found in SmartAutos.
          </p>
          <Link to="/" className="btn-primary mt-6">Back to Homepage</Link>
        </div>
      </div>
    </PublicLayout>
  );
}
