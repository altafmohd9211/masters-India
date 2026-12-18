export type NoticeId = 'asmt-10' | 'drc-01a' | 'reg-17';

export interface NoticeChecklistItem {
  id: string;
  label: string;
  detail: string;
}

export interface DecodedNotice {
  noticeType: string;
  section: string;
  demandAmount: string;
  deadline: string;
  severity: 'High' | 'Medium' | 'Critical';
  summaryBullets: [string, string, string];
  checklist: NoticeChecklistItem[];
  draftReply: string;
}

export interface MockNoticePreset {
  id: NoticeId;
  shortLabel: string;
  subtitle: string;
  rawText: string;
  decoded: DecodedNotice;
}

export const MOCK_NOTICES: MockNoticePreset[] = [
  {
    id: 'asmt-10',
    shortLabel: 'ASMT-10 (GSTR-1 vs 3B Mismatch)',
    subtitle: 'Scrutiny of Returns · Sec. 61',
    rawText: `FORM GST ASMT-10
[See rule 99(1)]
Reference No.: ZA271126089412K
Date: 08-12-2026
To,
M/s Sahyadri Industrial Systems Pvt. Ltd.
GSTIN: 27AADCS7412H1Z8
Tax Period: April 2026 – September 2026

Subject: Notice for intimating discrepancies in the return after scrutiny.

Sir/Madam,
This is to inform you that during the scrutiny of your returns for the period FY 2026-27 (Apr–Sep), a discrepancy has been noticed between outward tax liability declared in FORM GSTR-1 and tax discharged in FORM GSTR-3B:
• Outward Tax per GSTR-1: Rs. 42,84,500
• Outward Tax per GSTR-3B: Rs. 40,39,300
• Shortfall / Tax Demand Identified: Rs. 2,45,200 (IGST: Rs. 1,62,000; CGST: Rs. 41,600; SGST: Rs. 41,600)

You are hereby directed to explain the reasons for the aforesaid discrepancy and pay the applicable tax along with interest under Section 50, if due, on or before 07-01-2027. Failure to furnish an explanation may result in initiation of action under Section 73 or Section 74 of the CGST Act, 2017.

Sd/-
Assistant Commissioner of State Tax
Pune Division, Maharashtra`,
    decoded: {
      noticeType: 'FORM GST ASMT-10',
      section: 'Section 61 · Rule 99(1)',
      demandAmount: '₹2,45,200',
      deadline: '07 Jan 2027',
      severity: 'Medium',
      summaryBullets: [
        'The department flagged a ₹2,45,200 tax gap where your reported GSTR-1 outward liability (₹42,84,500) exceeded what was paid in GSTR-3B (₹40,39,300) for Apr–Sep 2026.',
        'This is an initial scrutiny intimation — no final demand or penalty order has been passed yet. Timely reconciliation in FORM ASMT-11 prevents escalation under Section 73/74.',
        'Common causes include credit notes reported in GSTR-3B before GSTR-1 Table 9B, duplicate B2B invoices in GSTR-1, or timing shifts corrected in a subsequent month’s return.',
      ],
      checklist: [
        {
          id: 'asmt-1',
          label: 'Month-wise GSTR-1 vs. GSTR-3B reconciliation sheet (Apr–Sep 2026)',
          detail: 'Tie out taxable value, IGST, CGST, and SGST per return period.',
        },
        {
          id: 'asmt-2',
          label: 'Register of Credit Notes / Amendments (Table 9A & 9B)',
          detail: 'Identify any entries reflected in GSTR-3B or subsequent returns.',
        },
        {
          id: 'asmt-3',
          label: 'DRC-03 challan proof (if any genuine shortfall is identified)',
          detail: 'Include Section 50 interest working from due date to payment date.',
        },
        {
          id: 'asmt-4',
          label: 'Signed Trial Balance / Sales Register extract & CA certification',
          detail: 'Supports factual reconciliation submitted with FORM ASMT-11.',
        },
      ],
      draftReply: `To,
The Assistant Commissioner of State Tax,
Pune Division, Maharashtra

Ref: Reply to Notice FORM GST ASMT-10 (Ref No. ZA271126089412K dated 08-12-2026)
GSTIN: 27AADCS7412H1Z8 | Name: Sahyadri Industrial Systems Pvt. Ltd.
Tax Period: April 2026 – September 2026

Respected Sir/Madam,

With reference to the scrutiny notice cited above regarding an alleged discrepancy of ₹2,45,200 between FORM GSTR-1 and FORM GSTR-3B for the period April 2026 to September 2026, we respectfully submit our explanation in FORM GST ASMT-11:

1. Preliminary Reconciliation:
   Upon reconciling our Sales Register, FORM GSTR-1, and FORM GSTR-3B for each tax period, we observe that the difference of ₹2,45,200 (IGST: ₹1,62,000; CGST: ₹41,600; SGST: ₹41,600) arises on account of [select applicable: (a) duplicate invoice reporting in GSTR-1 amended in subsequent period / (b) credit notes adjusted in GSTR-3B / (c) genuine clerical omission now discharged voluntarily via DRC-03].

2. Documentary Evidence Attached:
   • Annexure A: Month-wise GSTR-1 vs. GSTR-3B vs. Books Reconciliation Statement
   • Annexure B: Copies of relevant credit notes / Table 9A amendment extracts
   • Annexure C: Copy of FORM DRC-03 payment receipt (if applicable)

3. Prayer:
   In view of the reconciled position and supporting records enclosed, we request your good office to kindly accept our submission, close the scrutiny proceedings under Section 61(2) of the CGST Act, 2017, and refrain from initiating any adverse action under Section 73/74.

We remain available for any further clarification or personal verification.

Yours faithfully,
For Sahyadri Industrial Systems Pvt. Ltd.

Authorised Signatory / CFO
Date: [Insert Date]
Place: Pune`,
    },
  },
  {
    id: 'drc-01a',
    shortLabel: 'DRC-01A (Excess ITC Claimed)',
    subtitle: 'Pre-SCN Intimation · Sec. 73(5)',
    rawText: `FORM GST DRC-01A
[See rule 142(1A)]
Intimation of tax ascertained as being payable under section 73(5)
Case ID: AD271226004819M
Date: 11-12-2026
To,
M/s Sahyadri Industrial Systems Pvt. Ltd.
GSTIN: 27AADCS7412H1Z8
Tax Period: FY 2024-25

Subject: Pre-Show Cause Notice Intimation for Excess Input Tax Credit availed in GSTR-3B vis-à-vis GSTR-2B.

On comparison of ITC availed in FORM GSTR-3B (Table 4A) with auto-populated eligible ITC available in FORM GSTR-2B for FY 2024-25, it is observed that excess ITC of Rs. 6,18,750 has been availed in violation of Section 16(2)(aa) of the CGST Act, 2017:
• ITC Availed in GSTR-3B: Rs. 1,42,88,750
• ITC Available in GSTR-2B: Rs. 1,36,70,000
• Differential Tax Payable: Rs. 6,18,750 (plus applicable interest u/s 50)

You are advised to pay the amount of tax ascertained as above along with interest u/s 50 by 26-12-2026 via FORM DRC-03, failing which a formal Show Cause Notice in FORM DRC-01 shall be issued under Section 73(1). Partial/full disagreement may be furnished in Part B of this form.

Sd/-
Deputy Commissioner of Central Tax
Audit-II Commissionerate, Mumbai`,
    decoded: {
      noticeType: 'FORM GST DRC-01A',
      section: 'Section 73(5) · Rule 142(1A)',
      demandAmount: '₹6,18,750',
      deadline: '26 Dec 2026',
      severity: 'High',
      summaryBullets: [
        'This is a pre-Show Cause Notice intimation alleging excess ITC claim of ₹6,18,750 in FY 2024-25 where GSTR-3B Table 4A exceeded auto-populated GSTR-2B.',
        'Responding constructively in DRC-01A Part B before 26 Dec 2026 lets you prove legitimate timing differences (e.g., IGST on imports, RCM credits, or prior-year reclaimed ITC) before a formal SCN is issued.',
        'Note that under Section 50(3), interest applies only if excess ITC was both availed AND utilized — unutilized credit lying in the Electronic Credit Ledger does not attract interest.',
      ],
      checklist: [
        {
          id: 'drc-1',
          label: 'FY 2024-25 GSTR-2B vs. GSTR-3B vs. Purchase Register reconciliation',
          detail: 'Segregate vendor-side late filings, QRMP invoices, and genuine errors.',
        },
        {
          id: 'drc-2',
          label: 'ICEGATE Bills of Entry & RCM self-invoice ledger',
          detail: 'Check if import IGST or RCM credit caused GSTR-3B to appear higher.',
        },
        {
          id: 'drc-3',
          label: 'Electronic Credit Ledger monthly minimum balance statement',
          detail: 'Demonstrate whether disputed credit was actually utilized (Sec. 50(3)).',
        },
        {
          id: 'drc-4',
          label: 'Supplier declarations / GSTR-1 filing proofs for missing invoices',
          detail: 'Confirm tax has been deposited by suppliers into the government treasury.',
        },
      ],
      draftReply: `To,
The Deputy Commissioner of Central Tax,
Audit-II Commissionerate, Mumbai

Ref: Submission in Part B of FORM GST DRC-01A (Case ID: AD271226004819M dated 11-12-2026)
GSTIN: 27AADCS7412H1Z8 | Name: Sahyadri Industrial Systems Pvt. Ltd.
Tax Period: FY 2024-25

Respected Sir/Madam,

We acknowledge receipt of the pre-SCN intimation in FORM GST DRC-01A proposing tax payable of ₹6,18,750 on account of alleged excess ITC availed in GSTR-3B over GSTR-2B for FY 2024-25. Pursuant to Rule 142(2A), we submit our partial/full disagreement in Part B as follows:

1. Legitimate Reconciling Items:
   • Prior-year / spilled-over ITC reclaimed in Table 4(D)(1) consistent with Circular No. 170/02/2022-GST.
   • IGST paid on imports / RCM credits validly eligible under Section 16(2) reflected separately from regular B2B GSTR-2B tables.
   • Invoices where suppliers subsequently uploaded details in GSTR-1 and tax stands discharged.

2. Applicability of Interest under Section 50(3):
   Without prejudice, we submit that our Electronic Credit Ledger maintained sufficient unutilized balance throughout the relevant period. As per Section 50(3) (amended retrospectively w.e.f. 01-07-2017), interest is leviable only where wrongly availed ITC is also utilized.

3. Enclosures:
   • Annexure A: Complete FY 2024-25 ITC Reconciliation & Vendor-wise Breakdown
   • Annexure B: Electronic Credit Ledger Balance Summary (Apr 2024 – Mar 2025)
   • Annexure C: Bills of Entry / RCM Payment Challans / Supplier Confirmations

We request your good office to kindly examine our reconciled submission and drop the proposed proceedings without issuing a Show Cause Notice in FORM DRC-01.

Yours faithfully,
For Sahyadri Industrial Systems Pvt. Ltd.

Authorised Signatory
Date: [Insert Date]`,
    },
  },
  {
    id: 'reg-17',
    shortLabel: 'REG-17 (Late Filing Show Cause)',
    subtitle: 'Cancellation SCN · Sec. 29(2)',
    rawText: `FORM GST REG-17
[See rule 22(1)]
Reference No.: ZA271226011044R
Date: 14-12-2026
To,
M/s Sahyadri Industrial Systems Pvt. Ltd. (Branch Unit — Nashik)
GSTIN: 27AADCS7412H2Z7

Show Cause Notice for Cancellation of Registration

Whereas on the basis of information which has come to my notice, it appears that your registration is liable to be cancelled for the following reason(s):
1. Section 29(2)(c): A registered person has not furnished returns for a continuous period of six months (GSTR-3B not filed for May 2026 to October 2026).

You are hereby directed to furnish a reply to this notice within seven (7) working days from the date of service of this notice (latest by 23-12-2026) in FORM GST REG-18.

If you fail to furnish a reply within the stipulated date or fail to appear for personal hearing on 24-12-2026 at 11:30 AM, the case will be decided ex parte on the basis of available records and your GSTIN may be suspended/cancelled.

Sd/-
Superintendent of Central Tax
Nashik Range-III`,
    decoded: {
      noticeType: 'FORM GST REG-17',
      section: 'Section 29(2)(c) · Rule 22(1)',
      demandAmount: '₹0 (Late Fee / Status)',
      deadline: '23 Dec 2026',
      severity: 'Critical',
      summaryBullets: [
        'This is an urgent Show Cause Notice threatening cancellation (and immediate suspension) of your Nashik branch GSTIN for non-filing of GSTR-3B across 6 consecutive months.',
        'Under Section 29(2)(c), you have only 7 working days (until 23 Dec 2026) to file FORM REG-18 — filing all pending returns plus late fees immediately usually results in automatic dropping of proceedings via REG-20.',
        'If cancelled, all B2B customers lose ITC eligibility and e-way bill generation stops for this GSTIN — treat this as highest operational priority.',
      ],
      checklist: [
        {
          id: 'reg-1',
          label: 'File all pending GSTR-1 & GSTR-3B returns (May–Oct 2026)',
          detail: 'Even NIL returns must be submitted chronologically on the GST portal.',
        },
        {
          id: 'reg-2',
          label: 'Pay accrued late fees (Sec. 47) & interest on any tax due (Sec. 50)',
          detail: 'Save ARN acknowledgment PDFs and Electronic Cash Ledger challans.',
        },
        {
          id: 'reg-3',
          label: 'Prepare genuine business-reason note & proof of active premises',
          detail: 'Electricity bill / lease deed / recent bank statement proving ongoing operations.',
        },
        {
          id: 'reg-4',
          label: 'Submit FORM GST REG-18 online before 23 Dec 2026',
          detail: 'Attach all filed return ARNs to request closure under FORM REG-20.',
        },
      ],
      draftReply: `To,
The Superintendent of Central Tax,
Nashik Range-III, Maharashtra

Ref: Reply in FORM GST REG-18 to Show Cause Notice REG-17 (Ref No. ZA271226011044R dated 14-12-2026)
GSTIN: 27AADCS7412H2Z7 | Legal Name: Sahyadri Industrial Systems Pvt. Ltd. (Branch Unit — Nashik)

Respected Sir/Madam,

With reference to the Show Cause Notice issued in FORM GST REG-17 proposing cancellation of our branch GST registration under Section 29(2)(c) for non-filing of returns from May 2026 to October 2026, we respectfully submit as follows:

1. Reason for Non-Filing:
   The delay in filing returns for this branch unit occurred inadvertently due to [brief factual cause: e.g., transition of branch accounting team / ERP migration]. There was no willful intent to evade tax or default on statutory compliance.

2. Full Compliance Restored:
   We have now furnished all pending FORM GSTR-1 and FORM GSTR-3B returns for the period May 2026 to October 2026 along with applicable late fees and interest under Sections 47 and 50 of the CGST Act, 2017. Copies of the filing ARNs and payment challans are enclosed as Annexure A.

3. Prayer:
   As our branch operations are active and all overdue returns stand filed, we humbly request your good office to kindly drop the cancellation proceedings, pass an order in FORM GST REG-20 under Rule 22(4), and keep our registration active.

We also confirm our willingness to attend the scheduled personal hearing on 24-12-2026 if required.

Yours faithfully,
For Sahyadri Industrial Systems Pvt. Ltd.

Authorised Signatory
Date: [Insert Date]`,
    },
  },
];

