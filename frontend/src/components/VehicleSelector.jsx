import React, { useMemo } from 'react';
import { Car } from 'lucide-react';
import { useApp } from '../hooks/useApp';

export function VehicleSelector({
  value,
  onChange,
  showGarageOption = true,
  compact = false,
  allowAllVariant = false,
}) {
  const { vehicleCatalogue, userVehicles, currentUser } = useApp();

  const makes = useMemo(
    () => [...new Set(vehicleCatalogue.map((v) => v.make))],
    [vehicleCatalogue]
  );

  const models = useMemo(
    () =>
      value?.make
        ? vehicleCatalogue.filter((v) => v.make === value.make).map((v) => v.model)
        : [],
    [vehicleCatalogue, value?.make]
  );

  const selectedEntry = useMemo(
    () => vehicleCatalogue.find((v) => v.make === value?.make && v.model === value?.model),
    [vehicleCatalogue, value?.make, value?.model]
  );

  const years = selectedEntry?.years || [];
  const variants = selectedEntry?.variants || [];

  const handleGarageSelect = (e) => {
    const vehId = e.target.value;
    if (!vehId) return;
    const found = userVehicles.find((v) => v.id === vehId);
    if (found) {
      onChange({
        id: found.id,
        make: found.make,
        model: found.model,
        year: found.year,
        variant: found.variant,
      });
    }
  };

  return (
    <div className="space-y-3">
      {showGarageOption && currentUser && userVehicles.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#DCE5EE] bg-[#E8F1FA]/70 px-3 py-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#243447]">
            <Car className="h-4 w-4 text-[#28566A]" />
            <span>Select from My Garage:</span>
          </div>
          <select
            aria-label="Select vehicle from My Garage"
            value={value?.id || ''}
            onChange={handleGarageSelect}
            className="rounded-[8px] border border-[#DCE5EE] bg-white px-2.5 py-1.5 text-xs font-medium text-[#243447]"
          >
            <option value="">-- Choose saved vehicle --</option>
            {userVehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.make} {v.model} {v.year} ({v.variant}){v.isDefault ? ' ★ Default' : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className={`grid grid-cols-1 gap-3 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
        <div>
          <label className="label-text text-xs">Make</label>
          <select
            aria-label="Vehicle Make"
            value={value?.make || ''}
            onChange={(e) =>
              onChange({
                make: e.target.value,
                model: '',
                year: '',
                variant: '',
              })
            }
            className="input-field py-2 text-sm"
          >
            <option value="">Select Make</option>
            {makes.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label-text text-xs">Model</label>
          <select
            aria-label="Vehicle Model"
            value={value?.model || ''}
            disabled={!value?.make}
            onChange={(e) =>
              onChange({
                ...value,
                model: e.target.value,
                year: '',
                variant: '',
              })
            }
            className="input-field py-2 text-sm"
          >
            <option value="">Select Model</option>
            {models.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label-text text-xs">Year</label>
          <select
            aria-label="Vehicle Year"
            value={value?.year || ''}
            disabled={!value?.model}
            onChange={(e) =>
              onChange({
                ...value,
                year: e.target.value ? Number(e.target.value) : '',
              })
            }
            className="input-field py-2 text-sm"
          >
            <option value="">Select Year</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label-text text-xs">Variant</label>
          <select
            aria-label="Vehicle Variant"
            value={value?.variant || ''}
            disabled={!value?.model}
            onChange={(e) =>
              onChange({
                ...value,
                variant: e.target.value,
              })
            }
            className="input-field py-2 text-sm"
          >
            <option value="">Select Variant</option>
            {allowAllVariant && <option value="All">All Variants</option>}
            {variants.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
