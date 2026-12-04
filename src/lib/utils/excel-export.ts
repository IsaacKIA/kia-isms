import * as XLSX from 'xlsx';

export function exportEmployerShortlistExcel(
  opportunity: any,
  candidates: any[],
  maskContactInfo = true
) {
  const rows = candidates.map((c, idx) => ({
    Rank: idx + 1,
    'Candidate Ref': c.reference_code,
    'Full Name': c.full_name,
    Gender: c.gender,
    Age: c.age ?? 'N/A',
    'Education Level': c.education_level || '—',
    Profession: c.profession || '—',
    'Experience (Yrs)': c.years_of_experience ?? 0,
    'Driving License': c.driving_license ? `Yes (${c.license_class || 'Valid'})` : 'No',
    'Passport Status': c.passport_status,
    'Passport Expiry': c.passport_expiry_date || 'N/A',
    'Match Score (/100)': c.match_score,
    'Eligibility Status': c.system_decision,
    'Matched Criteria': Array.isArray(c.matched_requirements)
      ? c.matched_requirements.join('; ')
      : c.matched_requirements || '',
    'Missing / Review Notes': Array.isArray(c.missing_requirements)
      ? c.missing_requirements.join('; ')
      : c.missing_requirements || '',
    'Candidate Phone': maskContactInfo
      ? 'MASKED — Contact KIA-Start Up Consult (+233 24 000 0001)'
      : c.phone || '—',
    'Candidate Email': maskContactInfo ? 'MASKED (KIA-Protected)' : c.email || '—',
    'Submitting Agency': 'KIA-Start Up Consult (Ghana) — travels.kiastartupconsult.com',
  }));

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  XLSX.utils.book_append_sheet(wb, ws, 'Employer Shortlist');

  const safeTitle = `${opportunity.reference_code}_${opportunity.employer_name || 'Employer'}`
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `KIA_Shortlist_${safeTitle}_${dateStr}.xlsx`);
}

