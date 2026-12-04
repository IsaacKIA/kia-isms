'use client';

import React, { useState } from 'react';
import { StatusBadge } from './Badge';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '@/lib/utils/whatsapp';
import {
  Globe,
  UserPlus,
  CheckCircle2,
  MessageSquare,
  Code2,
  Plus,
  ArrowRight,
  Copy,
} from 'lucide-react';

interface WebsiteBridgePanelProps {
  state: any;
  onAction: (action: string, payload: Record<string, any>) => Promise<any>;
  mode?: 'inbox' | 'developer';
}

export function WebsiteBridgePanel({
  state,
  onAction,
  mode = 'inbox',
}: WebsiteBridgePanelProps) {
  const [showAddLead, setShowAddLead] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [leadForm, setLeadForm] = useState({
    source: 'travels.kiastartupconsult.com',
    full_name: '',
    phone: '',
    email: '',
    service_interest: 'WORK ABROAD',
    target_country: 'United Arab Emirates',
    target_opportunity_ref: '',
    education_level: 'SHS/WASSCE',
    profession: '',
    has_passport: true,
    referral_agent_code: '',
    message_notes: '',
  });

  const leads = state.websiteLeads || [];
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://your-kia-isms.vercel.app';

  const copySnippet = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const leadWebhookSnippet = `// Submit form on travels.kiastartupconsult.com directly into KIA-ISMS
await fetch("${origin}/api/public/leads", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    source: "travels.kiastartupconsult.com",
    full_name: "Kwame Mensah",
    phone: "0244123456",
    email: "kwame@example.com",
    service_interest: "WORK ABROAD", // or STUDY ABROAD, VISIT VISA, AIR TICKETING
    target_country: "United Arab Emirates",
    target_opportunity_ref: "JOB-000001",
    has_passport: true,
    referral_agent_code: "AGT-001", // optional field agent code
    message_notes: "Interested in Ejadah hospitality role"
  })
});`;

  const catalogSnippet = `// Fetch Live Open Jobs & Partner Schools on travels.kiastartupconsult.com
const res = await fetch("${origin}/api/public/catalog");
const { job_opportunities, study_programmes } = await res.json();`;

  const trackSnippet = `// Live Client Status Lookup widget on travels.kiastartupconsult.com/track
const res = await fetch("${origin}/api/public/track", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ client_ref: "KSC-000001", phone: "0244123456" })
});`;

  if (mode === 'developer') {
    return (
      <div className="bg-white p-5 rounded-2xl border-2 border-blue-700 shadow-sm space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Globe className="w-5 h-5 text-blue-700" />
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                Website Integration Bridge — travels.kiastartupconsult.com ↔ KIA-ISMS APIs
              </h3>
              <p className="text-slate-500 text-[11px]">
                Connect your public website directly to KIA-ISMS so forms land in the Leads Inbox, open jobs/schools sync automatically, and clients track status on your domain.
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-bold text-[10px]">
            CORS Enabled • Ready for Production
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[
            {
              key: 'leads',
              title: '1. Inbound Lead Capture Webhook',
              endpoint: 'POST /api/public/leads',
              desc: 'Send website inquiries directly into Module 2 → Website Leads Inbox (auto-deduplicated).',
              code: leadWebhookSnippet,
            },
            {
              key: 'catalog',
              title: '2. Live Open Jobs & Schools Feed',
              endpoint: 'GET /api/public/catalog',
              desc: 'Pull active jobs & partner university offers automatically — zero double posting.',
              code: catalogSnippet,
            },
            {
              key: 'track',
              title: '3. Client Case Tracking Lookup',
              endpoint: 'POST /api/public/track',
              desc: 'Let clients check progress, checklist & receipts on travels.kiastartupconsult.com.',
              code: trackSnippet,
            },
          ].map((item) => (
            <div
              key={item.key}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex flex-col justify-between space-y-2.5"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Code2 className="w-3.5 h-3.5 text-blue-700" />
                    {item.title}
                  </span>
                  <button
                    onClick={() => copySnippet(item.key, item.code)}
                    className="px-2 py-0.5 rounded bg-white border border-slate-300 hover:bg-slate-100 text-[10px] font-bold flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedKey === item.key ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <div className="font-mono text-[11px] font-bold text-blue-800">
                  {item.endpoint}
                </div>
                <p className="text-[11px] text-slate-600">{item.desc}</p>
              </div>
              <pre className="bg-slate-900 text-emerald-300 p-2.5 rounded-lg text-[10px] overflow-x-auto leading-relaxed">
                {item.code}
              </pre>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-700" />
            Inbound Website Leads Inbox — travels.kiastartupconsult.com ({leads.length} Total •{' '}
            {leads.filter((l: any) => l.status === 'NEW').length} New)
          </h3>
          <p className="text-slate-500 text-[11px] mt-0.5">
            Inquiries submitted on your website arrive here automatically. Follow up on WhatsApp or convert qualified leads into full Clients &amp; Service Cases in 1 click.
          </p>
        </div>
        <button
          onClick={() => setShowAddLead(!showAddLead)}
          className="px-3.5 py-2 rounded-xl bg-[#0B1F3A] hover:bg-blue-900 text-white font-bold flex items-center gap-1.5 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          {showAddLead ? 'Close Form' : '+ Log Website / Social Lead'}
        </button>
      </div>

      {showAddLead && (
        <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 space-y-3">
          <h4 className="font-bold text-xs text-blue-950">
            Capture New Inbound Lead (Website / WhatsApp / TikTok / Facebook / Radio)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Full Name *"
              value={leadForm.full_name}
              onChange={(e) => setLeadForm({ ...leadForm, full_name: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
            />
            <input
              type="text"
              placeholder="Phone Number * (e.g. 0244...)"
              value={leadForm.phone}
              onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
            />
            <select
              value={leadForm.service_interest}
              onChange={(e) => setLeadForm({ ...leadForm, service_interest: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
            >
              <option value="WORK ABROAD">WORK ABROAD</option>
              <option value="STUDY ABROAD">STUDY ABROAD</option>
              <option value="VISIT VISA">VISIT VISA</option>
              <option value="BUSINESS VISA">BUSINESS VISA</option>
              <option value="AIR TICKETING">AIR TICKETING</option>
              <option value="TRAVEL CONSULTATION">TRAVEL CONSULTATION</option>
            </select>
            <select
              value={leadForm.source}
              onChange={(e) => setLeadForm({ ...leadForm, source: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
            >
              <option value="travels.kiastartupconsult.com">travels.kiastartupconsult.com</option>
              <option value="WhatsApp Inquiry">WhatsApp Inquiry</option>
              <option value="TikTok Campaign">TikTok Campaign</option>
              <option value="Facebook Ad">Facebook Ad</option>
              <option value="Radio / Referral">Radio / Referral</option>
            </select>
            <input
              type="text"
              placeholder="Target Country (e.g. UAE, UK)"
              value={leadForm.target_country}
              onChange={(e) => setLeadForm({ ...leadForm, target_country: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
            />
            <input
              type="text"
              placeholder="Profession / Course Interest"
              value={leadForm.profession}
              onChange={(e) => setLeadForm({ ...leadForm, profession: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 bg-white"
            />
            <input
              type="text"
              placeholder="Agent Code (Optional, e.g. AGT-001)"
              value={leadForm.referral_agent_code}
              onChange={(e) => setLeadForm({ ...leadForm, referral_agent_code: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-1.5 bg-white font-mono"
            />
            <button
              onClick={async () => {
                const res = await onAction('CREATE_WEBSITE_LEAD', leadForm);
                if (res) {
                  setShowAddLead(false);
                  setLeadForm({
                    ...leadForm,
                    full_name: '',
                    phone: '',
                    email: '',
                    profession: '',
                    referral_agent_code: '',
                    message_notes: '',
                  });
                }
              }}
              className="rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold px-4 py-1.5"
            >
              Save Inbound Lead
            </button>
          </div>
        </div>
      )}

      {leads.length === 0 ? (
        <div className="py-8 text-center text-slate-500 border border-dashed border-slate-200 rounded-xl">
          <Globe className="w-7 h-7 mx-auto text-slate-400 mb-1.5" />
          <p className="font-semibold text-slate-700">No Inbound Website Leads Yet</p>
          <p className="text-[11px] text-slate-400">
            Point your travels.kiastartupconsult.com forms to <code className="font-mono">POST /api/public/leads</code> or click &ldquo;+ Log Website / Social Lead&rdquo; above.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                <th className="py-2.5 px-3">Lead Ref &amp; Source</th>
                <th className="py-2.5 px-3">Prospect</th>
                <th className="py-2.5 px-3">Service &amp; Target</th>
                <th className="py-2.5 px-3">Passport / Agent</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {leads.map((l: any) => {
                const waUrl = buildWhatsAppUrl(
                  l.phone,
                  buildWhatsAppMessage('LEAD_FOLLOWUP', {
                    clientName: l.full_name,
                    detail: `${l.service_interest} (${l.target_country || 'International'})`,
                  })
                );
                return (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <div className="font-mono font-bold text-blue-800">{l.reference_code}</div>
                      <div className="text-[10px] text-slate-500">{l.source}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-900">{l.full_name}</div>
                      <div className="text-slate-500">
                        {l.phone} {l.email ? `• ${l.email}` : ''}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge value={l.service_interest} />
                      <div className="text-slate-600 mt-0.5">
                        {l.target_country || 'Any'} {l.profession ? `• ${l.profession}` : ''}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div>Passport: {l.has_passport ? 'Yes' : 'No'}</div>
                      {l.referral_agent_code && (
                        <div className="font-mono text-[10px] text-amber-800 font-bold">
                          Agent: {l.referral_agent_code}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge value={l.status} />
                      {l.converted_client_id && (
                        <div className="font-mono text-[10px] text-emerald-700 font-bold mt-0.5">
                          → {l.converted_client_id}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => {
                              if (l.status === 'NEW') {
                                onAction('UPDATE_WEBSITE_LEAD_STATUS', {
                                  lead_id: l.id,
                                  status: 'CONTACTED',
                                });
                              }
                            }}
                            className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1"
                          >
                            <MessageSquare className="w-3 h-3" /> WhatsApp
                          </a>
                        )}
                        {l.status !== 'CONVERTED' && (
                          <button
                            onClick={() => {
                              const feeStr = window.prompt(
                                `Convert ${l.full_name} into a Master Client + ${l.service_interest} Service Case.\nEnter Initial Consultation / Registration Fee (GHS):`,
                                '500'
                              );
                              if (feeStr !== null) {
                                onAction('CONVERT_WEBSITE_LEAD', {
                                  lead_id: l.id,
                                  initial_case_fee_ghs: Number(feeStr || 0),
                                });
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-bold inline-flex items-center gap-1"
                          >
                            <UserPlus className="w-3 h-3" /> Convert <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                        {l.status === 'CONVERTED' && (
                          <span className="text-emerald-700 font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Onboarded
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
