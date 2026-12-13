import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { Breadcrumbs } from '../../components/Breadcrumbs';
import { ProductCard } from '../../components/ProductCard';
import { VehicleSelector } from '../../components/VehicleSelector';
import { ComingSoonBadge } from '../../components/ComingSoon';
import { adviseOnProblem } from '../../utils/advisor';

const SYMPTOMS = ['Brake noise', 'Difficulty starting', 'Engine overheating', 'Engine vibration', 'Suspension noise', 'Weak headlights'];

export function CarAdvisorPage() {
  const { listings, selectedVehicle } = useApp();
  const [vehicle, setVehicle] = useState(selectedVehicle || { make: '', model: '', year: '', variant: '' });
  const [problem, setProblem] = useState('');
  const [picked, setPicked] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const toggle = (symptom) =>
    setPicked((current) => (current.includes(symptom) ? current.filter((s) => s !== symptom) : [...current, symptom]));

  const getAdvice = (e) => {
    e.preventDefault();
    if (!problem.trim() && picked.length === 0) {
      setError('Choose a symptom or describe the problem.');
      setResult(null);
      return;
    }
    setError('');
    setResult(adviseOnProblem({ text: problem, symptoms: picked, vehicle, listings }));
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Breadcrumbs items={[{ label: 'Car Problem Advisor' }]} />

        <form onSubmit={getAdvice} className="card-surface space-y-4 p-5 sm:p-6">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">Car Problem Advisor</h1>
            <p className="mt-1 text-sm text-[#64748B]">Tell us what is wrong to see likely causes and matching parts.</p>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
              Basic advice from keyword matching. AI diagnosis <ComingSoonBadge />
            </p>
          </div>

          <VehicleSelector value={vehicle} onChange={setVehicle} showGarageOption />

          <div className="flex flex-wrap gap-2">
            {SYMPTOMS.map((symptom) => (
              <button
                key={symptom}
                type="button"
                onClick={() => toggle(symptom)}
                aria-pressed={picked.includes(symptom)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                  picked.includes(symptom) ? 'border-[#28566A] bg-[#28566A] text-white' : 'border-[#DCE5EE] text-[#243447] hover:bg-[#E8F1FA]'
                }`}
              >
                {symptom}
              </button>
            ))}
          </div>

          <textarea
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            rows={3}
            className="input-field"
            placeholder="e.g. My car makes a squealing noise when I brake"
            aria-label="Describe the problem"
          />
          {error && <p role="alert" className="text-xs font-semibold text-red-600">{error}</p>}
          <button type="submit" className="btn-primary">Get Advice</button>
        </form>

        {result && (
          <div className="mt-6 space-y-6" aria-live="polite">
            {result.safetyCritical && (
              <p className="rounded-[10px] border border-red-300 bg-red-50 p-4 text-sm font-semibold text-red-900">
                This may involve a safety system. If the car feels unsafe, stop driving and see a mechanic.
              </p>
            )}

            <section>
              <h2 className="mb-3 text-base font-bold text-[#243447]">Likely causes</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {result.causes.map((cause) => (
                  <div key={cause.component} className="card-surface p-4">
                    <h3 className="text-sm font-bold text-[#243447]">{cause.component}</h3>
                    <p className="mt-1 text-xs text-[#64748B]">{cause.explanation}</p>
                    <Link
                      to={`/shop?category=${encodeURIComponent(cause.category)}`}
                      className="mt-2 inline-block text-xs font-semibold text-[#28566A] hover:underline"
                    >
                      Browse {cause.category}
                    </Link>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-[#64748B]">This is not a diagnosis. Ask a qualified mechanic before replacing parts.</p>
            </section>

            <section>
              <h2 className="mb-3 text-base font-bold text-[#243447]">
                Matching parts{vehicle.make ? ` for ${vehicle.make} ${vehicle.model}` : ''}
              </h2>
              {result.parts.length ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {result.parts.map((part) => (
                    <ProductCard key={part.id} listing={part} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#64748B]">
                  No matching parts in stock. <Link to="/requests/new" className="font-semibold text-[#28566A] underline">Post a part request</Link>.
                </p>
              )}
            </section>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
