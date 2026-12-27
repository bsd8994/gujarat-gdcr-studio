import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getAuthorityById } from '../data/authorities';
import { GDCR_FORMS } from '../data/forms';
import type { ComplianceResult, GdcrFormDefinition, LanguageMode, PlotInput } from '../types/gdcr';
import { UI_TEXT } from '../i18n/translations';
import { pdfSafeText as S } from './pdfReportGenerator';

export function buildFormPdfDoc(
  forms: GdcrFormDefinition[],
  input?: PlotInput,
  result?: ComplianceResult,
  prefill = true
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 12;
  const contentW = pageW - marginX * 2;
  const auth = input ? getAuthorityById(input.authorityId) : undefined;
  const meta = input?.metadata;

  forms.forEach((form, index) => {
    if (index > 0) doc.addPage();

    // Header
    doc.setFillColor(30, 58, 138);
    doc.roundedRect(marginX, 11, contentW, 21, 2, 2, 'F');
    doc.setTextColor(191, 219, 254);
    doc.setFontSize(7.8);
    doc.setFont('helvetica', 'bold');
    doc.text(S(`${form.formCode.toUpperCase()}  |  ${form.scheduleRef}`), marginX + 5, 17.5);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(S(form.title.en), marginX + 5, 25, { maxWidth: contentW - 10 });

    // Meta line
    doc.setTextColor(51, 65, 85);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    doc.text(S(`To: The Competent Authority${auth ? ` (${auth.name.en})` : ''}`), marginX, 38.5);
    doc.text(S(`Purpose: ${form.purpose.en}`), marginX, 43.8, { maxWidth: contentW });
    doc.text(S(`Filed By: ${form.filedBy.en}`), marginX, 51.5);

    // Pre-filled / blank table
    const prefillRows: Array<[string, string]> = prefill && input && result
      ? [
          ['Authority / Category', S(`${auth?.name.en ?? '-'} (${auth?.category ?? '-'})`)],
          ['Project Name', S(meta?.projectName || '____________________________________')],
          ['Owner / Applicant Name', S(meta?.ownerName || '____________________________________')],
          ['Survey / FP No. & TP Scheme', S([meta?.surveyOrFpNo, meta?.tpSchemeNo].filter(Boolean).join(' | ') || '____________________________________')],
          ['Village / City', S(meta?.villageOrCity || '____________________________________')],
          ['Use Zone & Building Type', S(`${input.zone} | ${UI_TEXT.buildingTypes[input.buildingType].en}`)],
          ['Plot Size / Area / Road', S(`${input.widthM} m x ${input.depthM} m (${result.plotAreaSqm} sq m) | Road: ${result.effectiveRoadWidthM} m`)],
          ['FSI / Max BUA / Height', S(`FSI ${result.totalMaxFsi} | BUA ${result.totalMaxBuaSqm} sq m | Max Ht ${result.maxPermissibleHeightM} m`)],
          ['Architect / Engineer (POR)', S([meta?.architectName, meta?.architectLicenseNo].filter(Boolean).join(' | ') || '____________________________________')],
        ]
      : [
          ['Authority / Category', '____________________________________'],
          ['Project Name', '____________________________________'],
          ['Owner / Applicant Name', '____________________________________'],
          ['Survey / FP No. & TP Scheme', '____________________________________'],
          ['Village / City', '____________________________________'],
          ['Use Zone & Building Type', '____________________________________'],
          ['Plot Size / Area / Road', '____________________________________'],
          ['Architect / Engineer (POR)', '____________________________________'],
        ];

    autoTable(doc, {
      startY: 56,
      margin: { left: marginX, right: marginX },
      tableWidth: contentW,
      rowPageBreak: 'avoid',
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 8.0, cellPadding: 2.2, overflow: 'linebreak' },
      headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 56, fontStyle: 'bold' }, 1: { cellWidth: 130 } },
      head: [['Applicant / Plot Particulars', 'Details']],
      body: prefillRows,
    });

    let y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 116) + 5.5;

    // Form-specific fillable fields
    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      tableWidth: contentW,
      rowPageBreak: 'avoid',
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 8.0, cellPadding: 2.8, overflow: 'linebreak' },
      headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 86 }, 1: { cellWidth: 100 } },
      head: [['Required Form Declaration / Field', 'Entry (Fill Here)']],
      body: form.fields.map((f) => [S(f.en), '____________________________________']),
    });

    y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 36) + 5.5;

    // Enclosures checklist
    if (form.enclosures.length > 0) {
      autoTable(doc, {
        startY: y,
        margin: { left: marginX, right: marginX },
        tableWidth: contentW,
        rowPageBreak: 'avoid',
        theme: 'striped',
        styles: { font: 'helvetica', fontSize: 7.8, cellPadding: 2.1, overflow: 'linebreak' },
        headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255] },
        columnStyles: { 0: { cellWidth: 18, halign: 'center' }, 1: { cellWidth: 168 } },
        head: [['Attached', 'Required Supporting Documents / Enclosures']],
        body: form.enclosures.map((e) => ['[   ]', S(e.en)]),
      });
      y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 24) + 6;
    }

    // Declaration & Signature block
    doc.setFontSize(8.2);
    doc.setTextColor(30, 41, 59);
    doc.text(
      'Declaration: I/We hereby declare that the particulars furnished above and enclosed drawings conform to Gujarat CGDCR 2017 (as amended).',
      marginX,
      Math.min(y + 4, pageH - 42),
      { maxWidth: pageW - marginX * 2 }
    );
    const signY = Math.min(y + 24, pageH - 22);
    doc.text('Owner / Applicant Signature & Date: ___________________', marginX, signY);
    doc.text('Licensed POR Signature & Seal: ___________________', marginX + 95, signY);
  });

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Reference template aligned with Gujarat CGDCR 2017 Schedules. Verify authority-specific ODPS form before final filing.',
      marginX,
      pageH - 8,
      { maxWidth: pageW - 40 }
    );
    doc.text(`Page ${i} / ${totalPages}`, pageW - marginX, pageH - 8, { align: 'right' });
  }

  return doc;
}

