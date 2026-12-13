import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellOff, Heart, ShoppingCart, Trash2, TrendingDown } from 'lucide-react';
import { BuyerPortalLayout } from '../../layouts/BuyerPortalLayout';
import { useApp } from '../../hooks/useApp';
import { PartImage } from '../../components/PartImage';
import { ConditionBadge } from '../../components/Badges';
import { EmptyState } from '../../components/EmptyState';
import { formatPKR } from '../../utils/formatters';

export function WishlistPage() {
  const {
    currentUser,
    wishlist,
    listings,
    selectedVehicle,
    toggleWishlist,
    updateWishlistAlertPrefs,
    addToCart,
  } = useApp();

  const myItems = wishlist.filter((w) => w.userId === currentUser?.id);

  return (
    <BuyerPortalLayout>
      <div className="space-y-5">
        <div className="card-surface p-6">
          <h1 className="text-xl font-bold text-[#243447]">My Wishlist &amp; Price/Stock Alerts</h1>
          <p className="mt-1 text-xs text-[#64748B]">
            SmartAutos monitors your saved items for price drops below your saved price and back-in-stock availability.
          </p>
        </div>

        {myItems.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your Wishlist is Empty"
            description="Save spare parts while browsing to track price drops and restock notifications."
            actions={<Link to="/shop" className="btn-primary">Browse Spare Parts</Link>}
          />
        ) : (
          <div className="space-y-4">
            {myItems.map((wish) => {
              const listing = listings.find((l) => l.id === wish.listingId);
              if (!listing || listing.status === 'Removed') {
                return (
                  <div key={wish.id} className="card-surface flex items-center justify-between border-amber-200 bg-amber-50/40 p-4 text-xs">
                    <span className="font-medium text-amber-900">This wishlisted item was deleted by the seller and is no longer available.</span>
                    <button type="button" onClick={() => toggleWishlist(wish.listingId)} className="btn-secondary py-1 text-xs">
                      Remove
                    </button>
                  </div>
                );
              }

              const priceDiff = listing.price - wish.priceAtAdd;
              const dropped = priceDiff < 0;

              return (
                <div key={wish.id} className="card-surface p-5">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <Link to={`/products/${listing.id}`} className="h-28 w-32 shrink-0 overflow-hidden rounded-[10px] border border-[#DCE5EE]">
                      <PartImage src={listing.images?.[0]?.url} alt={listing.title} className="h-full w-full" />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <ConditionBadge condition={listing.condition} />
                        {dropped && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <TrendingDown className="h-3.5 w-3.5" />
                            Dropped {formatPKR(Math.abs(priceDiff))}!
                          </span>
                        )}
                      </div>

                      <Link to={`/products/${listing.id}`} className="mt-1.5 block text-base font-bold text-[#243447] hover:text-[#28566A]">
                        {listing.title}
                      </Link>

                      <div className="mt-2 flex flex-wrap items-baseline gap-4 text-xs">
                        <span>
                          Current Price: <strong className="text-base text-[#243447]">{formatPKR(listing.price)}</strong>
                        </span>
                        <span className="text-[#64748B]">
                          Saved Price: <strong>{formatPKR(wish.priceAtAdd)}</strong>
                        </span>
                        <span className={`font-semibold ${listing.stock > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                          {listing.stock > 0 ? `${listing.stock} in stock` : 'Out of stock'}
                        </span>
                      </div>

                      {/* Alert Preferences */}
                      <div className="mt-4 rounded-[10px] border border-[#DCE5EE] bg-[#FAF8F3] p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-xs font-bold text-[#243447]">
                            {wish.alertsEnabled ? <Bell className="h-3.5 w-3.5 text-[#28566A]" /> : <BellOff className="h-3.5 w-3.5 text-[#64748B]" />}
                            Alert Preferences
                          </span>
                          <button
                            type="button"
                            onClick={() => updateWishlistAlertPrefs(wish.id, { alertsEnabled: !wish.alertsEnabled })}
                            className="text-xs font-semibold text-[#28566A] hover:underline"
                          >
                            {wish.alertsEnabled ? 'Turn Alerts Off' : 'Turn Alerts On'}
                          </button>
                        </div>

                        {wish.alertsEnabled && (
                          <div className="mt-2.5 flex flex-wrap gap-4 text-xs text-[#243447]">
                            <label className="flex cursor-pointer items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={wish.priceDropAlert}
                                onChange={(e) => updateWishlistAlertPrefs(wish.id, { priceDropAlert: e.target.checked })}
                                className="accent-[#28566A]"
                              />
                              Price-drop alerts
                            </label>
                            <label className="flex cursor-pointer items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={wish.stockAlert}
                                onChange={(e) => updateWishlistAlertPrefs(wish.id, { stockAlert: e.target.checked })}
                                className="accent-[#28566A]"
                              />
                              Back-in-stock alerts
                            </label>
                            <label className="flex cursor-pointer items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={wish.inApp}
                                onChange={(e) => updateWishlistAlertPrefs(wish.id, { inApp: e.target.checked })}
                                className="accent-[#28566A]"
                              />
                              In-app
                            </label>
                            <label className="flex cursor-pointer items-center gap-1.5">
                              <input
                                type="checkbox"
                                checked={wish.email}
                                onChange={(e) => updateWishlistAlertPrefs(wish.id, { email: e.target.checked })}
                                className="accent-[#28566A]"
                              />
                              Email
                            </label>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-row gap-2 sm:flex-col sm:justify-start">
                      <Link to={`/products/${listing.id}`} className="btn-secondary py-2 text-xs">
                        View Product
                      </Link>
                      <button
                        type="button"
                        disabled={listing.stock <= 0}
                        onClick={() => addToCart(listing.id, 1)}
                        className="btn-primary py-2 text-xs"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" /> Add to Cart
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(listing.id)}
                        className="btn-secondary py-2 text-xs text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </BuyerPortalLayout>
  );
}
