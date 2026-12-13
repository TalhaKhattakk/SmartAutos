import React from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, Heart, ShoppingCart, Star } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { formatPKR } from '../utils/formatters';
import { ConditionBadge } from './Badges';
import { PartImage } from './PartImage';

export function ProductCard({ listing }) {
  const { users, reviews, addToCart, wishlist, toggleWishlist, compareIds, toggleCompare, currentUser } = useApp();

  const seller = users.find((u) => u.id === listing.sellerId);
  const own = reviews.filter((r) => r.listingId === listing.id);
  const rating = own.length ? own.reduce((sum, r) => sum + r.productRating, 0) / own.length : 0;

  const isWishlisted = Boolean(currentUser && wishlist.some((w) => w.userId === currentUser.id && w.listingId === listing.id));
  const isCompared = compareIds.includes(listing.id);
  const isPurchasable = listing.status === 'Published' && listing.stock > 0;

  const iconButton = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border transition-colors';

  return (
    <article className="card-surface flex h-full flex-col overflow-hidden transition-shadow hover:shadow-elevated">
      <div className="relative h-44 bg-[#F3F7FB]">
        <Link to={`/products/${listing.id}`} className="block h-full w-full">
          <PartImage src={listing.images?.[0]?.url} alt={listing.title} className="h-full w-full" />
        </Link>
        <div className="pointer-events-none absolute left-2.5 top-2.5">
          <ConditionBadge condition={listing.condition} />
        </div>
        <button
          type="button"
          onClick={() => toggleWishlist(listing.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-pressed={isWishlisted}
          title={isWishlisted ? 'Saved' : 'Save'}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-[#DCE5EE] bg-white"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-red-600 text-red-600' : 'text-[#64748B]'}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <Link
          to={`/products/${listing.id}`}
          className="line-clamp-2 min-h-[40px] text-sm font-semibold text-[#243447] hover:text-[#28566A]"
        >
          {listing.title}
        </Link>

        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="text-lg font-extrabold text-[#243447]">{formatPKR(listing.price)}</p>
          {own.length > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#243447]">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {rating.toFixed(1)}
            </span>
          )}
        </div>

        <p className="mt-1 truncate text-xs text-[#64748B]">{seller?.businessName || seller?.name}</p>
        {listing.stock <= 0 && <p className="mt-1 text-xs font-semibold text-red-600">Out of stock</p>}

        <div className="mt-auto flex items-center gap-2 pt-4">
          <button
            type="button"
            onClick={() => addToCart(listing.id, 1)}
            disabled={!isPurchasable || currentUser?.activeRole === 'administrator'}
            className="btn-primary h-9 flex-1 py-0 text-xs"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add to Cart
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(listing.id)}
            aria-label={isCompared ? 'Remove from comparison' : 'Compare'}
            aria-pressed={isCompared}
            title={isCompared ? 'Added to comparison' : 'Compare'}
            className={`${iconButton} ${isCompared ? 'border-[#28566A] bg-[#E8F1FA] text-[#28566A]' : 'border-[#DCE5EE] text-[#64748B] hover:bg-[#FAF8F3]'}`}
          >
            <GitCompare className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
