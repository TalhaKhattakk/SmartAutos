import React, { useCallback, useEffect, useState } from 'react';
import { Activity } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { ComingSoonBadge } from '../../components/ComingSoon';
import { AI_SERVICES } from '../../constants/aiServices';
import { adminApi } from '../../services/api';

export function AdminAiMonitoringPage() {
  const [health, setHealth] = useState(null);

  const check = useCallback(() => {
    setHealth(null);
    adminApi
      .aiHealth()
      .then(setHealth)
      .catch(() => setHealth({ online: false, ms: null }));
  }, []);

  useEffect(check, [check]);

  const status = health && (health.online ? `Online · ${health.ms} ms` : 'Offline');

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-6">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#28566A]" />
              <h1 className="text-xl font-bold text-[#243447]">AI Service Monitoring</h1>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">The compatibility and fraud checks share one service. The others are not built yet.</p>
          </div>
          <button type="button" onClick={check} className="btn-secondary py-2 text-xs">
            Check again
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {AI_SERVICES.map((service) => (
            <div key={service.id} className="card-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#243447]">{service.name}</h2>
                {service.live ? (
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                      health?.online ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-red-300 bg-red-50 text-red-800'
                    }`}
                  >
                    {status || 'Checking…'}
                  </span>
                ) : (
                  <ComingSoonBadge />
                )}
              </div>
              <p className="mt-2 text-xs text-[#64748B]">{service.note}</p>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
