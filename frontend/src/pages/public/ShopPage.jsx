import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { ProductCard } from '../../components/ProductCard';
import { Pagination } from '../../components/Pagination';
import { EmptyState } from '../../components/EmptyState';
import { VehicleSelector } from '../../components/VehicleSelector';

const PAGE_SIZE = 20;

export function ShopPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    categories,
    brands,
    listings,
    reviews,
    selectedVehicle,
    setSelectedVehicle,
  } = useApp();

  const categoryFromSlug = useMemo(
    () => (slug ? categories.find((c) => c.slug === slug)?.name || '' : ''),
    [slug, categories]
  );

  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [debouncedKw, setDebouncedKw] = useState(keyword);
  const [category, setCategory] = useState(categoryFromSlug || searchParams.get('category') || '');
  const [brand, setBrand] = useState(searchParams.get('brand') || '');
  const [condition, setCondition] = useState(searchParams.get('condition') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [warrantyOnly, setWarrantyOnly] = useState(searchParams.get('warranty') === '1');
  const [inStockOnly, setInStockOnly] = useState(searchParams.get('inStock') === '1');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'relevance');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [vehicleFilter, setVehicleFilter] = useState(() => ({
    make: searchParams.get('make') || selectedVehicle?.make || '',
    model: searchParams.get('model') || selectedVehicle?.model || '',
    year: searchParams.get('year') ? Number(searchParams.get('year')) : selectedVehicle?.year || '',
    variant: searchParams.get('variant') || selectedVehicle?.variant || '',
  }));

  useEffect(() => {
    if (categoryFromSlug) setCategory(categoryFromSlug);
  }, [categoryFromSlug]);

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null && qParam !== keyword) setKeyword(qParam);
    const condParam = searchParams.get('condition');
    if (condParam !== null) setCondition(condParam);
    const makeParam = searchParams.get('make');
    if (makeParam) {
      setVehicleFilter((prev) => ({
        ...prev,
        make: makeParam,
        model: searchParams.get('model') || '',
        year: searchParams.get('year') ? Number(searchParams.get('year')) : '',
        variant: searchParams.get('variant') || '',
      }));
    }
  }, [searchParams]);

  // Debounced keyword search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKw(keyword);
      setPage(1);
    }, 220);
    return () => clearTimeout(timer);
  }, [keyword]);

  const handleVehicleChange = (v) => {
    setVehicleFilter(v);
    if (v?.make) setSelectedVehicle(v);
    setPage(1);
  };

  const clearAllFilters = () => {
    setKeyword('');
    setDebouncedKw('');
    setCategory('');
    setBrand('');
    setCondition('');
    setMinPrice('');
    setMaxPrice('');
    setWarrantyOnly(false);
    setInStockOnly(false);
    setVehicleFilter({ make: '', model: '', year: '', variant: '' });
    setSortBy('relevance');
    setPage(1);
    setSearchParams({});
  };

  const filtered = useMemo(() => {
    const kw = debouncedKw.trim().toLowerCase();
    // BR: Only publicly visible listings
    let results = listings.filter((l) =>
      ['Published', 'Published (Queued for Review)'].includes(l.status)
    );

    if (kw) {
      results = results.filter(
        (l) =>
          l.title.toLowerCase().includes(kw) ||
          l.brand.toLowerCase().includes(kw) ||
          l.category.toLowerCase().includes(kw) ||
          (l.partNumber && l.partNumber.toLowerCase().includes(kw)) ||
          (l.oemNumbers || []).some((o) => o.toLowerCase().includes(kw))
      );
    }

    if (category) results = results.filter((l) => l.category === category);
    if (brand) results = results.filter((l) => l.brand === brand);
    if (condition) results = results.filter((l) => l.condition === condition);
    if (minPrice !== '') results = results.filter((l) => l.price >= Number(minPrice));
    if (maxPrice !== '') results = results.filter((l) => l.price <= Number(maxPrice));
    if (warrantyOnly) results = results.filter((l) => (l.warrantyMonths || 0) > 0);
    if (inStockOnly) results = results.filter((l) => l.stock > 0);

    if (vehicleFilter?.make) {
      results = results.filter((l) => {
        if (l.universal) return true;
        const declaredMatch = (l.declaredFitments || []).some((f) => {
          if (f.make !== vehicleFilter.make) return false;
          if (vehicleFilter.model && f.model !== vehicleFilter.model) return false;
          if (vehicleFilter.year && (Number(vehicleFilter.year) < f.yearFrom || Number(vehicleFilter.year) > f.yearTo)) {
            return false;
          }
          if (vehicleFilter.variant && f.variant !== 'All' && f.variant !== vehicleFilter.variant) {
            return false;
          }
          return true;
        });
        return declaredMatch;
      });
    }

    // Sorting
    const getRating = (l) => {
      const revs = reviews.filter((r) => r.listingId === l.id);
      if (!revs.length) return 0;
      return revs.reduce((s, r) => s + r.productRating, 0) / revs.length;
    };

    if (sortBy === 'price-asc') results.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') results.sort((a, b) => b.price - a.price);
    else if (sortBy === 'newest') results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else if (sortBy === 'rating') results.sort((a, b) => getRating(b) - getRating(a));

    return results;
  }, [
    listings,
    debouncedKw,
    category,
    brand,
    condition,
    minPrice,
    maxPrice,
    warrantyOnly,
    inStockOnly,
    vehicleFilter,
    sortBy,
    reviews,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeChips = [
    keyword && { label: `Search: ${keyword}`, onClear: () => setKeyword('') },
    debouncedKw && { label: `Search: "${debouncedKw}"`, onClear: () => setKeyword('') },
    category && { label: `Category: ${category}`, onClear: () => setCategory('') },
    brand && { label: `Brand: ${brand}`, onClear: () => setBrand('') },
    condition && { label: `Condition: ${condition}`, onClear: () => setCondition('') },
    (minPrice || maxPrice) && {
      label: `Price: PKR ${minPrice || 0} – ${maxPrice || 'Any'}`,
      onClear: () => {
        setMinPrice('');
        setMaxPrice('');
      },
    },
    warrantyOnly && { label: 'Warranty Available', onClear: () => setWarrantyOnly(false) },
    inStockOnly && { label: 'In Stock Only', onClear: () => setInStockOnly(false) },
    vehicleFilter?.make && {
      label: `Vehicle: ${vehicleFilter.make} ${vehicleFilter.model || ''} ${vehicleFilter.year || ''}`.trim(),
      onClear: () => setVehicleFilter({ make: '', model: '', year: '', variant: '' }),
    },
  ].filter(Boolean);

  const FilterControls = () => (
    <div className="space-y-5">
      <div>
        <label className="label-text text-xs">Category</label>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="input-field py-2 text-xs"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label-text text-xs">Brand</label>
        <select
          value={brand}
          onChange={(e) => {
            setBrand(e.target.value);
            setPage(1);
          }}
          className="input-field py-2 text-xs"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.name}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="label-text text-xs">Condition</label>
        <div className="space-y-1.5">
          {['', 'New', 'Used', 'Refurbished'].map((cond) => (
            <label key={cond || 'all'} className="flex cursor-pointer items-center gap-2 text-xs text-[#243447]">
              <input
                type="radio"
                name="condition"
                checked={condition === cond}
                onChange={() => {
                  setCondition(cond);
                  setPage(1);
                }}
                className="accent-[#28566A]"
              />
              {cond || 'All Conditions'}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="label-text text-xs">Price Range (PKR)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            className="input-field py-2 text-xs"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            className="input-field py-2 text-xs"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#243447]">
          <input
            type="checkbox"
            checked={warrantyOnly}
            onChange={(e) => {
              setWarrantyOnly(e.target.checked);
              setPage(1);
            }}
            className="accent-[#28566A]"
          />
          Warranty available
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#243447]">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => {
              setInStockOnly(e.target.checked);
              setPage(1);
            }}
            className="accent-[#28566A]"
          />
          In stock only
        </label>
      </div>

      <div className="border-t border-[#DCE5EE] pt-4">
        <button type="button" onClick={clearAllFilters} className="btn-secondary w-full py-2 text-xs">
          Clear All Filters
        </button>
      </div>
    </div>
  );

  return (
    <PublicLayout>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Breadcrumbs
          items={[
            { label: 'Shop Parts', to: '/shop' },
            ...(category ? [{ label: category }] : []),
          ]}
        />

        <div className="card-surface mb-6 p-4">
          <p className="mb-3 text-sm font-bold text-[#243447]">Your car</p>
          <VehicleSelector value={vehicleFilter} onChange={handleVehicleChange} compact={false} />
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden w-64 shrink-0 lg:block">
            <div className="card-surface sticky top-20 p-5">
              <div className="mb-4 flex items-center gap-2 border-b border-[#DCE5EE] pb-3">
                <Filter className="h-4 w-4 text-[#28566A]" />
                <h2 className="text-sm font-bold text-[#243447]">Filters</h2>
              </div>
              <FilterControls />
            </div>
          </aside>

          {/* Results Area */}
          <div className="min-w-0 flex-1">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#64748B]">
                <strong className="text-[#243447]">{filtered.length}</strong> parts
              </p>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setMobileFiltersOpen(true)} className="btn-secondary py-1.5 text-xs lg:hidden">
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters ({activeChips.length})
                </button>
                <label htmlFor="sort-select" className="text-xs font-medium text-[#64748B]">
                  Sort by:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-[8px] border border-[#DCE5EE] bg-white px-3 py-1.5 text-xs font-semibold text-[#243447]"
                >
                  <option value="relevance">Relevance</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest</option>
                  <option value="rating">Rating</option>
                </select>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeChips.length > 0 && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {activeChips.map((chip, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5EE] bg-[#E8F1FA] px-3 py-1 text-xs font-medium text-[#243447]"
                  >
                    {chip.label}
                    <button type="button" onClick={chip.onClear} className="hover:text-red-600" aria-label="Remove filter">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-[#28566A] hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}

            {paginated.length === 0 ? (
              <EmptyState
                title="No matching spare parts found"
                description="Try relaxing your filters, clearing the selected vehicle, or post a spare part request so matched sellers can quote it for you."
                actions={
                  <>
                    <button type="button" onClick={clearAllFilters} className="btn-secondary">
                      Clear Filters
                    </button>
                    <Link to="/requests/new" className="btn-primary">
                      Request a Part
                    </Link>
                  </>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {paginated.map((item) => (
                    <ProductCard key={item.id} listing={item} />
                  ))}
                </div>
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  totalItems={filtered.length}
                  onPageChange={setPage}
                />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative ml-auto flex h-full w-80 max-w-[90vw] flex-col bg-white p-5 shadow-elevated">
            <div className="mb-4 flex items-center justify-between border-b border-[#DCE5EE] pb-3">
              <h2 className="text-sm font-bold text-[#243447]">Filters</h2>
              <button type="button" onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">
                <X className="h-5 w-5 text-[#64748B]" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <FilterControls />
            </div>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="btn-primary mt-4 w-full"
            >
              Apply Filters ({filtered.length})
            </button>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}
