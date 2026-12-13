import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Car, HelpCircle, Plus } from 'lucide-react';
import { BuyerPortalLayout } from '../../layouts/BuyerPortalLayout';
import { useApp } from '../../hooks/useApp';
import { VehicleCard } from '../../components/VehicleCard';
import { VehicleSelector } from '../../components/VehicleSelector';
import { ConfirmModal, Modal } from '../../components/Modal';
import { EmptyState } from '../../components/EmptyState';

export function MyGaragePage() {
  const {
    userVehicles,
    selectedVehicle,
    setSelectedVehicle,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    setDefaultVehicle,
    submitVehicleAdditionRequest,
    addToast,
  } = useApp();
  const navigate = useNavigate();

  const [formOpen, setFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [draft, setDraft] = useState({ make: '', model: '', year: '', variant: '', nickname: '', isDefault: false });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [reqForm, setReqForm] = useState({ make: '', model: '', year: '', variant: '', notes: '' });

  const openAdd = () => {
    setEditingVehicle(null);
    setDraft({ make: '', model: '', year: '', variant: '', nickname: '', isDefault: false });
    setFormOpen(true);
  };

  const openEdit = (veh) => {
    setEditingVehicle(veh);
    setDraft({
      make: veh.make,
      model: veh.model,
      year: veh.year,
      variant: veh.variant,
      nickname: veh.nickname || '',
      isDefault: veh.isDefault,
    });
    setFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft.make || !draft.model || !draft.year || !draft.variant) {
      addToast('Please select Make, Model, Year, and Variant from the supported catalogue.', 'error');
      return;
    }
    if (editingVehicle) {
      updateVehicle(editingVehicle.id, draft);
    } else {
      addVehicle(draft);
    }
    setFormOpen(false);
  };

  const handleFindParts = (veh) => {
    setSelectedVehicle(veh);
    navigate(
      `/shop?make=${encodeURIComponent(veh.make)}&model=${encodeURIComponent(veh.model)}&year=${veh.year}&variant=${encodeURIComponent(veh.variant)}`
    );
  };

  const handleRequestSubmit = (e) => {
    e.preventDefault();
    if (!reqForm.make.trim() || !reqForm.model.trim() || !reqForm.year || !reqForm.variant.trim()) {
      addToast('Please fill all vehicle details.', 'error');
      return;
    }
    submitVehicleAdditionRequest(reqForm);
    setReqForm({ make: '', model: '', year: '', variant: '', notes: '' });
    setRequestOpen(false);
  };

  return (
    <BuyerPortalLayout>
      <div className="space-y-6">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">My Garage</h1>
            <p className="mt-1 text-xs text-[#64748B]">
              Save your vehicles to pre-fill compatibility checks, search filters, part requests, and maintenance advice.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setRequestOpen(true)} className="btn-secondary py-2 text-xs">
              <HelpCircle className="h-3.5 w-3.5" />
              Vehicle Not Listed?
            </button>
            <button type="button" onClick={openAdd} className="btn-primary py-2 text-xs">
              <Plus className="h-4 w-4" />
              Add Vehicle
            </button>
          </div>
        </div>

        {userVehicles.length === 0 ? (
          <EmptyState
            icon={Car}
            title="Your Garage is Empty"
            description="Add your car's make, model, year, and variant to automatically check part compatibility across SmartAutos."
            actions={
              <button type="button" onClick={openAdd} className="btn-primary">
                <Plus className="h-4 w-4" />
                Add Your First Vehicle
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {userVehicles.map((veh) => (
              <VehicleCard
                key={veh.id}
                vehicle={veh}
                isSelected={selectedVehicle?.id === veh.id}
                onSelect={(v) => {
                  setSelectedVehicle(v);
                  addToast(`Active vehicle set to ${v.make} ${v.model} ${v.year}.`, 'info');
                }}
                onSetDefault={setDefaultVehicle}
                onEdit={openEdit}
                onDelete={(v) => setDeleteTarget(v)}
                onFindParts={handleFindParts}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Vehicle Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingVehicle ? 'Edit Vehicle' : 'Add Vehicle to My Garage'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <VehicleSelector
            value={draft}
            onChange={(val) => setDraft({ ...draft, ...val })}
            showGarageOption={false}
            compact={true}
          />
          <div>
            <label className="label-text text-xs">Nickname (optional)</label>
            <input
              type="text"
              value={draft.nickname}
              onChange={(e) => setDraft({ ...draft, nickname: e.target.value })}
              className="input-field"
              placeholder="e.g., Family Corolla"
            />
          </div>
          {!editingVehicle && (
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#243447]">
              <input
                type="checkbox"
                checked={draft.isDefault}
                onChange={(e) => setDraft({ ...draft, isDefault: e.target.checked })}
                className="accent-[#28566A]"
              />
              Set as default vehicle
            </label>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingVehicle ? 'Save Vehicle' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Request Unlisted Vehicle Modal */}
      <Modal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title="Request Vehicle Addition to Catalogue"
      >
        <form onSubmit={handleRequestSubmit} className="space-y-3">
          <p className="text-xs text-[#64748B]">
            If your vehicle is not yet in the SmartAutos catalogue, submit its details for administrator review.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text text-xs">Make *</label>
              <input
                type="text"
                required
                value={reqForm.make}
                onChange={(e) => setReqForm({ ...reqForm, make: e.target.value })}
                className="input-field py-2 text-xs"
                placeholder="e.g., Changan"
              />
            </div>
            <div>
              <label className="label-text text-xs">Model *</label>
              <input
                type="text"
                required
                value={reqForm.model}
                onChange={(e) => setReqForm({ ...reqForm, model: e.target.value })}
                className="input-field py-2 text-xs"
                placeholder="e.g., Alsvin"
              />
            </div>
            <div>
              <label className="label-text text-xs">Year *</label>
              <input
                type="number"
                required
                min="1980"
                max="2027"
                value={reqForm.year}
                onChange={(e) => setReqForm({ ...reqForm, year: e.target.value })}
                className="input-field py-2 text-xs"
                placeholder="2022"
              />
            </div>
            <div>
              <label className="label-text text-xs">Variant *</label>
              <input
                type="text"
                required
                value={reqForm.variant}
                onChange={(e) => setReqForm({ ...reqForm, variant: e.target.value })}
                className="input-field py-2 text-xs"
                placeholder="e.g., Lumiere DCT"
              />
            </div>
          </div>
          <div>
            <label className="label-text text-xs">Notes</label>
            <textarea
              rows={2}
              value={reqForm.notes}
              onChange={(e) => setReqForm({ ...reqForm, notes: e.target.value })}
              className="input-field py-2 text-xs"
              placeholder="Engine displacement or region notes"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setRequestOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Submit Request</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteVehicle(deleteTarget.id)}
        title="Remove Vehicle"
        message={
          deleteTarget
            ? `Are you sure you want to remove ${deleteTarget.make} ${deleteTarget.model} (${deleteTarget.year}) from My Garage?`
            : ''
        }
        confirmLabel="Remove Vehicle"
        danger={true}
      />
    </BuyerPortalLayout>
  );
}