export function decodeNoticeText(rawText: string): DecodedNotice {
  const normalized = rawText.trim().toLowerCase();

  // Exact match to preset
  const exact = MOCK_NOTICES.find((n) => n.rawText.trim().toLowerCase() === normalized);
  if (exact) return exact.decoded;

  // Detect notice type
  const mentionsAsmt = /asmt[-\s]?10|scrutiny|sec(?:tion)?\s*61/.test(normalized);
  const mentionsDrc = /drc[-\s]?01a?|sec(?:tion)?\s*73|sec(?:tion)?\s*74|excess\s*itc/.test(normalized);
  const mentionsReg = /reg[-\s]?17|cancellation|sec(?:tion)?\s*29|late\s*filing/.test(normalized);

  const basePreset = mentionsReg
    ? MOCK_NOTICES[2]
    : mentionsDrc
      ? MOCK_NOTICES[1]
      : mentionsAsmt
        ? MOCK_NOTICES[0]
        : null;

  // Extract custom demand amount if present
  const amountMatch = rawText.match(/(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i);
  const extractedAmount = amountMatch ? `₹${amountMatch[1]}` : null;

  // Extract custom deadline date if present
  const dateMatches = [...rawText.matchAll(/\b(\d{2}[-/]\d{2}[-/]\d{4})\b/g)];
  const extractedDeadline = dateMatches.length > 1 ? dateMatches[dateMatches.length - 1][1] : null;

  if (basePreset) {
    return {
      ...basePreset.decoded,
      demandAmount: extractedAmount ?? basePreset.decoded.demandAmount,
      deadline: extractedDeadline ?? basePreset.decoded.deadline,
    };
  }

  return {
    noticeType: 'GST Notice / Intimation',
    section: 'Review Section Ref.',
    demandAmount: extractedAmount ?? 'Not detected',
    deadline: extractedDeadline ?? 'Check notice date',
    severity: 'Medium',
    summaryBullets: [
      'Custom notice text analyzed. Please verify the exact FORM identifier (e.g., ASMT-10, DRC-01A, DRC-01, or REG-17) and issuing authority from the notice header.',
      extractedAmount
        ? `A potential financial exposure of ${extractedAmount} was detected in the text. Cross-check whether this represents tax, interest, penalty, or combined demand.`
        : 'No explicit rupee demand was extracted — confirm whether this notice is procedural (registration/audit call) or carries an attached annexure.',
      'Gather period-wise returns, Electronic Credit/Cash Ledger extracts, and supporting invoices before drafting a factual point-by-point reply.',
    ],
    checklist: [
      {
        id: 'gen-1',
        label: 'Download original PDF and DIN/Reference Number from GST portal',
        detail: 'Verify notice authenticity and exact date of service.',
      },
      {
        id: 'gen-2',
        label: 'Pull GSTR-1, GSTR-2B, and GSTR-3B summaries for the cited period',
        detail: 'Check for matching differences in Books vs. Portal.',
      },
      {
        id: 'gen-3',
        label: 'Reconcile Electronic Cash & Credit Ledger balances',
        detail: 'Note any unutilized balance affecting interest computation.',
      },
    ],
    draftReply: `To,\nThe Proper Officer,\n[Insert Ward / Division / Commissionerate]\n\nRef: Reply to GST Notice / Intimation [Insert Reference No.]\nGSTIN: [Insert GSTIN]\n\nRespected Sir/Madam,\n\nWe acknowledge receipt of the above-referenced notice concerning [insert tax period / subject]. We are currently compiling the complete statutory records and reconciliations corresponding to the observations raised.\n\n1. Preliminary Position:\n   [Insert factual explanation referencing GSTR-1, GSTR-2B, GSTR-3B, and Books of Accounts.]\n\n2. Supporting Documents Enclosed:\n   • Annexure A: Period-wise reconciliation statement\n   • Annexure B: Copies of invoices / challans / ledgers\n\n3. Request:\n   We respectfully request your good office to review the enclosed submission and grant an opportunity for personal hearing prior to passing any adverse order.\n\nYours faithfully,\nAuthorised Signatory\nDate: [Insert Date]`,
  };
}
