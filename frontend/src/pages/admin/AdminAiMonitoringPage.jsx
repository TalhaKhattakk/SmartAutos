import React from 'react';
import { Activity } from 'lucide-react';
import { AdminLayout } from '../../layouts/AdminLayout';
import { ComingSoon, ComingSoonBadge } from '../../components/ComingSoon';
import { monitoringExample } from '../../components/AiExamples';
import { AI_SERVICES } from '../../constants/aiServices';

export function AdminAiMonitoringPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="card-surface p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Activity className="h-5 w-5 text-[#28566A]" />
            <h1 className="text-xl font-bold text-[#243447]">AI Service Monitoring</h1>
            <ComingSoonBadge />
          </div>
          <p className="mt-1 text-xs text-[#64748B]">
            Health and response-time monitoring starts once the AI services are built. The marketplace currently uses the fallback listed for each one.
          </p>
        </div>

        <ComingSoon
          title="Service Health"
          description="Will show whether each AI service is online and how fast it responds."
          action="Check All Services"
          example={monitoringExample}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {AI_SERVICES.map((service) => (
            <div key={service.id} className="card-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#243447]">{service.name}</h2>
                <ComingSoonBadge />
              </div>
              <p className="mt-2 text-xs text-[#64748B]">{service.fallback}</p>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