export function downloadSingleFormPdf(
  form: GdcrFormDefinition,
  input?: PlotInput,
  result?: ComplianceResult,
  prefill = true
): void {
  const doc = buildFormPdfDoc([form], input, result, prefill);
  const safe = form.formCode.replace(/[^a-zA-Z0-9]+/g, '_');
  doc.save(`CGDCR_${safe}${prefill ? '_Prefilled' : '_Blank'}.pdf`);
}

export function downloadAllFormsBundlePdf(
  input?: PlotInput,
  result?: ComplianceResult,
  prefill = true
): void {
  const doc = buildFormPdfDoc(GDCR_FORMS, input, result, prefill);
  doc.save(`Gujarat_CGDCR_All_18_Forms_Bundle${prefill ? '_Prefilled' : '_Blank'}.pdf`);
}

export function downloadFormTextTemplate(
  form: GdcrFormDefinition,
  lang: LanguageMode,
  input?: PlotInput,
  result?: ComplianceResult,
  prefill = true
): void {
  const pick = (o: { en: string; gu: string }) =>
    lang === 'en' ? o.en : lang === 'gu' ? o.gu : `${o.en} / ${o.gu}`;
  const lines = [
    `=== ${form.formCode} — ${pick(form.title)} ===`,
    `Reference: ${form.scheduleRef}`,
    `Purpose: ${pick(form.purpose)}`,
    `Filed By: ${pick(form.filedBy)}`,
    '',
    '--- PLOT & APPLICANT DETAILS ---',
    `Project: ${prefill && input?.metadata?.projectName ? input.metadata.projectName : '____________________'}`,
    `Owner: ${prefill && input?.metadata?.ownerName ? input.metadata.ownerName : '____________________'}`,
    `Survey/FP No.: ${prefill && input?.metadata?.surveyOrFpNo ? input.metadata.surveyOrFpNo : '____________________'}`,
    `TP Scheme/City: ${prefill && input?.metadata ? [input.metadata.tpSchemeNo, input.metadata.villageOrCity].filter(Boolean).join(' • ') : '____________________'}`,
    `Zone/Area/Road: ${prefill && input && result ? `${input.zone} | ${result.plotAreaSqm} sq m | ${result.effectiveRoadWidthM} m` : '____________________'}`,
    '',
    '--- FORM FIELDS ---',
    ...form.fields.map((f, i) => `${i + 1}. ${pick(f)}: ____________________`),
    '',
    '--- REQUIRED ENCLOSURES ---',
    ...form.enclosures.map((e) => `[ ] ${pick(e)}`),
    '',
    'Owner Signature: ____________________    POR Signature & Seal: ____________________',
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CGDCR_${form.formCode.replace(/[^a-zA-Z0-9]+/g, '_')}_${lang}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
