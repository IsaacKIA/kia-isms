import { NextRequest, NextResponse } from 'next/server';
import { getDb, normalizePhone } from '@/lib/db';
import { getPassportStatus } from '@/lib/matching/engine';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * Public Read-Only Client Status Lookup API for travels.kiastartupconsult.com/track
 * Requires both Client Reference Code (e.g. KSC-000001) AND matching Phone Number.
 * Returns only safe client-facing progress, document checklist status, and receipt summary.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const refCode = (body.client_ref || '').trim().toUpperCase();
    const phone = normalizePhone(body.phone || '');

    if (!refCode || !phone) {
      return NextResponse.json(
        { ok: false, error: 'Both Client ID (e.g. KSC-000001) and registered Phone Number are required.' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const db = await getDb();
    const cRes = await db.query<any>(
      'SELECT * FROM clients WHERE UPPER(reference_code) = $1 AND phone_normalized = $2 LIMIT 1',
      [refCode, phone]
    );
    const client = cRes.rows[0];
    if (!client) {
      return NextResponse.json(
        { ok: false, error: 'No matching client record found. Please verify your Client ID and Phone Number.' },
        { status: 404, headers: CORS_HEADERS }
      );
    }

    const [casesRes, docsRes, paymentsRes, milestonesRes] = await Promise.all([
      db.query<any>(
        `SELECT sc.reference_code, sc.service_type, sc.country, sc.destination_summary,
                sc.case_status, sc.workflow_stage, sc.next_action, sc.next_action_date, sc.updated_at,
                COALESCE((SELECT SUM(i.total_amount_ghs) FROM invoices i WHERE i.service_case_id = sc.id AND i.document_kind = 'INVOICE' AND i.status <> 'VOID'), sc.quoted_amount_ghs) AS total_billed_ghs,
                COALESCE((SELECT SUM(p.amount_ghs) FROM payments p WHERE p.service_case_id = sc.id AND p.payment_status = 'PAID'), 0) AS total_paid_ghs
         FROM service_cases sc
         WHERE sc.client_id = $1
         ORDER BY sc.created_at DESC`,
        [client.id]
      ),
      db.query<any>(
        `SELECT document_type, is_missing, verified, expiry_date
         FROM client_documents
         WHERE client_id = $1
         ORDER BY reference_code ASC`,
        [client.id]
      ),
      db.query<any>(
        `SELECT receipt_number, payment_date, amount_ghs, payment_method, payment_type
         FROM payments
         WHERE client_id = $1 AND payment_status = 'PAID'
         ORDER BY payment_date DESC`,
        [client.id]
      ),
      db.query<any>(
        `SELECT reference_code, milestone_name, due_date, amount_ghs, status
         FROM case_milestones
         WHERE client_id = $1
         ORDER BY due_date ASC`,
        [client.id]
      ),
    ]);

    return NextResponse.json(
      {
        ok: true,
        client: {
          reference_code: client.reference_code,
          full_name: client.full_name,
          client_status: client.client_status,
          passport_status: getPassportStatus(client.passport_available, client.passport_expiry_date),
          assigned_advisor: client.assigned_staff_name,
        },
        service_cases: casesRes.rows.map((sc) => ({
          ...sc,
          total_billed_ghs: Number(sc.total_billed_ghs || 0),
          total_paid_ghs: Number(sc.total_paid_ghs || 0),
          balance_ghs: Math.max(0, Number(sc.total_billed_ghs || 0) - Number(sc.total_paid_ghs || 0)),
        })),
        document_checklist: docsRes.rows.map((d) => ({
          document_type: d.document_type,
          status: d.is_missing ? 'MISSING' : d.verified ? 'VERIFIED' : 'RECEIVED_UNDER_REVIEW',
          expiry_date: d.expiry_date,
        })),
        verified_receipts: paymentsRes.rows,
        payment_milestones: milestonesRes.rows,
      },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err: any) {
    console.error('[POST /api/public/track] Error:', err);
    return NextResponse.json(
      { ok: false, error: 'Unable to look up case status at this time.' },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
