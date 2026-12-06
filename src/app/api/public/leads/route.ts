import { NextRequest, NextResponse } from 'next/server';
import { createWebsiteLead } from '@/lib/services/isms-service';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-KIA-API-KEY',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * Public Inbound Lead Webhook for travels.kiastartupconsult.com
 * Accepts website form submissions (Work Abroad, Study Abroad, Visas, Flights)
 * and inserts them directly into the KIA-ISMS Website Leads Inbox.
 */
export async function POST(req: NextRequest) {
  try {
    const requiredKey = process.env.WEBSITE_API_KEY;
    if (requiredKey) {
      const provided = req.headers.get('x-kia-api-key');
      if (provided !== requiredKey) {
        return NextResponse.json(
          { ok: false, error: 'Unauthorized website API key.' },
          { status: 401, headers: CORS_HEADERS }
        );
      }
    }

    const body = await req.json();
    const res = await createWebsiteLead(null, {
      source: body.source || 'travels.kiastartupconsult.com',
      full_name: body.full_name,
      phone: body.phone,
      email: body.email,
      service_interest: body.service_interest || 'WORK ABROAD',
      target_country: body.target_country,
      target_opportunity_ref: body.target_opportunity_ref,
      education_level: body.education_level,
      profession: body.profession,
      has_passport: Boolean(body.has_passport),
      referral_agent_code: body.referral_agent_code,
      message_notes: body.message_notes,
    });

    return NextResponse.json(
      {
        ok: true,
        lead_reference: res.reference_code,
        message: 'Inquiry received by KIA-Start Up Consult. An advisor will contact you shortly.',
      },
      { status: 201, headers: CORS_HEADERS }
    );
  } catch (err: any) {
    console.error('[POST /api/public/leads] Error:', err);
    const isValidation = err?.message?.includes('required');
    return NextResponse.json(
      {
        ok: false,
        error: isValidation ? err.message : 'Unable to submit inquiry at this time.',
      },
      { status: isValidation ? 400 : 500, headers: CORS_HEADERS }
    );
  }
}
