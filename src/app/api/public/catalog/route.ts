import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * Public Read-Only Live Catalog Feed for travels.kiastartupconsult.com
 * Exposes active/open Job Opportunities and Partner School Study Programmes
 * so updating or closing a listing in KIA-ISMS automatically updates the website.
 */
export async function GET() {
  try {
    const db = await getDb();
    const [jobsRes, studyRes] = await Promise.all([
      db.query<any>(
        `SELECT reference_code, country, city, job_title, sector, role_description,
                gender_requirement, min_age, max_age, education_required,
                min_experience_years, license_required, license_type_required,
                salary_minimum, salary_maximum, salary_currency,
                food_provided, accommodation_provided, opportunity_status
         FROM job_opportunities
         WHERE opportunity_status = 'Open' AND verification_status = 'Verified'
         ORDER BY reference_code ASC`
      ),
      db.query<any>(
        `SELECT reference_code, country, city, institution_name, institution_type,
                program_name, field_of_study, qualification_level, duration,
                tuition_fee, currency, intake_period, scholarship_available,
                scholarship_details, accommodation_available, entry_requirements,
                english_requirement, status
         FROM study_opportunities
         WHERE status IN ('Active', 'Upcoming')
         ORDER BY institution_name ASC, reference_code ASC`
      ),
    ]);

    return NextResponse.json(
      {
        ok: true,
        updated_at: new Date().toISOString(),
        open_jobs_count: jobsRes.rows.length,
        active_study_programmes_count: studyRes.rows.length,
        job_opportunities: jobsRes.rows,
        study_programmes: studyRes.rows,
      },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Failed to load public catalog.' },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
