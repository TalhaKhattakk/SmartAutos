import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { PartImage } from '../../components/PartImage';
import { QuantitySelector } from '../../components/QuantitySelector';
import { ConditionBadge } from '../../components/Badges';
import { EmptyState } from '../../components/EmptyState';
import { formatPKR } from '../../utils/formatters';

export function CartPage() {
  const {
    cart,
    listings,
    users,
    selectedVehicle,
    updateCartQuantity,
    removeFromCart,
    currentUser,
  } = useApp();
  const navigate = useNavigate();

  const cartEntries = cart.map((item) => {
    const listing = listings.find((l) => l.id === item.listingId);
    const seller = listing ? users.find((u) => u.id === listing.sellerId) : null;
    const isAvailable =
      listing && ['Published', 'Published (Queued for Review)'].includes(listing.status) && listing.stock > 0;
    const priceChanged = listing && item.priceSnapshot !== undefined && Number(item.priceSnapshot) !== Number(listing.price);
    return { item, listing, seller, isAvailable, priceChanged };
  });

  const validSubtotal = cartEntries.reduce((sum, entry) => {
    if (!entry.listing || !entry.isAvailable) return sum;
    return sum + entry.listing.price * Math.min(entry.item.quantity, entry.listing.stock);
  }, 0);

  const hasIssues = cartEntries.some((e) => !e.listing || !e.isAvailable || e.item.quantity > (e.listing?.stock || 0));

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: 'Shopping Cart' }]} />
        <h1 className="mb-6 text-2xl font-bold text-[#243447]">Shopping Cart</h1>

        {cartEntries.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your shopping cart is empty"
            description="Explore compatible spare parts and add items to your cart to proceed to checkout."
            actions={
              <Link to="/shop" className="btn-primary">
                Continue Shopping
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {cartEntries.map(({ item, listing, seller, isAvailable, priceChanged }) => {
                if (!listing) {
                  return (
                    <div key={item.listingId} className="card-surface flex items-center justify-between border-red-200 bg-red-50/40 p-4">
                      <p className="text-sm font-medium text-red-700">This listing was removed by the seller or administrator.</p>
                      <button type="button" onClick={() => removeFromCart(item.listingId)} className="btn-secondary py-1.5 text-xs text-red-600">
                        Remove
                      </button>
                    </div>
                  );
                }

                return (
                  <div key={listing.id} className="card-surface p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <Link to={`/products/${listing.id}`} className="h-24 w-28 shrink-0 overflow-hidden rounded-[10px] border border-[#DCE5EE]">
                        <PartImage src={listing.images?.[0]?.url} alt={listing.title} className="h-full w-full" />
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <ConditionBadge condition={listing.condition} />
                          <span className="text-xs font-semibold text-[#28566A]">{listing.brand}</span>
                        </div>

                        <Link to={`/products/${listing.id}`} className="mt-1.5 block text-sm font-bold text-[#243447] hover:text-[#28566A]">
                          {listing.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          Seller: {seller?.businessName || seller?.name} • Unit price: <strong>{formatPKR(listing.price)}</strong>
                        </p>

                        {priceChanged && (
                          <p className="mt-1.5 text-xs font-medium text-amber-700">
                            Price updated since added (was {formatPKR(item.priceSnapshot)}, now {formatPKR(listing.price)}).
                          </p>
                        )}

                        {!isAvailable && (
                          <p className="mt-1.5 text-xs font-semibold text-red-600">
                            This item is currently out of stock or no longer published. Remove it to continue.
                          </p>
                        )}

                      </div>

                      <div className="flex flex-row items-center justify-between gap-4 sm:flex-col sm:items-end">
                        <p className="text-base font-extrabold text-[#243447]">
                          {formatPKR(listing.price * item.quantity)}
                        </p>
                        <QuantitySelector
                          value={item.quantity}
                          max={Math.max(1, listing.stock)}
                          disabled={!isAvailable}
                          onChange={(qty) => updateCartQuantity(listing.id, qty)}
                        />
                        <button
                          type="button"
                          onClick={() => removeFromCart(listing.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4">
              <div className="card-surface sticky top-20 p-5">
                <h2 className="text-base font-bold text-[#243447]">Order Summary</h2>
                <div className="mt-4 space-y-2.5 border-b border-[#DCE5EE] pb-4 text-sm">
                  <div className="flex justify-between text-[#64748B]">
                    <span>Items Subtotal</span>
                    <span className="font-semibold text-[#243447]">{formatPKR(validSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Delivery</span>
                    <span className="text-xs font-medium text-[#243447]">Arranged by seller</span>
                  </div>
                </div>
                <div className="mt-4 flex justify-between text-base font-extrabold text-[#243447]">
                  <span>Total</span>
                  <span>{formatPKR(validSubtotal)}</span>
                </div>

                {hasIssues && (
                  <p className="mt-3 rounded-[8px] border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                    Please remove unavailable or out-of-stock items before checking out.
                  </p>
                )}

                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    disabled={hasIssues || validSubtotal <= 0}
                    onClick={() => {
                      if (!currentUser) navigate('/login', { state: { from: '/checkout' } });
                      else navigate('/checkout');
                    }}
                    className="btn-primary w-full"
                  >
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link to="/shop" className="btn-secondary w-full">
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
