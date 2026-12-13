import React from 'react';
import { Car, CheckCircle2, Edit2, Search, Star, Trash2 } from 'lucide-react';

export function VehicleCard({ vehicle, isSelected, onSelect, onSetDefault, onEdit, onDelete, onFindParts }) {
  return (
    <div
      className={`card-surface flex flex-col justify-between p-5 transition-all ${
        isSelected ? 'border-[#28566A] ring-2 ring-[#28566A]/15' : ''
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#E8F1FA] text-[#28566A]">
              <Car className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#243447]">
                {vehicle.make} {vehicle.model}
              </h3>
              <p className="text-xs font-medium text-[#64748B]">
                Year {vehicle.year} • {vehicle.variant}
              </p>
            </div>
          </div>
          {vehicle.isDefault && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <Star className="h-3 w-3 fill-emerald-600 text-emerald-600" />
              Default Vehicle
            </span>
          )}
        </div>

        {vehicle.nickname && (
          <p className="mt-2.5 text-xs text-[#64748B]">Nickname: {vehicle.nickname}</p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#DCE5EE] pt-4">
        <button
          type="button"
          onClick={() => onFindParts?.(vehicle)}
          className="btn-primary flex-1 py-2 text-xs"
        >
          <Search className="h-3.5 w-3.5" />
          Find Parts
        </button>
        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(vehicle)}
            className={`btn-secondary py-2 text-xs ${isSelected ? 'border-[#28566A] bg-[#E8F1FA] text-[#28566A]' : ''}`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isSelected ? 'Active' : 'Use'}
          </button>
        )}
        {!vehicle.isDefault && onSetDefault && (
          <button
            type="button"
            onClick={() => onSetDefault(vehicle.id)}
            className="btn-secondary py-2 text-xs"
          >
            Set Default
          </button>
        )}
        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(vehicle)}
            className="rounded-[10px] border border-[#DCE5EE] p-2 text-[#64748B] hover:bg-[#E8F1FA] hover:text-[#243447]"
            aria-label="Edit vehicle"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(vehicle)}
            className="rounded-[10px] border border-[#DCE5EE] p-2 text-red-600 hover:bg-red-50"
            aria-label="Remove vehicle"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
