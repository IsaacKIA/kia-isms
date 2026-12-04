import { NextRequest, NextResponse } from 'next/server';
import {
  getSystemState,
  getStaffActor,
  registerClient,
  updateClient,
  createServiceCase,
  updateServiceCaseStage,
  createEmployerPartner,
  createJobOpportunity,
  updateJobOpportunity,
  toggleJobOpportunityStatus,
  createJobMatch,
  overrideMatchEligibility,
  scheduleInterview,
  recordInterviewOutcome,
  verifyAndUpdateDocument,
  createOrUpdateVisaCase,
  createStudyOpportunity,
  toggleStudyOpportunityStatus,
  deleteStudyOpportunity,
  createStudyApplication,
  updateStudyApplicationStatus,
  createFlightBooking,
  createInvoice,
  voidInvoice,
  recordPayment,
  reversePayment,
  reconcilePayment,
  recordOperatingExpense,
  logCommunication,
  createTask,
  updateTaskStatus,
  createStaffMember,
  deleteStaffMember,
  clearAllStaffExceptCeo,
  clearDemoData,
  evaluateBatchShortlistForJob,
  bulkCreateJobMatches,
  createWebsiteLead,
  updateWebsiteLeadStatus,
  convertWebsiteLeadToClient,
  createCaseMilestone,
  updateCaseMilestoneStatus,
  createReferralAgent,
  createAgentCommission,
  payAgentCommission,
} from '@/lib/services/isms-service';
import { runWorkbookMigrationAnalysis } from '@/lib/migration/excel-migrator';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth/session';

async function resolveAuthenticatedStaffId(req: NextRequest, requestedStaffId?: string): Promise<string | null> {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);
  if (!session) return null;
  const sessionActor = await getStaffActor(session.staffId);
  const canPreviewRoles =
    sessionActor.roles.includes('FOUNDER_CEO') || sessionActor.roles.includes('ADMINISTRATOR');
  if (canPreviewRoles && requestedStaffId) {
    return requestedStaffId;
  }
  return sessionActor.id;
}

