'use client';

import React, { useEffect, useState } from 'react';
import { StatusBadge } from './Badge';
import { exportEmployerShortlistExcel } from '@/lib/utils/excel-export';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '@/lib/utils/whatsapp';
import {
  X,
  FileSpreadsheet,
  ShieldCheck,
  Users,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Printer,
  RefreshCw,
} from 'lucide-react';

interface BatchShortlistModalProps {
  opportunity: any;
  onClose: () => void;
  onAction: (action: string, payload: Record<string, any>) => Promise<any>;
}

export function BatchShortlistModal({
  opportunity,
  onClose,
  onAction,
}: BatchShortlistModalProps) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [filter, setFilter] = useState<'ALL' | 'ELIGIBLE' | 'REQUIRES_REVIEW'>('ALL');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [maskContacts, setMaskContacts] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const runScan = async () => {
    setLoading(true);
    const res = await onAction('EVALUATE_BATCH_SHORTLIST', {
      opportunity_id: opportunity.id,
    });
    if (res) {
      setData(res);
      const autoEligible = (res.candidates || [])
        .filter((c: any) => c.system_decision === 'ELIGIBLE' && !c.already_matched)
        .map((c: any) => c.client_id);
      setSelectedIds(autoEligible);
    }
    setLoading(false);
  };

  useEffect(() => {
    runScan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opportunity.id]);

  const candidates = (data?.candidates || []).filter((c: any) => {
    if (filter === 'ALL') return true;
    return c.system_decision === filter;
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const exportCandidates =
    selectedIds.length > 0
      ? (data?.candidates || []).filter((c: any) => selectedIds.includes(c.client_id))
      : candidates;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-6xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between print:hidden">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-mono font-bold text-xs">
                {opportunity.reference_code}
              </span>
              <h2 className="font-bold text-base">
                Batch Auto-Shortlist &amp; Employer Dossier Engine
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              {opportunity.employer_name} — <strong>{opportunity.job_title}</strong> (
              {opportunity.city ? `${opportunity.city}, ` : ''}
              {opportunity.country}) • Salary: {opportunity.salary_currency}{' '}
              {Number(opportunity.salary_minimum || 0).toLocaleString()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls Bar */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg font-bold ${
                filter === 'ALL' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-300'
              }`}
            >
              All Scanned ({data?.total_scanned ?? 0})
            </button>
            <button
              onClick={() => setFilter('ELIGIBLE')}
              className={`px-3 py-1.5 rounded-lg font-bold ${
                filter === 'ELIGIBLE'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white border border-slate-300 text-emerald-800'
              }`}
            >
              Eligible ({data?.eligible_count ?? 0})
            </button>
            <button
              onClick={() => setFilter('REQUIRES_REVIEW')}
              className={`px-3 py-1.5 rounded-lg font-bold ${
                filter === 'REQUIRES_REVIEW'
                  ? 'bg-amber-600 text-white'
                  : 'bg-white border border-slate-300 text-amber-800'
              }`}
            >
              Compliance Review ({data?.review_count ?? 0})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-950 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={maskContacts}
                onChange={(e) => setMaskContacts(e.target.checked)}
              />
              <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
              Mask Phones/Emails (Anti-Poaching)
            </label>

            <button
              disabled={exportCandidates.length === 0}
              onClick={() =>
                exportEmployerShortlistExcel(opportunity, exportCandidates, maskContacts)
              }
              className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 text-white font-bold flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Export Employer Shortlist (.xlsx)
            </button>

            <button
              disabled={exportCandidates.length === 0}
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-white font-bold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Dossier
            </button>

            <button
              disabled={selectedIds.length === 0 || submitting}
              onClick={async () => {
                setSubmitting(true);
                await onAction('BULK_CREATE_JOB_MATCHES', {
                  opportunity_id: opportunity.id,
                  client_ids: selectedIds,
                });
                await runScan();
                setSubmitting(false);
              }}
              className="px-4 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 text-white font-bold flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Shortlist Selected ({selectedIds.length})
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 text-xs">
          {loading ? (
            <div className="py-16 text-center text-slate-500 space-y-2">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-700" />
              <p className="font-semibold">
                Scanning master client pool against {opportunity.employer_name} criteria...
              </p>
            </div>
          ) : candidates.length === 0 ? (
            <div className="py-16 text-center text-slate-500 space-y-2 border border-dashed border-slate-200 rounded-xl">
              <Users className="w-8 h-8 mx-auto text-slate-400" />
              <p className="font-bold text-slate-700">No Matching Clients Found</p>
              <p className="text-[11px] text-slate-400">
                Register real candidates in Module 2 (Clients) or convert inbound leads from
                travels.kiastartupconsult.com to run batch auto-shortlisting.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                    <th className="py-2.5 px-3 print:hidden">Select</th>
                    <th className="py-2.5 px-3">Candidate</th>
                    <th className="py-2.5 px-3">Profile &amp; License</th>
                    <th className="py-2.5 px-3">Passport</th>
                    <th className="py-2.5 px-3">Score &amp; Decision</th>
                    <th className="py-2.5 px-3">Criteria Breakdown</th>
                    <th className="py-2.5 px-3 text-right print:hidden">Quick Outreach</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {candidates.map((c: any) => {
                    const waUrl = buildWhatsAppUrl(
                      c.phone,
                      buildWhatsAppMessage('INTERVIEW_CALLUP', {
                        clientName: c.full_name,
                        referenceCode: c.reference_code,
                        detail: `${opportunity.employer_name} — ${opportunity.job_title} (${opportunity.country})`,
                      })
                    );
                    return (
                      <tr key={c.client_id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3 print:hidden">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(c.client_id)}
                            onChange={() => toggleSelect(c.client_id)}
                            className="w-4 h-4"
                          />
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-mono font-bold text-blue-800">
                            {c.reference_code}
                          </div>
                          <div className="font-bold text-slate-900">{c.full_name}</div>
                          <div className="text-slate-500">
                            {c.gender} • {c.age ?? '?'} yrs •{' '}
                            {maskContacts ? 'Contact Masked' : c.phone}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold">{c.profession || '—'}</div>
                          <div className="text-slate-500">
                            {c.education_level} • {c.years_of_experience}y exp
                            {c.driving_license ? ` • Lic ${c.license_class}` : ''}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge value={c.passport_status} />
                          {c.passport_expiry_date && (
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              Exp: {c.passport_expiry_date}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          <div className="text-sm font-black text-slate-900">
                            {c.match_score}/100
                          </div>
                          <StatusBadge value={c.system_decision} />
                          {c.already_matched && (
                            <div className="text-[10px] font-bold text-blue-700 mt-0.5">
                              ✓ Matched ({c.existing_match_ref})
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 max-w-xs space-y-0.5">
                          <div className="text-emerald-700">
                            ✓ {c.matched_requirements.join(', ') || 'None'}
                          </div>
                          {c.missing_requirements.length > 0 && (
                            <div className="text-rose-600">
                              ✗ {c.missing_requirements.join(', ')}
                            </div>
                          )}
                          {c.compliance_flags.length > 0 && (
                            <div className="text-amber-700 font-semibold flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 shrink-0" />
                              {c.compliance_flags.join(' | ')}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right print:hidden">
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() =>
                                onAction('LOG_COMMUNICATION', {
                                  client_id: c.client_id,
                                  channel: 'WhatsApp',
                                  purpose: `Vacancy Shortlist Notification (${opportunity.reference_code})`,
                                  message_notes: `Notified ${c.full_name} about ${opportunity.employer_name} — ${opportunity.job_title} via WhatsApp.`,
                                  outcome: 'WhatsApp link opened',
                                  delivery_verification: 'DEEP_LINK_OPENED',
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                            >
                              <MessageSquare className="w-3 h-3" /> WhatsApp
                            </a>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
