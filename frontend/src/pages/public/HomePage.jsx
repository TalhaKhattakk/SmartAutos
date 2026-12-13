import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { VehicleSelector } from '../../components/VehicleSelector';
import { CategoryCard } from '../../components/CategoryCard';
import { ProductCard } from '../../components/ProductCard';

const STEPS = [
  { title: 'Find your part', text: 'Choose your car or browse by category.' },
  { title: 'Order it', text: 'Pay cash on delivery or online.' },
  { title: 'Confirm receipt', text: 'Track the order, then rate the seller.' },
];

export function HomePage() {
  const { categories, listings, selectedVehicle, setSelectedVehicle, currentUser, switchRole } = useApp();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(selectedVehicle || { make: '', model: '', year: '', variant: '' });

  const published = useMemo(() => listings.filter((l) => l.status === 'Published'), [listings]);
  const latest = useMemo(
    () => published.filter((l) => l.stock > 0).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 8),
    [published]
  );

  const findParts = () => {
    if (!vehicle?.make) {
      navigate('/shop');
      return;
    }
    setSelectedVehicle(vehicle);
    const params = new URLSearchParams();
    ['make', 'model', 'year', 'variant'].forEach((key) => vehicle[key] && params.set(key, String(vehicle[key])));
    navigate(`/shop?${params.toString()}`);
  };

  const startSelling = () => {
    if (!currentUser) {
      navigate('/register?role=seller');
    } else if (currentUser.roles.includes('seller')) {
      if (currentUser.activeRole !== 'seller') switchRole('seller');
      navigate('/seller/listings/new');
    } else {
      navigate('/account/profile?enableSeller=1');
    }
  };

  return (
    <PublicLayout>
      <section className="border-b border-[#DCE5EE] bg-[#E8F1FA]">
        <div className="mx-auto max-w-5xl px-4 py-12 text-center sm:px-6 sm:py-16">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#243447] sm:text-4xl">
            Find the right part for your car
          </h1>
          <p className="mt-3 text-base text-[#64748B]">New, used and refurbished spare parts from sellers across Pakistan.</p>

          <div className="card-surface mt-8 p-5 text-left sm:p-6">
            <VehicleSelector value={vehicle} onChange={setVehicle} showGarageOption />
            <div className="mt-4 flex justify-end">
              <button type="button" onClick={findParts} className="btn-primary w-full sm:w-auto">
                <Search className="h-4 w-4" />
                Find Parts
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="text-xl font-bold text-[#243447]">Categories</h2>
          <Link to="/categories" className="text-sm font-semibold text-[#28566A] hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 className="text-xl font-bold text-[#243447]">Latest parts</h2>
          <Link to="/shop" className="text-sm font-semibold text-[#28566A] hover:underline">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {latest.map((item) => (
            <ProductCard key={item.id} listing={item} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <div key={step.title} className="flex gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#28566A] text-sm font-bold text-white">
                {index + 1}
              </span>
              <div>
                <h3 className="text-sm font-bold text-[#243447]">{step.title}</h3>
                <p className="mt-1 text-sm text-[#64748B]">{step.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <h2 className="text-base font-bold text-[#243447]">Can&apos;t find your part?</h2>
              <p className="mt-1 text-sm text-[#64748B]">Ask sellers for it.</p>
            </div>
            <Link to="/requests/new" className="btn-primary">
              Request a Part <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <h2 className="text-base font-bold text-[#243447]">Have parts to sell?</h2>
              <p className="mt-1 text-sm text-[#64748B]">List them in a few steps.</p>
            </div>
            <button type="button" onClick={startSelling} className="btn-secondary">
              Start Selling <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