export function exportAccountantFinancePackExcel(state: any) {
  const wb = XLSX.utils.book_new();
  const fr = state.financialReports || {};

  // Sheet 1: Executive Financial Summary
  const summaryRows = [
    { Metric: 'Company', Value: 'KIA-Start Up Consult (Ajumako & Greater Accra, Ghana)' },
    { Metric: 'Report Generated At', Value: new Date().toISOString() },
    { Metric: 'Operating Currency', Value: 'Ghana Cedi (GHS)' },
    { Metric: 'Ledger Status', Value: fr.isLedgerBalanced ? 'BALANCED (Dr = Cr)' : 'CHECK REQUIRED' },
    { Metric: 'Total Debits (GHS)', Value: fr.totalDebitsGhs ?? 0 },
    { Metric: 'Total Credits (GHS)', Value: fr.totalCreditsGhs ?? 0 },
    { Metric: 'Total Recognized Revenue (GHS)', Value: fr.totalRecognizedRevenueGhs ?? 0 },
    { Metric: 'Total Operating Expenses (GHS)', Value: fr.totalExpensesGhs ?? 0 },
    { Metric: 'Net Income (GHS)', Value: fr.netIncomeGhs ?? 0 },
    { Metric: 'Cash, Bank & MoMo Balances (GHS)', Value: fr.cashAndBankGhs ?? 0 },
    { Metric: 'Accounts Receivable — Clients (GHS)', Value: fr.accountsReceivableGhs ?? 0 },
    { Metric: 'Total Assets (GHS)', Value: fr.totalAssetsGhs ?? 0 },
    { Metric: 'Total Liabilities (GHS)', Value: fr.totalLiabilitiesGhs ?? 0 },
    { Metric: 'Total Equity & Retained Earnings (GHS)', Value: fr.totalEquityWithRetainedGhs ?? 0 },
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(summaryRows), 'Executive Summary');

  // Sheet 2: Trial Balance
  const tbRows = (fr.trialBalance || []).map((a: any) => ({
    'Account Code': a.code,
    'Account Name': a.name,
    Type: a.account_type,
    'Normal Balance': a.normal_balance,
    'Total Debit (GHS)': Number(a.total_debit_ghs || 0),
    'Total Credit (GHS)': Number(a.total_credit_ghs || 0),
    'Net Balance (GHS)': Number(a.net_balance_ghs || 0),
  }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(tbRows), 'Trial Balance');

  // Sheet 3: Invoices
  const invRows = (state.invoices || []).map((i: any) => ({
    'Invoice Ref': i.reference_code,
    Date: i.issue_date,
    'Client ID': i.client_id,
    'Client Name': i.client_name,
    'Case Ref': i.service_case_id || '—',
    Service: i.service_type,
    Description: i.description,
    Currency: i.currency,
    'Total Billed (GHS)': Number(i.total_amount_ghs || 0),
    'Paid Allocated (GHS)': Number(i.paid_amount_ghs || 0),
    'Outstanding (GHS)': Number(i.outstanding_amount_ghs || 0),
    Status: i.status,
    'Created By': i.created_by,
  }));
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(invRows.length ? invRows : [{ Note: 'No invoices recorded' }]),
    'Invoices'
  );

  // Sheet 4: Verified Payments & Receipts
  const payRows = (state.payments || []).map((p: any) => ({
    'Payment Ref': p.reference_code,
    'Receipt Number': p.receipt_number,
    Date: p.payment_date,
    'Client ID': p.client_id,
    'Client Name': p.client_name,
    'Case Ref': p.service_case_id || '—',
    Method: p.payment_method,
    'Tx Ref': p.transaction_reference || 'Cash',
    'Amount (GHS)': Number(p.amount_ghs || 0),
    Status: p.payment_status,
    Reconciled: p.reconciled ? 'Yes' : 'No',
    'Received By': p.received_by,
  }));
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(payRows.length ? payRows : [{ Note: 'No payments recorded' }]),
    'Payments'
  );

  // Sheet 5: Operating Expenses
  const expRows = (state.operatingExpenses || []).map((e: any) => ({
    'Expense Ref': e.reference_code,
    Date: e.expense_date,
    Category: e.category,
    Account: e.expense_account_code,
    Payee: e.supplier_or_payee,
    Description: e.description,
    'Amount (GHS)': Number(e.amount_ghs || 0),
    Status: e.payment_status,
    'Recorded By': e.recorded_by,
  }));
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(expRows.length ? expRows : [{ Note: 'No expenses recorded' }]),
    'Operating Expenses'
  );

  // Sheet 6: Agent Commissions
  const comRows = (state.agentCommissions || []).map((c: any) => ({
    'Commission Ref': c.reference_code,
    'Agent Ref': c.agent_ref,
    'Agent Name': c.agent_name,
    'Client Name': c.client_name,
    'Case Ref': c.case_ref || '—',
    'Commission (GHS)': Number(c.commission_amount_ghs || 0),
    Trigger: c.trigger_condition,
    Status: c.status,
    'Paid Date': c.paid_date || '—',
    'Expense Ref': c.expense_id || '—',
  }));
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(comRows.length ? comRows : [{ Note: 'No commissions recorded' }]),
    'Agent Commissions'
  );

  // Sheet 7: General Journal Lines
  const jnlRows = (state.journalLines || []).map((jl: any) => ({
    'Journal Ref': jl.journal_code,
    Date: jl.entry_date,
    Module: jl.source_module,
    'Account Code': jl.account_code,
    'Account Name': jl.account_name,
    'Debit (GHS)': Number(jl.debit_ghs || 0),
    'Credit (GHS)': Number(jl.credit_ghs || 0),
    Memo: jl.memo || '',
  }));
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(jnlRows.length ? jnlRows : [{ Note: 'No journal entries posted' }]),
    'General Ledger'
  );

  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `KIA_ISMS_Accountant_Finance_Pack_${dateStr}.xlsx`);
}

export function exportClientsRegisterExcel(clients: any[]) {
  const rows = clients.map((c) => ({
    'Client ID': c.reference_code,
    'Full Name': c.full_name,
    Gender: c.gender,
    Age: c.age ?? 'N/A',
    Phone: c.phone,
    Email: c.email || '—',
    City: c.city_town || '—',
    Region: c.region || '—',
    Education: c.education_level || '—',
    Profession: c.profession || '—',
    'Experience (Yrs)': c.years_of_experience ?? 0,
    'Passport Status': c.passport_status,
    'Passport Expiry': c.passport_expiry_date || '—',
    'Preferred Service': c.preferred_service,
    'Total Invoiced (GHS)': Number(c.total_invoiced_ghs || 0),
    'Total Paid (GHS)': Number(c.total_paid_ghs || 0),
    'Outstanding Balance (GHS)': Number(c.outstanding_balance_ghs || 0),
    Status: c.client_status,
    'Assigned Officer': c.assigned_staff_name,
  }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(rows.length ? rows : [{ Note: 'No clients registered' }]),
    'Clients Register'
  );
  const dateStr = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `KIA_ISMS_Clients_Register_${dateStr}.xlsx`);
}
