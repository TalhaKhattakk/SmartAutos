import React, { useState } from 'react';
import { Check, Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { useApp } from '../../hooks/useApp';
import { ConfirmModal, Modal } from '../../components/Modal';
import { slugify } from '../../utils/formatters';

export function AdminVehiclesPage() {
  const {
    vehicleCatalogue,
    vehicleRequests,
    adminSaveVehicleModel,
    adminDeleteVehicleModel,
    adminResolveVehicleRequest,
  } = useApp();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ id: '', make: '', model: '', yearsText: '2018, 2019, 2020, 2021, 2022, 2023', variantsText: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = vehicleCatalogue.filter((v) =>
    `${v.make} ${v.model}`.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setForm({ id: '', make: '', model: '', yearsText: '2018, 2019, 2020, 2021, 2022, 2023', variantsText: 'Base, Standard' });
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setForm({
      id: v.id,
      make: v.make,
      model: v.model,
      yearsText: v.years.join(', '),
      variantsText: v.variants.join(', '),
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const years = form.yearsText.split(',').map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n) && n > 1950);
    const variants = form.variantsText.split(',').map((s) => s.trim()).filter(Boolean);
    adminSaveVehicleModel({ id: form.id, make: form.make.trim(), model: form.model.trim(), years, variants });
    setModalOpen(false);
  };

  const pendingVehRequests = vehicleRequests.filter((r) => r.status === 'Pending');

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">Vehicle Catalogue Management</h1>
            <p className="mt-1 text-xs text-[#64748B]">
              Maintain supported vehicle makes, models, years, and variants. Changes sync directly with vehicle selectors and My Garage.
            </p>
          </div>
          <button type="button" onClick={openAdd} className="btn-primary py-2 text-xs">
            <Plus className="h-4 w-4" /> Add Vehicle Model
          </button>
        </div>

        {pendingVehRequests.length > 0 && (
          <div className="card-surface border-amber-200 bg-amber-50/50 p-5">
            <h2 className="text-sm font-bold text-[#243447]">Buyer Vehicle-Addition Requests ({pendingVehRequests.length})</h2>
            <div className="mt-3 space-y-2">
              {pendingVehRequests.map((req) => (
                <div key={req.id} className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#DCE5EE] bg-white p-3 text-xs">
                  <div>
                    <p className="font-bold text-[#243447]">{req.make} {req.model} ({req.year} • {req.variant})</p>
                    <p className="text-[#64748B]">Requested by {req.userName} • {req.notes}</p>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => adminResolveVehicleRequest(req.id, true)} className="btn-primary py-1 text-xs">
                      <Check className="h-3.5 w-3.5" /> Approve &amp; Add
                    </button>
                    <button type="button" onClick={() => adminResolveVehicleRequest(req.id, false)} className="btn-secondary py-1 text-xs text-red-600">
                      <X className="h-3.5 w-3.5" /> Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="card-surface p-4">
          <div className="relative mb-4 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search make or model..."
              className="input-field py-2 pl-9 text-xs"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/60 text-[11px] font-bold uppercase text-[#243447]">
                  <th className="px-4 py-3">Make</th>
                  <th className="px-4 py-3">Model</th>
                  <th className="px-4 py-3">Years</th>
                  <th className="px-4 py-3">Variants</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5EE]">
                {filtered.map((v) => (
                  <tr key={v.id}>
                    <td className="px-4 py-3 font-bold">{v.make}</td>
                    <td className="px-4 py-3 font-semibold">{v.model}</td>
                    <td className="px-4 py-3 text-[#64748B]">{v.years[0]} – {v.years[v.years.length - 1]} ({v.years.length})</td>
                    <td className="px-4 py-3 text-[#64748B]">{v.variants.join(', ')}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => openEdit(v)} className="rounded p-1.5 text-[#28566A] hover:bg-[#E8F1FA]"><Edit2 className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setDeleteTarget(v)} className="rounded p-1.5 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'Edit Vehicle Model' : 'Add Vehicle Model'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text text-xs">Make *</label>
              <input type="text" required value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text text-xs">Model *</label>
              <input type="text" required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label-text text-xs">Manufacturing Years (comma-separated) *</label>
            <input type="text" required value={form.yearsText} onChange={(e) => setForm({ ...form, yearsText: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text text-xs">Variants (comma-separated) *</label>
            <input type="text" required value={form.variantsText} onChange={(e) => setForm({ ...form, variantsText: e.target.value })} className="input-field" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => adminDeleteVehicleModel(deleteTarget.id)}
        title="Delete Vehicle Model"
        message={`Delete ${deleteTarget?.make} ${deleteTarget?.model}? Records referenced by active listings cannot be deleted.`}
        confirmLabel="Delete"
        danger={true}
      />
    </AdminLayout>
  );
}

export function AdminCategoriesPage() {
  const { categories, adminSaveCategory, adminDeleteCategory } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ id: '', name: '', description: '', artworkKey: 'engine' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    adminSaveCategory({ ...form, slug: slugify(form.name) });
    setModalOpen(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="card-surface flex items-center justify-between p-5">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">Spare Parts Categories</h1>
            <p className="mt-1 text-xs text-[#64748B]">Manage categories displayed on the homepage, search filters, and listing forms.</p>
          </div>
          <button type="button" onClick={() => { setForm({ id: '', name: '', description: '', artworkKey: 'engine' }); setModalOpen(true); }} className="btn-primary py-2 text-xs">
            <Plus className="h-4 w-4" /> Add Category
          </button>
        </div>

        <div className="card-surface overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/60 text-[11px] font-bold uppercase text-[#243447]">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE5EE]">
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-bold">{c.name}</td>
                  <td className="px-4 py-3 font-mono text-[#64748B]">{c.slug}</td>
                  <td className="px-4 py-3 text-[#64748B]">{c.description}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => { setForm(c); setModalOpen(true); }} className="rounded p-1.5 text-[#28566A] hover:bg-[#E8F1FA]"><Edit2 className="h-4 w-4" /></button>
                      <button type="button" onClick={() => setDeleteTarget(c)} className="rounded p-1.5 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text text-xs">Category Name *</label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text text-xs">Description *</label>
            <input type="text" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => adminDeleteCategory(deleteTarget.id)}
        title="Delete Category"
        message={`Delete category "${deleteTarget?.name}"? Categories used by active listings cannot be deleted.`}
        confirmLabel="Delete"
        danger={true}
      />
    </AdminLayout>
  );
}

export function AdminBrandsPage() {
  const { brands, adminSaveBrand, adminDeleteBrand } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ id: '', name: '', country: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    adminSaveBrand(form);
    setModalOpen(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="card-surface flex items-center justify-between p-5">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">Spare Parts Brands</h1>
            <p className="mt-1 text-xs text-[#64748B]">Manage OEM and aftermarket spare parts manufacturers.</p>
          </div>
          <button type="button" onClick={() => { setForm({ id: '', name: '', country: '' }); setModalOpen(true); }} className="btn-primary py-2 text-xs">
            <Plus className="h-4 w-4" /> Add Brand
          </button>
        </div>

        <div className="card-surface overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/60 text-[11px] font-bold uppercase text-[#243447]">
                <th className="px-4 py-3">Brand Name</th>
                <th className="px-4 py-3">Origin / Region</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE5EE]">
              {brands.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-bold">{b.name}</td>
                  <td className="px-4 py-3 text-[#64748B]">{b.country}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button type="button" onClick={() => { setForm(b); setModalOpen(true); }} className="rounded p-1.5 text-[#28566A] hover:bg-[#E8F1FA]"><Edit2 className="h-4 w-4" /></button>
                      <button type="button" onClick={() => setDeleteTarget(b)} className="rounded p-1.5 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'Edit Brand' : 'Add Brand'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text text-xs">Brand Name *</label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="label-text text-xs">Origin / Country *</label>
            <input type="text" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="input-field" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => adminDeleteBrand(deleteTarget.id)}
        title="Delete Brand"
        message={`Delete brand "${deleteTarget?.name}"? Brands linked to active listings cannot be deleted.`}
        confirmLabel="Delete"
        danger={true}
      />
    </AdminLayout>
  );
}

export function AdminFitmentPage() {
  const { fitments, categories, brands, vehicleCatalogue, adminSaveFitment, adminDeleteFitment } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    id: '',
    partCategory: categories[0]?.name || 'Brakes',
    partNumber: '',
    oemNumber: '',
    brand: brands[0]?.name || 'Toyota Genuine',
    make: vehicleCatalogue[0]?.make || 'Toyota',
    model: vehicleCatalogue[0]?.model || 'Corolla',
    yearFrom: 2014,
    yearTo: 2023,
    variant: 'All',
    notes: '',
  });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = fitments.filter((f) =>
    `${f.partNumber} ${f.oemNumber} ${f.make} ${f.model} ${f.partCategory}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = (e) => {
    e.preventDefault();
    adminSaveFitment({ ...form, yearFrom: Number(form.yearFrom), yearTo: Number(form.yearTo) });
    setModalOpen(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h1 className="text-xl font-bold text-[#243447]">Fitment Catalogue Management</h1>
            <p className="mt-1 text-xs text-[#64748B]">
              Maintain verified part-to-vehicle fitment records used by the AI Compatibility Checker.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setForm({
                id: '',
                partCategory: categories[0]?.name || 'Brakes',
                partNumber: '',
                oemNumber: '',
                brand: brands[0]?.name || 'Toyota Genuine',
                make: vehicleCatalogue[0]?.make || 'Toyota',
                model: vehicleCatalogue[0]?.model || 'Corolla',
                yearFrom: 2016,
                yearTo: 2023,
                variant: 'All',
                notes: '',
              });
              setModalOpen(true);
            }}
            className="btn-primary py-2 text-xs"
          >
            <Plus className="h-4 w-4" /> Add Fitment Record
          </button>
        </div>

        <div className="card-surface p-4">
          <div className="relative mb-4 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search part #, OEM, make, or model..."
              className="input-field py-2 pl-9 text-xs"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#DCE5EE] bg-[#E8F1FA]/60 text-[11px] font-bold uppercase text-[#243447]">
                  <th className="px-4 py-3">Part # / OEM</th>
                  <th className="px-4 py-3">Category &amp; Brand</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Years</th>
                  <th className="px-4 py-3">Variant</th>
                  <th className="px-4 py-3">Notes</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5EE]">
                {filtered.map((f) => (
                  <tr key={f.id}>
                    <td className="px-4 py-3 font-mono">
                      <p className="font-bold text-[#243447]">{f.partNumber}</p>
                      <p className="text-[11px] text-[#64748B]">{f.oemNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{f.partCategory}</p>
                      <p className="text-[11px] text-[#64748B]">{f.brand}</p>
                    </td>
                    <td className="px-4 py-3 font-bold">{f.make} {f.model}</td>
                    <td className="px-4 py-3">{f.yearFrom} – {f.yearTo}</td>
                    <td className="px-4 py-3">{f.variant}</td>
                    <td className="px-4 py-3 text-[#64748B]">{f.notes}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => { setForm(f); setModalOpen(true); }} className="rounded p-1.5 text-[#28566A] hover:bg-[#E8F1FA]"><Edit2 className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setDeleteTarget(f)} className="rounded p-1.5 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'Edit Fitment Record' : 'Add Fitment Record'}>
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text text-xs">Part Category *</label>
              <select value={form.partCategory} onChange={(e) => setForm({ ...form, partCategory: e.target.value })} className="input-field py-2 text-xs">
                {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text text-xs">Brand *</label>
              <select value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input-field py-2 text-xs">
                {brands.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text text-xs">Part Number *</label>
              <input type="text" required value={form.partNumber} onChange={(e) => setForm({ ...form, partNumber: e.target.value })} className="input-field py-2 text-xs" />
            </div>
            <div>
              <label className="label-text text-xs">OEM Cross-Ref #</label>
              <input type="text" value={form.oemNumber} onChange={(e) => setForm({ ...form, oemNumber: e.target.value })} className="input-field py-2 text-xs" />
            </div>
            <div>
              <label className="label-text text-xs">Make *</label>
              <input type="text" required value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} className="input-field py-2 text-xs" />
            </div>
            <div>
              <label className="label-text text-xs">Model *</label>
              <input type="text" required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="input-field py-2 text-xs" />
            </div>
            <div>
              <label className="label-text text-xs">Start Year *</label>
              <input type="number" required value={form.yearFrom} onChange={(e) => setForm({ ...form, yearFrom: e.target.value })} className="input-field py-2 text-xs" />
            </div>
            <div>
              <label className="label-text text-xs">End Year *</label>
              <input type="number" required value={form.yearTo} onChange={(e) => setForm({ ...form, yearTo: e.target.value })} className="input-field py-2 text-xs" />
            </div>
          </div>
          <div>
            <label className="label-text text-xs">Variant *</label>
            <input type="text" required value={form.variant} onChange={(e) => setForm({ ...form, variant: e.target.value })} className="input-field py-2 text-xs" placeholder="All or specific variant" />
          </div>
          <div>
            <label className="label-text text-xs">Compatibility Notes</label>
            <input type="text" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input-field py-2 text-xs" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Save Record</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => adminDeleteFitment(deleteTarget.id)}
        title="Delete Fitment Record"
        message={`Delete fitment record ${deleteTarget?.partNumber} for ${deleteTarget?.make} ${deleteTarget?.model}? Records used by active listings are protected.`}
        confirmLabel="Delete"
        danger={true}
      />
    </AdminLayout>
  );
}
