import type { InvoiceRecord, ReminderChannel } from '../types/recon';

/** Formats currency using the Indian numbering system (lakhs/crores). */
export function formatINR(amount: number, options?: { decimals?: number; showDecimalsIfNeeded?: boolean }): string {
  const hasFraction = Math.abs(amount - Math.round(amount)) > 0.001;
  let maxDecimals = 0;
  let minDecimals = 0;

  if (options?.decimals !== undefined) {
    maxDecimals = options.decimals;
    minDecimals = options.decimals;
  } else if (options?.showDecimalsIfNeeded && hasFraction) {
    maxDecimals = 2;
    minDecimals = 2;
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  }).format(amount);
}

export function getStatusLabel(status: InvoiceRecord['status']): string {
  switch (status) {
    case 'matched':
      return 'Matched';
    case 'exact_match':
      return 'Exact Match';
    case 'ai_fuzzy':
      return 'AI Fuzzy Match';
    case 'value_mismatch':
      return 'Value Mismatch';
    case 'missing_2b':
      return 'Missing in 2B';
  }
}

export function getDraftVendorReminder(
  invoice: InvoiceRecord,
  channel: ReminderChannel,
  periodLabel: string,
  companyName: string,
  companyGstin: string,
): { subject?: string; body: string } {
  const prDate = invoice.pr.invoiceDate;
  const prInv = invoice.pr.invoiceNo;
  const prTax = formatINR(invoice.pr.taxAmount, { showDecimalsIfNeeded: true });

  if (invoice.originalStatus === 'missing_2b') {
    if (channel === 'whatsapp') {
      return {
        body: `Hi ${invoice.vendorContact}, this is the Accounts Payable team at ${companyName}. For our ${periodLabel} GSTR-2B reconciliation, invoice ${prInv} dated ${prDate} (GST: ${prTax}) is not yet reflecting under our GSTIN ${companyGstin}. Could you please file/amend GSTR-1 so we can avoid holding ITC under Sec. 16(2)(aa)? Thanks!`,
      };
    }
    return {
      subject: `Action Required: Invoice ${prInv} missing in GSTR-2B (${periodLabel})`,
      body: `Dear ${invoice.vendorContact},\n\nWe are reconciling our Purchase Register with GSTR-2B for the ${periodLabel} tax period. The following invoice recorded in our books is not yet appearing in our GSTR-2B:\n\n• Supplier GSTIN: ${invoice.gstin}\n• Invoice Number: ${prInv}\n• Invoice Date: ${prDate}\n• Taxable Value: ${formatINR(invoice.pr.taxableValue, { showDecimalsIfNeeded: true })}\n• Total GST: ${prTax}\n\nRequest you to verify whether GSTR-1 / IFF for ${periodLabel} has been filed with our correct GSTIN (${companyGstin}). As per Section 16(2)(aa) of the CGST Act, we will be required to hold the corresponding GST payment until it reflects in GSTR-2B.\n\nWarm regards,\nTax & Accounts Team\n${companyName}`,
    };
  }

  if (invoice.originalStatus === 'value_mismatch' && invoice.gstr2b) {
    const diff = formatINR(Math.abs(invoice.pr.taxAmount - invoice.gstr2b.taxAmount), {
      showDecimalsIfNeeded: true,
    });
    const gstrTax = formatINR(invoice.gstr2b.taxAmount, { showDecimalsIfNeeded: true });

    if (channel === 'whatsapp') {
      return {
        body: `Hi ${invoice.vendorContact}, quick GST check from ${companyName}. On invoice ${prInv} (${prDate}), our books show GST ${prTax}, while GSTR-2B for ${periodLabel} shows ${gstrTax} (difference of ${diff}). Please share a revised confirmation or amend GSTR-1 in the next cycle. Thank you!`,
      };
    }
    return {
      subject: `GST Value Variance on Invoice ${prInv} — ${periodLabel} GSTR-2B`,
      body: `Dear ${invoice.vendorContact},\n\nDuring our GSTR-2B vs. Purchase Register reconciliation for ${periodLabel}, we observed a tax value discrepancy on the following invoice:\n\n• Invoice Number: ${prInv} (dated ${prDate})\n• Purchase Register GST: ${prTax} (Taxable: ${formatINR(invoice.pr.taxableValue, { showDecimalsIfNeeded: true })})\n• GSTR-2B Reported GST: ${gstrTax} (Taxable: ${formatINR(invoice.gstr2b.taxableValue, { showDecimalsIfNeeded: true })})\n• Difference: ${diff}\n\nNote: ${invoice.mismatchSummary}\n\nKindly review the uploaded GSTR-1 entry and confirm if an amendment (Table 9A) or credit/debit note will be issued so we can align our ITC claim accurately.\n\nWarm regards,\nTax & Accounts Team\n${companyName}`,
    };
  }

  const gstrInv = invoice.gstr2b?.invoiceNo ?? 'N/A';
  const gstrDate = invoice.gstr2b?.invoiceDate ?? prDate;

  if (channel === 'whatsapp') {
    return {
      body: `Hi ${invoice.vendorContact}, quick heads-up from ${companyName}: for ${periodLabel} GSTR-2B, invoice ${prInv} (${prDate}) appears as ${gstrInv} (${gstrDate}) in your GSTR-1. We've matched it internally, please keep invoice series/dates aligned for future filings to avoid audit queries. Thanks!`,
    };
  }
  return {
    subject: `GSTR-1 Invoice Formatting Clarification: ${prInv} (${periodLabel})`,
    body: `Dear ${invoice.vendorContact},\n\nWhile reconciling our ${periodLabel} GSTR-2B, we noted a minor metadata mismatch on the following supply:\n\n• Purchase Register: ${prInv} dated ${prDate} (GST: ${prTax})\n• GSTR-2B Filing: ${gstrInv} dated ${gstrDate} (GST: ${formatINR(invoice.gstr2b?.taxAmount ?? invoice.pr.taxAmount, { showDecimalsIfNeeded: true })})\n\nWe have verified the underlying tax value matches and can reconcile this entry. For clean audit trail compliance, kindly confirm the canonical invoice number/date or align your e-invoice/GSTR-1 export format going forward.\n\nWarm regards,\nTax & Accounts Team\n${companyName}`,
  };
}

export function exportInvoicesToCsv(invoices: InvoiceRecord[], periodLabel: string): void {
  const headers = [
    'Vendor Name',
    'GSTIN',
    'PR Invoice No',
    'PR Date',
    'GSTR-2B Invoice No',
    'GSTR-2B Date',
    'Taxable Value (PR)',
    'Tax Amount (PR)',
    'Tax Amount (GSTR-2B)',
    'Status',
    'AI Confidence %',
    'Mismatch Type',
  ];

  const escapeCsv = (value: string | number) => {
    const str = String(value);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = invoices.map((inv) => [
    inv.vendorName,
    inv.gstin,
    inv.pr.invoiceNo,
    inv.pr.invoiceDate,
    inv.gstr2b?.invoiceNo ?? 'Not in 2B',
    inv.gstr2b?.invoiceDate ?? '—',
    inv.pr.taxableValue.toFixed(2),
    inv.pr.taxAmount.toFixed(2),
    inv.gstr2b ? inv.gstr2b.taxAmount.toFixed(2) : '0.00',
    getStatusLabel(inv.status),
    `${inv.confidence}%`,
    inv.mismatchType,
  ]);

  const csvContent = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `ReconAI-GSTR2B-${periodLabel.replace(/\s+/g, '-')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
