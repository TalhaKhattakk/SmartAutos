import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  Car,
  GitCompare,
  Heart,
  ShieldCheck,
  ShoppingCart,
  Zap,
} from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { CompatibilityPanel } from '../../components/CompatibilityPanel';
import { ConditionReportPanel } from '../../components/ConditionReportPanel';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { ImageGallery } from '../../components/ImageGallery';
import { ConditionBadge } from '../../components/Badges';
import { RatingStars } from '../../components/RatingStars';
import { QuantitySelector } from '../../components/QuantitySelector';
import { SellerCard } from '../../components/SellerCard';
import { ProductCard } from '../../components/ProductCard';
import { EmptyState } from '../../components/EmptyState';
import { formatDate, formatPKR } from '../../utils/formatters';

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    listings,
    users,
    reviews,
    addToCart,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    currentUser,
  } = useApp();

  const [quantity, setQuantity] = useState(1);

  const listing = listings.find((l) => l.id === id);

  const isPubliclyVisible =
    listing && ['Published', 'Published (Queued for Review)'].includes(listing.status);
  const isOwnerOrAdmin =
    listing &&
    currentUser &&
    (currentUser.id === listing.sellerId || currentUser.roles.includes('administrator'));

  const seller = listing ? users.find((u) => u.id === listing.sellerId) : null;
  const listingReviews = useMemo(
    () => (listing ? reviews.filter((r) => r.listingId === listing.id) : []),
    [listing, reviews]
  );

  const avgRating = listingReviews.length
    ? listingReviews.reduce((s, r) => s + r.productRating, 0) / listingReviews.length
    : seller?.rating || 0;

  const relatedParts = useMemo(() => {
    if (!listing) return [];
    return listings
      .filter(
        (l) =>
          l.id !== listing.id &&
          l.category === listing.category &&
          ['Published', 'Published (Queued for Review)'].includes(l.status)
      )
      .slice(0, 4);
  }, [listing, listings]);

  if (!listing || (!isPubliclyVisible && !isOwnerOrAdmin)) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
          <EmptyState
            title="Listing Unavailable"
            description="This spare part listing is not published, was removed, or does not exist."
            actions={
              <Link to="/shop" className="btn-primary">
                Browse Available Spare Parts
              </Link>
            }
          />
        </div>
      </PublicLayout>
    );
  }

  const isPurchasable = isPubliclyVisible && listing.stock > 0 && currentUser?.activeRole !== 'administrator';
  const isWishlisted = currentUser
    ? wishlist.some((w) => w.userId === currentUser.id && w.listingId === listing.id)
    : false;
  const isCompared = compareIds.includes(listing.id);

  const handleBuyNow = () => {
    if (!currentUser) {
      navigate('/login', { state: { from: `/products/${listing.id}` } });
      return;
    }
    const res = addToCart(listing.id, quantity);
    if (res.ok) navigate('/checkout');
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'Shop Parts', to: '/shop' },
            { label: listing.category, to: `/shop?category=${encodeURIComponent(listing.category)}` },
            { label: listing.title },
          ]}
        />

        {!isPubliclyVisible && isOwnerOrAdmin && (
          <div className="mb-4 flex items-center gap-2 rounded-[10px] border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
            Previewing non-public listing (Status: <strong>{listing.status}</strong>). Public buyers cannot purchase this listing.
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Image Gallery */}
          <div className="lg:col-span-6">
            <ImageGallery
              images={listing.images}
              alt={listing.title}
            />
          </div>

          {/* Right: Purchase & Info */}
          <div className="space-y-5 lg:col-span-6">
            <div className="card-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <ConditionBadge condition={listing.condition} />
                <span className="rounded-full border border-[#DCE5EE] bg-[#FAF8F3] px-2.5 py-0.5 text-xs font-semibold text-[#28566A]">
                  {listing.brand}
                </span>
                <span className="rounded-full border border-[#DCE5EE] bg-white px-2.5 py-0.5 text-xs font-medium text-[#64748B]">
                  {listing.category}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-extrabold text-[#243447]">{listing.title}</h1>

              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
                <RatingStars rating={avgRating} count={listingReviews.length} />
                {listing.partNumber && (
                  <span>
                    Part #: <strong className="font-mono text-[#243447]">{listing.partNumber}</strong>
                  </span>
                )}
                {listing.oemNumbers?.length > 0 && (
                  <span>
                    OEM / Cross-Ref: <strong className="font-mono text-[#243447]">{listing.oemNumbers.join(', ')}</strong>
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-baseline justify-between border-y border-[#DCE5EE] py-4">
                <div>
                  <p className="text-3xl font-extrabold text-[#243447]">{formatPKR(listing.price)}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B]">
                    <ShieldCheck className="h-4 w-4 text-[#28566A]" />
                    {listing.warrantyMonths > 0
                      ? `${listing.warrantyMonths}-month seller warranty`
                      : 'No warranty offered'}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    listing.stock > 0
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {listing.stock > 0 ? `${listing.stock} in stock` : 'Out of Stock'}
                </span>
              </div>

              {/* Actions */}
              <div className="mt-5 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <QuantitySelector
                    value={quantity}
                    max={Math.max(1, listing.stock)}
                    onChange={setQuantity}
                    disabled={!isPurchasable}
                  />
                  <button
                    type="button"
                    onClick={() => addToCart(listing.id, quantity)}
                    disabled={!isPurchasable}
                    className="btn-primary flex-1"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={!isPurchasable}
                    className="btn-secondary border-[#28566A] text-[#28566A]"
                  >
                    <Zap className="h-4 w-4" />
                    Buy Now
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(listing.id)}
                    className={`btn-secondary flex-1 py-2 text-xs ${isWishlisted ? 'border-red-200 bg-red-50 text-red-700' : ''}`}
                  >
                    <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-red-600 text-red-600' : ''}`} />
                    {isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCompare(listing.id)}
                    className={`btn-secondary flex-1 py-2 text-xs ${isCompared ? 'border-[#28566A] bg-[#E8F1FA] text-[#28566A]' : ''}`}
                  >
                    <GitCompare className="h-4 w-4" />
                    {isCompared ? 'Added to Compare' : 'Add to Compare'}
                  </button>
                </div>
              </div>
            </div>


            <CompatibilityPanel listing={listing} showFitment={false} />
            <ConditionReportPanel condition={listing.condition} />
          </div>
        </div>

        {/* Lower Details: Description, Specs, Fitment, Seller, Reviews */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="card-surface p-5 sm:p-6">
              <h2 className="text-base font-bold text-[#243447]">Description</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">{listing.description}</p>

              {listing.specs && Object.keys(listing.specs).length > 0 && (
                <div className="mt-5 overflow-hidden rounded-[10px] border border-[#DCE5EE]">
                  <table className="w-full text-left text-xs">
                    <tbody className="divide-y divide-[#DCE5EE]">
                      {Object.entries(listing.specs).map(([k, v]) => (
                        <tr key={k}>
                          <th className="w-1/3 bg-[#FAF8F3] px-4 py-2.5 font-semibold text-[#243447]">{k}</th>
                          <td className="px-4 py-2.5 text-[#64748B]">{String(v)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#243447]">Fits these vehicles</h2>
              </div>
              {listing.universal ? (
                <p className="mt-2 text-sm text-[#64748B]">
                  Declared as a <strong>Universal</strong> fitment part by the seller.
                </p>
              ) : listing.declaredFitments?.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {listing.declaredFitments.map((f, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#DCE5EE] bg-[#FAF8F3] px-3 py-1.5 text-xs font-medium text-[#243447]"
                    >
                      <Car className="h-3.5 w-3.5 text-[#28566A]" />
                      {f.make} {f.model} ({f.yearFrom}–{f.yearTo}, {f.variant})
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-[#64748B]">No specific fitment vehicles declared.</p>
              )}
            </div>

            {/* Ratings & Reviews */}
            <div className="card-surface p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#243447]">Reviews</h2>
              </div>

              {listingReviews.length === 0 ? (
                <p className="mt-3 text-sm text-[#64748B]">
                  No reviews yet.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {listingReviews.map((rev) => (
                    <div key={rev.id} className="rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3]/60 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#243447]">
                            {rev.buyerName} <span className="font-normal text-emerald-700">• Verified Purchase</span>
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-3">
                            <RatingStars rating={rev.productRating} />
                            <span className="text-[11px] text-[#64748B]">
                              Seller Rating: {rev.sellerRating}/5
                            </span>
                          </div>
                        </div>
                        <span className="text-xs text-[#64748B]">{formatDate(rev.createdAt)}</span>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#243447]">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-4">
            <SellerCard seller={seller} reviewCount={listingReviews.length} />

            <div className="card-surface p-5">
              <h3 className="text-sm font-bold text-[#243447]">Delivery &amp; Payment</h3>
              <ul className="mt-2.5 space-y-2 text-xs text-[#64748B]">
                <li>The seller arranges delivery.</li>
                <li>Cash on delivery or online payment.</li>
                <li>You can cancel until the order is dispatched.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Related Spare Parts */}
        {relatedParts.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-xl font-bold text-[#243447]">Related Spare Parts</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedParts.map((rel) => (
                <ProductCard key={rel.id} listing={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicLayout>
  );
}