export async function GET(req: NextRequest) {
  try {
    const requestedStaffId = req.nextUrl.searchParams.get('staffId') || undefined;
    const effectiveStaffId = await resolveAuthenticatedStaffId(req, requestedStaffId);
    if (!effectiveStaffId) {
      return NextResponse.json(
        { ok: false, unauthenticated: true, error: 'Authentication required. Please sign in.' },
        { status: 401 }
      );
    }
    const state = await getSystemState(effectiveStaffId);
    return NextResponse.json({ ok: true, data: state });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || 'Failed to load system state.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, staffId, payload = {} } = body;
    const effectiveStaffId = await resolveAuthenticatedStaffId(req, staffId);
    if (!effectiveStaffId) {
      return NextResponse.json(
        { ok: false, unauthenticated: true, error: 'Authentication required. Please sign in.' },
        { status: 401 }
      );
    }
    const actor = await getStaffActor(effectiveStaffId);

    let result: any;
    switch (action) {
      case 'REGISTER_CLIENT':
        result = await registerClient(actor, payload);
        break;
      case 'UPDATE_CLIENT':
        result = await updateClient(actor, payload);
        break;
      case 'CREATE_SERVICE_CASE':
        result = await createServiceCase(actor, payload);
        break;
      case 'UPDATE_CASE_STAGE':
        result = await updateServiceCaseStage(actor, payload);
        break;
      case 'CREATE_EMPLOYER':
        result = await createEmployerPartner(actor, payload);
        break;
      case 'CREATE_JOB_OPPORTUNITY':
        result = await createJobOpportunity(actor, payload);
        break;
      case 'UPDATE_JOB_OPPORTUNITY':
        result = await updateJobOpportunity(actor, payload);
        break;
      case 'TOGGLE_JOB_STATUS':
        result = await toggleJobOpportunityStatus(actor, payload);
        break;
      case 'CREATE_JOB_MATCH':
        result = await createJobMatch(actor, payload);
        break;
      case 'OVERRIDE_MATCH_ELIGIBILITY':
        result = await overrideMatchEligibility(actor, payload);
        break;
      case 'SCHEDULE_INTERVIEW':
        result = await scheduleInterview(actor, payload);
        break;
      case 'RECORD_INTERVIEW_OUTCOME':
        result = await recordInterviewOutcome(actor, payload);
        break;
      case 'VERIFY_DOCUMENT':
        result = await verifyAndUpdateDocument(actor, payload);
        break;
      case 'UPDATE_VISA_CASE':
        result = await createOrUpdateVisaCase(actor, payload);
        break;
      case 'CREATE_STUDY_OPPORTUNITY':
        result = await createStudyOpportunity(actor, payload);
        break;
      case 'TOGGLE_STUDY_OPPORTUNITY_STATUS':
        result = await toggleStudyOpportunityStatus(actor, payload);
        break;
      case 'DELETE_STUDY_OPPORTUNITY':
        result = await deleteStudyOpportunity(actor, payload);
        break;
      case 'CREATE_STUDY_APPLICATION':
        result = await createStudyApplication(actor, payload);
        break;
      case 'UPDATE_STUDY_APPLICATION':
        result = await updateStudyApplicationStatus(actor, payload);
        break;
      case 'CREATE_FLIGHT_BOOKING':
        result = await createFlightBooking(actor, payload);
        break;
      case 'CREATE_INVOICE':
        result = await createInvoice(actor, payload);
        break;
      case 'VOID_INVOICE':
        result = await voidInvoice(actor, payload);
        break;
      case 'RECORD_PAYMENT':
        result = await recordPayment(actor, payload);
        break;
      case 'REVERSE_PAYMENT':
        result = await reversePayment(actor, payload);
        break;
      case 'RECONCILE_PAYMENT':
        result = await reconcilePayment(actor, payload.payment_id);
        break;
      case 'RECORD_EXPENSE':
        result = await recordOperatingExpense(actor, payload);
        break;
      case 'LOG_COMMUNICATION':
        result = await logCommunication(actor, payload);
        break;
      case 'CREATE_TASK':
        result = await createTask(actor, payload);
        break;
      case 'UPDATE_TASK_STATUS':
        result = await updateTaskStatus(actor, payload);
        break;
      case 'RUN_MIGRATION_ANALYSIS':
        result = await runWorkbookMigrationAnalysis(actor, payload);
        break;
      case 'CREATE_STAFF':
        result = await createStaffMember(actor, payload);
        break;
      case 'DELETE_STAFF':
        result = await deleteStaffMember(actor, payload.staff_id);
        break;
      case 'CLEAR_NON_CEO_STAFF':
        result = await clearAllStaffExceptCeo(actor);
        break;
      case 'CLEAR_DEMO_DATA':
        result = await clearDemoData(actor);
        break;
      case 'EVALUATE_BATCH_SHORTLIST':
        result = await evaluateBatchShortlistForJob(actor, payload);
        break;
      case 'BULK_CREATE_JOB_MATCHES':
        result = await bulkCreateJobMatches(actor, payload);
        break;
      case 'CREATE_WEBSITE_LEAD':
        result = await createWebsiteLead(actor, payload);
        break;
      case 'UPDATE_WEBSITE_LEAD_STATUS':
        result = await updateWebsiteLeadStatus(actor, payload);
        break;
      case 'CONVERT_WEBSITE_LEAD':
        result = await convertWebsiteLeadToClient(actor, payload);
        break;
      case 'CREATE_CASE_MILESTONE':
        result = await createCaseMilestone(actor, payload);
        break;
      case 'UPDATE_CASE_MILESTONE':
        result = await updateCaseMilestoneStatus(actor, payload);
        break;
      case 'CREATE_REFERRAL_AGENT':
        result = await createReferralAgent(actor, payload);
        break;
      case 'CREATE_AGENT_COMMISSION':
        result = await createAgentCommission(actor, payload);
        break;
      case 'PAY_AGENT_COMMISSION':
        result = await payAgentCommission(actor, payload);
        break;
      default:
        return NextResponse.json({ ok: false, error: `Unknown action: ${action}` }, { status: 400 });
    }

    const updatedState = await getSystemState(effectiveStaffId);
    return NextResponse.json({ ok: true, result, data: updatedState });
  } catch (err: any) {
    const isDenied = err?.message?.includes('Access Denied');
    return NextResponse.json(
      { ok: false, error: err?.message || 'Operation failed.' },
      { status: isDenied ? 403 : 400 }
    );
  }
}
