export type WhatsAppTemplateType =
  | 'INTERVIEW_CALLUP'
  | 'MISSING_DOCUMENT'
  | 'PASSPORT_EXPIRY_WARNING'
  | 'BALANCE_REMINDER'
  | 'VISA_APPROVED'
  | 'LEAD_FOLLOWUP';

export function formatGhanaWhatsAppNumber(phone?: string | null): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('233')) return digits;
  if (digits.startsWith('0') && digits.length === 10) return `233${digits.slice(1)}`;
  if (digits.length === 9) return `233${digits}`;
  return digits;
}

export function buildWhatsAppMessage(
  type: WhatsAppTemplateType,
  params: {
    clientName: string;
    referenceCode?: string;
    detail?: string;
    amountGhs?: number;
    date?: string;
    time?: string;
    venue?: string;
  }
): string {
  const firstName = (params.clientName || 'Client').trim().split(/\s+/)[0];
  const refTag = params.referenceCode ? ` (${params.referenceCode})` : '';

  switch (type) {
    case 'INTERVIEW_CALLUP':
      return `Hello ${firstName}, this is KIA-Start Up Consult. Congratulations! You have been scheduled for an interview for ${params.detail || 'your international placement'}${refTag} on ${params.date || 'the scheduled date'} at ${params.time || '9:00 AM'} (${params.venue || 'KIA-Start Up Consult Office'}). Please bring your valid Passport, CV, and original certificates. Reply YES to confirm attendance.`;
    case 'MISSING_DOCUMENT':
      return `Hello ${firstName}, this is KIA-Start Up Consult${refTag}. To keep your application moving without delay, please submit your pending document: ${params.detail || 'required checklist document'}. You can send a clear PDF/photo scan via WhatsApp or bring it to our Ajumako or Greater Accra office.`;
    case 'PASSPORT_EXPIRY_WARNING':
      return `Hello ${firstName}, urgent compliance notice from KIA-Start Up Consult${refTag}: Your passport (${params.detail || 'on file'}) is expired or has less than 6 months validity remaining (${params.date || 'expiring soon'}). Embassies require at least 6 months validity for visa processing. Please initiate your passport renewal immediately and send us the updated bio-page.`;
    case 'BALANCE_REMINDER':
      return `Hello ${firstName}, this is KIA-Start Up Consult Finance Desk${refTag}. Friendly reminder regarding your upcoming service milestone${params.detail ? ` (${params.detail})` : ''} with an outstanding balance of GHS ${Number(params.amountGhs || 0).toLocaleString()}${params.date ? ` due on ${params.date}` : ''}. Please settle via Office Cash, Bank Transfer, or official KIA Mobile Money and request your verified receipt.`;
    case 'VISA_APPROVED':
      return `Hello ${firstName}, great news from KIA-Start Up Consult${refTag}! Your ${params.detail || 'Visa'} has been APPROVED. Please contact our Ticketing & Travel Desk right away so we can finalize your flight booking and pre-departure briefing.`;
    case 'LEAD_FOLLOWUP':
    default:
      return `Hello ${firstName}, thank you for contacting KIA-Start Up Consult via travels.kiastartupconsult.com regarding ${params.detail || 'our international services'}. An advisor is ready to guide you on eligibility, requirements, and next steps. When is a good time to speak today?`;
  }
}

export function buildWhatsAppUrl(phone: string | null | undefined, message: string): string {
  const intl = formatGhanaWhatsAppNumber(phone);
  if (!intl) return '';
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}
