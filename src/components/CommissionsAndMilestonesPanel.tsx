'use client';

import React, { useState } from 'react';
import { StatusBadge } from './Badge';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '@/lib/utils/whatsapp';
import {
  CalendarClock,
  Users,
  CheckCircle2,
  MessageSquare,
  Plus,
  Coins,
} from 'lucide-react';

interface CommissionsAndMilestonesPanelProps {
  state: any;
  onAction: (action: string, payload: Record<string, any>) => Promise<any>;
}

export function CommissionsAndMilestonesPanel({
  state,
  onAction,
}: CommissionsAndMilestonesPanelProps) {
  // Milestone Form
  const [msForm, setMsForm] = useState({
    client_id: '',
    service_case_id: '',
    milestone_name: 'Visa Processing Tranche',
    due_date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
    amount_ghs: 1500,
    notes: '',
  });

  // Referral Agent Form
  const [agentForm, setAgentForm] = useState({
    full_name: '',
    phone: '',
    city_region: 'Kumasi, Ashanti',
    commission_type: 'FIXED_GHS',
    default_commission_value: 200,
    notes: '',
  });

  // Commission Form
  const [comForm, setComForm] = useState({
    agent_id: '',
    client_id: '',
    service_case_id: '',
    commission_amount_ghs: 200,
    trigger_condition: 'ON_PAYMENT',
    notes: '',
  });

  const milestones = state.caseMilestones || [];
  const agents = state.referralAgents || [];
  const commissions = state.agentCommissions || [];

  return (
    <div className="space-y-6 text-xs">
      {/* SECTION 1: INSTALLMENT MILESTONE PAYMENT PLANS */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-blue-700" />
              Client Installment Milestone Payment Plans ({milestones.length})
            </h3>
            <p className="text-slate-500 text-[11px] mt-0.5">
              Schedule stage-based payment tranches (Registration → Offer Letter → Visa Filing → Ticket Balance) and send 1-click WhatsApp reminders for overdue milestones.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <select
            value={msForm.client_id}
            onChange={(e) => {
              const cid = e.target.value;
              const firstCase = state.serviceCases.find((sc: any) => sc.client_id === cid);
              setMsForm({
                ...msForm,
                client_id: cid,
                service_case_id: firstCase?.id || '',
              });
            }}
            className="rounded-lg border border-slate-300 px-2.5 py-2 bg-white"
          >
            <option value="">-- Select Client --</option>
            {state.clients.map((c: any) => (
              <option key={c.id} value={c.id}>
                {c.reference_code} — {c.full_name}
              </option>
            ))}
          </select>
          <select
            value={msForm.service_case_id}
            onChange={(e) => setMsForm({ ...msForm, service_case_id: e.target.value })}
            className="rounded-lg border border-slate-300 px-2.5 py-2 bg-white"
          >
            <option value="">-- Select Case --</option>
            {state.serviceCases
              .filter((sc: any) => !msForm.client_id || sc.client_id === msForm.client_id)
              .map((sc: any) => (
                <option key={sc.id} value={sc.id}>
                  {sc.reference_code} ({sc.service_type})
                </option>
              ))}
          </select>
          <input
            type="text"
            value={msForm.milestone_name}
            onChange={(e) => setMsForm({ ...msForm, milestone_name: e.target.value })}
            placeholder="Milestone Name (e.g. Offer Letter Fee)"
            className="rounded-lg border border-slate-300 px-2.5 py-2 bg-white"
          />
          <input
            type="date"
            value={msForm.due_date}
            onChange={(e) => setMsForm({ ...msForm, due_date: e.target.value })}
            className="rounded-lg border border-slate-300 px-2.5 py-2 bg-white"
          />
          <input
            type="number"
            value={msForm.amount_ghs}
            onChange={(e) => setMsForm({ ...msForm, amount_ghs: Number(e.target.value) })}
            placeholder="Amount (GHS)"
            className="rounded-lg border border-slate-300 px-2.5 py-2 bg-white"
          />
          <button
            onClick={() => onAction('CREATE_CASE_MILESTONE', msForm)}
            className="rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold px-3 py-2 flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Milestone
          </button>
        </div>

        {milestones.length > 0 && (
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                  <th className="py-2.5 px-3">Ref</th>
                  <th className="py-2.5 px-3">Client &amp; Case</th>
                  <th className="py-2.5 px-3">Installment Milestone</th>
                  <th className="py-2.5 px-3">Due Date</th>
                  <th className="py-2.5 px-3">Amount (GHS)</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {milestones.map((m: any) => {
                  const waUrl = buildWhatsAppUrl(
                    m.client_phone,
                    buildWhatsAppMessage('BALANCE_REMINDER', {
                      clientName: m.client_name,
                      referenceCode: m.case_ref,
                      detail: m.milestone_name,
                      amountGhs: m.amount_ghs,
                      date: m.due_date,
                    })
                  );
                  return (
                    <tr key={m.id}>
                      <td className="py-2.5 px-3 font-mono font-bold text-blue-800">
                        {m.reference_code}
                      </td>
                      <td className="py-2.5 px-3 font-semibold">
                        {m.client_name} ({m.case_ref})
                      </td>
                      <td className="py-2.5 px-3">{m.milestone_name}</td>
                      <td className="py-2.5 px-3 font-mono">{m.due_date}</td>
                      <td className="py-2.5 px-3 font-bold">
                        GHS {Number(m.amount_ghs).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge value={m.effective_status || m.status} />
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {m.status !== 'PAID' && waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() =>
                                onAction('LOG_COMMUNICATION', {
                                  client_id: m.client_id,
                                  service_case_id: m.service_case_id,
                                  channel: 'WhatsApp',
                                  purpose: `Milestone Balance Reminder (${m.milestone_name})`,
                                  message_notes: `Sent WhatsApp reminder for GHS ${m.amount_ghs} due ${m.due_date}.`,
                                  delivery_verification: 'DEEP_LINK_OPENED',
                                })
                              }
                              className="px-2 py-1 rounded bg-emerald-600 text-white font-semibold inline-flex items-center gap-1"
                            >
                              <MessageSquare className="w-3 h-3" /> Remind
                            </a>
                          )}
                          {m.status !== 'PAID' && (
                            <button
                              onClick={() =>
                                onAction('UPDATE_CASE_MILESTONE', {
                                  milestone_id: m.id,
                                  status: 'PAID',
                                })
                              }
                              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-blue-700 text-white font-semibold"
                            >
                              Mark Settled
                            </button>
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

      {/* SECTION 2: SUB-AGENTS / FIELD MOBILIZERS & COMMISSION LEDGER */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Register Sub-Agent */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-600" />
            Field Mobilizers &amp; Sub-Agents ({agents.length})
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              placeholder="Agent Full Name *"
              value={agentForm.full_name}
              onChange={(e) => setAgentForm({ ...agentForm, full_name: e.target.value })}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5"
            />
            <input
              type="text"
              placeholder="Phone Number *"
              value={agentForm.phone}
              onChange={(e) => setAgentForm({ ...agentForm, phone: e.target.value })}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5"
            />
            <input
              type="text"
              placeholder="City / Region (e.g. Kumasi)"
              value={agentForm.city_region}
              onChange={(e) => setAgentForm({ ...agentForm, city_region: e.target.value })}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5"
            />
            <div className="flex gap-1.5">
              <select
                value={agentForm.commission_type}
                onChange={(e) => setAgentForm({ ...agentForm, commission_type: e.target.value })}
                className="w-1/2 rounded-lg border border-slate-300 px-2 py-1.5 bg-white"
              >
                <option value="FIXED_GHS">Fixed GHS</option>
                <option value="PERCENTAGE">% Rate</option>
              </select>
              <input
                type="number"
                value={agentForm.default_commission_value}
                onChange={(e) =>
                  setAgentForm({
                    ...agentForm,
                    default_commission_value: Number(e.target.value),
                  })
                }
                className="w-1/2 rounded-lg border border-slate-300 px-2 py-1.5"
              />
            </div>
            <button
              onClick={async () => {
                const res = await onAction('CREATE_REFERRAL_AGENT', agentForm);
                if (res) {
                  setAgentForm({ ...agentForm, full_name: '', phone: '' });
                }
              }}
              className="col-span-2 py-2 rounded-xl bg-[#0B1F3A] hover:bg-blue-900 text-white font-bold"
            >
              + Register Sub-Agent / Field Mobilizer
            </button>
          </div>

          <div className="space-y-2 pt-2">
            {agents.map((ag: any) => (
              <div
                key={ag.id}
                className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between"
              >
                <div>
                  <span className="font-mono font-bold text-blue-800 mr-2">
                    {ag.reference_code}
                  </span>
                  <strong>{ag.full_name}</strong> ({ag.phone})
                  <div className="text-[11px] text-slate-500">
                    {ag.city_region} • Default:{' '}
                    {ag.commission_type === 'PERCENTAGE'
                      ? `${ag.default_commission_value}%`
                      : `GHS ${Number(ag.default_commission_value).toLocaleString()}`}
                  </div>
                </div>
                <StatusBadge value={ag.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Log & Disburse Agent Commissions */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Coins className="w-4 h-4 text-emerald-700" />
            Commission Payout Ledger ({commissions.length})
          </h3>
          <p className="text-[11px] text-slate-500">
            Clicking &ldquo;Disburse &amp; Post Expense&rdquo; automatically posts a balanced Operating Expense under Account 6200 (Marketing &amp; Outreach) in the General Ledger.
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <select
              value={comForm.agent_id}
              onChange={(e) => {
                const ag = agents.find((a: any) => a.id === e.target.value);
                setComForm({
                  ...comForm,
                  agent_id: e.target.value,
                  commission_amount_ghs:
                    ag?.commission_type === 'FIXED_GHS'
                      ? Number(ag.default_commission_value)
                      : comForm.commission_amount_ghs,
                });
              }}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
            >
              <option value="">-- Select Agent --</option>
              {agents.map((ag: any) => (
                <option key={ag.id} value={ag.id}>
                  {ag.reference_code} — {ag.full_name}
                </option>
              ))}
            </select>
            <select
              value={comForm.client_id}
              onChange={(e) => {
                const firstCase = state.serviceCases.find(
                  (sc: any) => sc.client_id === e.target.value
                );
                setComForm({
                  ...comForm,
                  client_id: e.target.value,
                  service_case_id: firstCase?.id || '',
                });
              }}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
            >
              <option value="">-- Referred Client --</option>
              {state.clients.map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.reference_code} — {c.full_name}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={comForm.commission_amount_ghs}
              onChange={(e) =>
                setComForm({ ...comForm, commission_amount_ghs: Number(e.target.value) })
              }
              placeholder="Commission (GHS)"
              className="rounded-lg border border-slate-300 px-2.5 py-1.5"
            />
            <select
              value={comForm.trigger_condition}
              onChange={(e) => setComForm({ ...comForm, trigger_condition: e.target.value })}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
            >
              <option value="ON_PAYMENT">Payable On Client Payment</option>
              <option value="ON_VISA">Payable On Visa Approval</option>
              <option value="ON_PLACEMENT">Payable On Placement</option>
            </select>
            <button
              onClick={() => onAction('CREATE_AGENT_COMMISSION', comForm)}
              className="col-span-2 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
            >
              + Log Referral Commission
            </button>
          </div>

          <div className="space-y-2 pt-2">
            {commissions.map((cm: any) => (
              <div
                key={cm.id}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <span className="font-mono font-bold text-blue-800 mr-2">
                    {cm.reference_code}
                  </span>
                  <strong>{cm.agent_name}</strong> → {cm.client_name}
                  <div className="text-[11px] text-slate-600">
                    GHS <strong>{Number(cm.commission_amount_ghs).toLocaleString()}</strong> •{' '}
                    Trigger: {cm.trigger_condition}
                    {cm.expense_id ? ` • Posted Expense: ${cm.expense_id}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge value={cm.status} />
                  {cm.status !== 'PAID' && cm.status !== 'CANCELLED' && (
                    <button
                      onClick={() =>
                        onAction('PAY_AGENT_COMMISSION', {
                          commission_id: cm.id,
                          payment_account_code: '1130',
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Disburse (MoMo)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
