import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { SellerLayout } from '../../layouts/SellerLayout';
import { useApp } from '../../hooks/useApp';
import { conditionExample, priceExample } from '../../components/AiExamples';
import { PartImage } from '../../components/PartImage';
import { ConditionBadge, StatusBadge } from '../../components/Badges';
import { ComingSoon } from '../../components/ComingSoon';
import { FitmentWarnings } from '../../components/FitmentWarnings';
import { validateListingImageFile } from '../../utils/validators';
import { formatPKR } from '../../utils/formatters';

const STEPS = [
  'Basic Info',
  'Pricing & Stock',
  'Images',
  'Condition Check',
  'Vehicle Fitment',
  'Review & Submit',
];

export function SellerListingFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    currentUser,
    categories,
    brands,
    vehicleCatalogue,
    listings,
    saveSellerListing,
    uploadListingImages,
    addToast,
  } = useApp();

  const existing = id ? listings.find((l) => l.id === id && l.sellerId === currentUser?.id) : null;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    title: existing?.title || '',
    category: existing?.category || categories[0]?.name || 'Brakes',
    brand: existing?.brand || brands[0]?.name || 'Toyota Genuine',
    partNumber: existing?.partNumber || '',
    oemNumbersText: existing?.oemNumbers?.join(', ') || '',
    condition: existing?.condition || 'Used',
    description: existing?.description || '',
    price: existing?.price || '',
    stock: existing?.stock ?? 1,
    warrantyMonths: existing?.warrantyMonths ?? 0,
    universal: existing?.universal || false,
  });

  const [specsList, setSpecsList] = useState(() =>
    existing?.specs && Object.keys(existing.specs).length
      ? Object.entries(existing.specs).map(([key, value]) => ({ key, value }))
      : [{ key: 'Origin', value: '' }]
  );

  const [images, setImages] = useState(existing?.images || []);
  const [uploading, setUploading] = useState(false);

  const [declaredFitments, setDeclaredFitments] = useState(existing?.declaredFitments || []);
  const [fitDraft, setFitDraft] = useState({ make: '', model: '', yearFrom: 2016, yearTo: 2023, variant: 'All' });

  const [submitting, setSubmitting] = useState(false);
  const [submissionOutcome, setSubmissionOutcome] = useState(null);

  // Seller must have phone & contact details before publishing
  const missingSellerContact = !currentUser?.phone?.trim() || !currentUser?.contactDetails?.trim();
  const minImagesRequired = form.condition === 'New' ? 1 : 3;

  // Images go to the server straight away; the listing stores the URLs it returns.
  const handleFilesSelected = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    if (images.length + files.length > 8) {
      addToast('Maximum 8 images allowed per listing.', 'error');
      return;
    }
    const problem = files.map(validateListingImageFile).find(Boolean);
    if (problem) {
      addToast(problem, 'error');
      return;
    }
    setUploading(true);
    const res = await uploadListingImages(files);
    setUploading(false);
    if (res.ok) setImages((prev) => [...prev, ...res.images]);
  };

  const addFitmentEntry = () => {
    if (!fitDraft.make || !fitDraft.model) {
      addToast('Select make and model to add fitment.', 'error');
      return;
    }
    setDeclaredFitments((prev) => [...prev, { ...fitDraft }]);
    setFitDraft({ make: '', model: '', yearFrom: 2016, yearTo: 2023, variant: 'All' });
  };

  const validateForSubmission = () => {
    if (missingSellerContact) {
      return 'Complete your seller phone number and contact details in Profile before publishing.';
    }
    if (!form.title.trim() || !form.category || !form.brand || !form.description.trim()) {
      return 'Title, Category, Brand, and Description are required.';
    }
    if (!form.price || Number(form.price) <= 0) {
      return 'Selling price must be greater than PKR 0.';
    }
    if (Number(form.stock) < 0) {
      return 'Stock quantity cannot be negative.';
    }
    if (images.length < minImagesRequired) {
      return `At least ${minImagesRequired} image(s) required for ${form.condition} parts.`;
    }
    if (!form.universal && declaredFitments.length === 0) {
      return 'Declare at least one compatible vehicle or mark the part as Universal.';
    }
    return null;
  };

  const handleSave = async (isDraft = false) => {
    if (submitting) return;
    if (!isDraft) {
      const err = validateForSubmission();
      if (err) {
        addToast(err, 'error');
        return;
      }
    }

    const specs = {};
    specsList.forEach((s) => {
      if (s.key.trim() && s.value.trim()) specs[s.key.trim()] = s.value.trim();
    });

    const payload = {
      title: form.title.trim(),
      category: form.category,
      brand: form.brand,
      partNumber: form.partNumber.trim(),
      oemNumbers: form.oemNumbersText.split(',').map((s) => s.trim()).filter(Boolean),
      condition: form.condition,
      description: form.description.trim(),
      price: Number(form.price || 0),
      stock: Number(form.stock || 0),
      warrantyMonths: Number(form.warrantyMonths || 0),
      specs,
      images,
      universal: form.universal,
      declaredFitments,
    };

    setSubmitting(true);
    const res = await saveSellerListing(payload, { isDraft, existingId: existing?.id });
    setSubmitting(false);
    if (!res.ok) return;
    if (isDraft) {
      addToast('Listing saved as Draft.', 'info');
      navigate('/seller/listings');
      return;
    }
    setSubmissionOutcome(res);
    addToast(`Listing submitted: ${res.listing.status}`, res.listing.status === 'Published' ? 'success' : 'warning');
  };

  const fitModels = fitDraft.make
    ? vehicleCatalogue.filter((v) => v.make === fitDraft.make).map((v) => v.model)
    : [];
  const fitVariants =
    vehicleCatalogue.find((v) => v.make === fitDraft.make && v.model === fitDraft.model)?.variants || [];

  if (submissionOutcome) {
    const { listing } = submissionOutcome;
    return (
      <SellerLayout>
        <div className="mx-auto max-w-2xl">
          <div className="card-surface p-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#28566A]" />
            <h1 className="mt-4 text-xl font-bold text-[#243447]">Listing Submission Processed</h1>
            <div className="mt-3 flex justify-center">
              <StatusBadge status={listing.status} />
            </div>
            <p className="mt-3 text-sm text-[#64748B]">
              {listing.status === 'Published'
                ? 'Your listing is live on the marketplace.'
                : listing.status === 'Held for review'
                ? 'Your listing is waiting for an administrator to approve it.'
                : `Your listing was saved with status "${listing.status}".`}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to={`/seller/listings/${listing.id}`} className="btn-primary">View Seller Listing</Link>
              <Link to="/seller/listings" className="btn-secondary">Back to My Listings</Link>
            </div>
          </div>
        </div>
      </SellerLayout>
    );
  }

  return (
    <SellerLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="card-surface p-5">
          <h1 className="text-xl font-bold text-[#243447]">
            {existing ? `Edit Listing: ${existing.title}` : 'Create New Spare Part Listing'}
          </h1>
          {missingSellerContact && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-[10px] border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <span>Phone number and seller contact details are required before publishing your first listing.</span>
              <Link to="/seller/profile" className="font-bold underline">Update Profile</Link>
            </div>
          )}

          {/* Stepper */}
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-6">
            {STEPS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep(idx)}
                className={`rounded-[8px] border px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                  step === idx
                    ? 'border-[#28566A] bg-[#28566A] text-white'
                    : idx < step
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-[#DCE5EE] bg-[#FAF8F3] text-[#64748B]'
                }`}
              >
                <span className="block text-[10px] opacity-80">Step {idx + 1}</span>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="card-surface p-6">
          {/* STEP 1: Basic Info */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-[#243447]">Step 1: Basic Information</h2>
              <div>
                <label className="label-text text-xs">Product Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Toyota Corolla Front Ceramic Brake Pads Set"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="label-text text-xs">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="input-field"
                  >
                    {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-text text-xs">Brand *</label>
                  <select
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="input-field"
                  >
                    {brands.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-text text-xs">Condition *</label>
                  <select
                    value={form.condition}
                    onChange={(e) => setForm({ ...form, condition: e.target.value })}
                    className="input-field"
                  >
                    <option value="New">New (min 1 image)</option>
                    <option value="Used">Used (min 3 images)</option>
                    <option value="Refurbished">Refurbished (min 3 images)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text text-xs">Part Number</label>
                  <input
                    type="text"
                    value={form.partNumber}
                    onChange={(e) => setForm({ ...form, partNumber: e.target.value })}
                    className="input-field"
                    placeholder="e.g., 04465-02310"
                  />
                </div>
                <div>
                  <label className="label-text text-xs">OEM / Cross-Reference Numbers (comma-separated)</label>
                  <input
                    type="text"
                    value={form.oemNumbersText}
                    onChange={(e) => setForm({ ...form, oemNumbersText: e.target.value })}
                    className="input-field"
                    placeholder="e.g., 04465-12610, BP-1492"
                  />
                </div>
              </div>
              <div>
                <label className="label-text text-xs">Product Description *</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                  placeholder="Describe condition, wear, included hardware, and fitment notes..."
                />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#243447]">Technical Specifications</label>
                  <button
                    type="button"
                    onClick={() => setSpecsList([...specsList, { key: '', value: '' }])}
                    className="text-xs font-semibold text-[#28566A] hover:underline"
                  >
                    + Add Spec Row
                  </button>
                </div>
                <div className="space-y-2">
                  {specsList.map((row, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Attribute (e.g., Material)"
                        value={row.key}
                        onChange={(e) => {
                          const next = [...specsList];
                          next[idx].key = e.target.value;
                          setSpecsList(next);
                        }}
                        className="input-field py-2 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Value (e.g., Ceramic)"
                        value={row.value}
                        onChange={(e) => {
                          const next = [...specsList];
                          next[idx].value = e.target.value;
                          setSpecsList(next);
                        }}
                        className="input-field py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setSpecsList(specsList.filter((_, i) => i !== idx))}
                        className="rounded-lg border border-[#DCE5EE] px-2.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Pricing & Stock + AI Price Estimator */}
          {step === 1 && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <h2 className="text-base font-bold text-[#243447]">Step 2: Pricing &amp; Stock</h2>
                <div>
                  <label className="label-text text-xs">Selling Price in PKR *</label>
                  <input
                    type="number"
                    min="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="input-field"
                    placeholder="e.g., 6500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label-text text-xs">Stock Quantity *</label>
                    <input
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text text-xs">Warranty Period (Months, 0 allowed)</label>
                    <input
                      type="number"
                      min="0"
                      value={form.warrantyMonths}
                      onChange={(e) => setForm({ ...form, warrantyMonths: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              <ComingSoon
                title="AI Smart Price Estimator"
                description="Will suggest a fair price range. For now, enter your own price."
                action="Suggest Price"
                example={priceExample}
                className="lg:col-span-5"
              />
            </div>
          )}

          {/* STEP 3: Image Upload */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#243447]">Step 3: Image Upload</h2>
                  <p className="text-xs text-[#64748B]">
                    Required: <strong>{minImagesRequired}</strong> image(s) for {form.condition} parts, up to 8 images (JPG/PNG, max 5 MB each).
                  </p>
                </div>
                <span className="text-xs font-bold text-[#28566A]">{images.length} / 8 uploaded</span>
              </div>

              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFilesSelected(e.dataTransfer.files);
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-[12px] border-2 border-dashed border-[#DCE5EE] bg-[#FAF8F3] p-8 text-center transition-colors hover:border-[#28566A] hover:bg-[#E8F1FA]/40"
              >
                <Upload className="h-8 w-8 text-[#28566A]" />
                <p className="mt-2 text-sm font-semibold text-[#243447]">
                  Drag &amp; drop part images here, or click to browse
                </p>
                <p className="mt-1 text-xs text-[#64748B]">Supports JPG and PNG up to 5 MB</p>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  multiple
                  onChange={(e) => handleFilesSelected(e.target.files)}
                  className="hidden"
                />
              </label>

              {uploading && <p className="text-xs font-semibold text-[#28566A]" role="status">Uploading images…</p>}

              {images.length > 0 && (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {images.map((img, idx) => (
                    <div key={img.id} className="rounded-[10px] border border-[#DCE5EE] bg-white p-2">
                      <PartImage src={img.url} alt={`Upload ${idx + 1}`} className="h-28 w-full rounded-[8px]" />
                      <div className="mt-2 flex items-center justify-between text-[11px]">
                        <span className="truncate text-[#64748B]">{`Image ${idx + 1}`}</span>
                        <button
                          type="button"
                          onClick={() => setImages(images.filter((i) => i.id !== img.id))}
                          className="font-semibold text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Condition check (AI, not built yet) */}
          {step === 3 && (
            <div className="space-y-5">
              <h2 className="text-base font-bold text-[#243447]">Step 4: Condition Check</h2>
              <ComingSoon
                title="AI Used Parts Condition Analysis"
                description="Will check your photos for rust, scratches, dents and cracks. For now, describe any damage in the description."
                action="Analyze Condition"
                example={conditionExample}
              />
            </div>
          )}

          {/* STEP 5: Vehicle Fitment */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-base font-bold text-[#243447]">Step 5: Compatible Vehicle Fitment</h2>

              <label className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-3 text-xs font-semibold text-[#243447]">
                <input
                  type="checkbox"
                  checked={form.universal}
                  onChange={(e) => setForm({ ...form, universal: e.target.checked })}
                  className="accent-[#28566A]"
                />
                Mark as Universal part (fits general vehicles without specific model restriction)
              </label>

              {!form.universal && (
                <div className="space-y-4 rounded-[10px] border border-[#DCE5EE] bg-white p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
                    <select
                      value={fitDraft.make}
                      onChange={(e) => setFitDraft({ ...fitDraft, make: e.target.value, model: '', variant: 'All' })}
                      className="input-field py-2 text-xs"
                    >
                      <option value="">Make</option>
                      {[...new Set(vehicleCatalogue.map((v) => v.make))].map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <select
                      value={fitDraft.model}
                      disabled={!fitDraft.make}
                      onChange={(e) => setFitDraft({ ...fitDraft, model: e.target.value, variant: 'All' })}
                      className="input-field py-2 text-xs"
                    >
                      <option value="">Model</option>
                      {fitModels.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                    <input
                      type="number"
                      placeholder="From Year"
                      value={fitDraft.yearFrom}
                      onChange={(e) => setFitDraft({ ...fitDraft, yearFrom: Number(e.target.value) })}
                      className="input-field py-2 text-xs"
                    />
                    <input
                      type="number"
                      placeholder="To Year"
                      value={fitDraft.yearTo}
                      onChange={(e) => setFitDraft({ ...fitDraft, yearTo: Number(e.target.value) })}
                      className="input-field py-2 text-xs"
                    />
                    <select
                      value={fitDraft.variant}
                      disabled={!fitDraft.model}
                      onChange={(e) => setFitDraft({ ...fitDraft, variant: e.target.value })}
                      className="input-field py-2 text-xs"
                    >
                      <option value="All">All Variants</option>
                      {fitVariants.map((v) => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </div>
                  <button type="button" onClick={addFitmentEntry} className="btn-secondary py-1.5 text-xs">
                    <Plus className="h-3.5 w-3.5" /> Add Fitment
                  </button>

                  {declaredFitments.length > 0 && (
                    <div className="space-y-2 pt-2">
                      {declaredFitments.map((f, idx) => (
                        <div key={idx} className="flex items-center justify-between rounded-[8px] border border-[#DCE5EE] bg-[#FAF8F3] px-3 py-2 text-xs">
                          <span>
                            <strong>{f.make} {f.model}</strong> ({f.yearFrom}–{f.yearTo}, {f.variant})
                          </span>
                          <button
                            type="button"
                            onClick={() => setDeclaredFitments(declaredFitments.filter((_, i) => i !== idx))}
                            className="text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              )}
            </div>
          )}

          {/* STEP 6: Review & Submit */}
          {step === 5 && (
            <div className="space-y-5">
              <h2 className="text-base font-bold text-[#243447]">Step 6: Review &amp; Submit Listing</h2>
              <div className="grid grid-cols-1 gap-4 rounded-[12px] border border-[#DCE5EE] bg-[#FAF8F3] p-5 text-xs sm:grid-cols-2">
                <div className="space-y-1.5">
                  <p><span className="text-[#64748B]">Title:</span> <strong>{form.title || '—'}</strong></p>
                  <p><span className="text-[#64748B]">Category / Brand:</span> <strong>{form.category} / {form.brand}</strong></p>
                  <p><span className="text-[#64748B]">Part #:</span> <strong>{form.partNumber || 'N/A'}</strong></p>
                  <p><span className="text-[#64748B]">Condition:</span> <ConditionBadge condition={form.condition} /></p>
                </div>
                <div className="space-y-1.5">
                  <p><span className="text-[#64748B]">Final Price:</span> <strong className="text-sm text-[#243447]">{formatPKR(form.price)}</strong></p>
                  <p><span className="text-[#64748B]">Stock / Warranty:</span> <strong>{form.stock} units • {form.warrantyMonths} mo</strong></p>
                  <p><span className="text-[#64748B]">Images Uploaded:</span> <strong>{images.length}</strong></p>
                  <p><span className="text-[#64748B]">Fitment:</span> <strong>{form.universal ? 'Universal' : `${declaredFitments.length} vehicle rule(s)`}</strong></p>
                </div>
              </div>

              <FitmentWarnings
                partNumber={form.partNumber.trim()}
                oemNumbers={form.oemNumbersText.split(',').map((s) => s.trim()).filter(Boolean)}
                universal={form.universal}
                declaredFitments={form.universal ? [] : declaredFitments.map(({ make, model, yearFrom, yearTo, variant }) => ({ make, model, yearFrom, yearTo, variant }))}
              />

              <p className="text-xs text-[#64748B]">
                When you submit, your listing is checked for copied photos, risky wording and unusual prices. Some listings wait for an
                administrator before buyers can see them.
              </p>

            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE5EE] pt-4">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="btn-secondary py-2 text-xs"
              >
                <ChevronLeft className="h-4 w-4" /> Back
              </button>
              <button type="button" onClick={() => handleSave(true)} className="btn-secondary py-2 text-xs">
                <Save className="h-3.5 w-3.5" /> Save Draft
              </button>
            </div>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="btn-primary py-2 text-xs"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting || uploading}
                onClick={() => handleSave(false)}
                className="btn-primary"
              >
                {submitting ? 'Submitting…' : 'Submit Listing'}
              </button>
            )}
          </div>
        </div>
      </div>
    </SellerLayout>
  );
}
