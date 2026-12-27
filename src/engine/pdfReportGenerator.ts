import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas-pro';
import { getAuthorityById } from '../data/authorities';
import { AMENDMENTS } from '../data/amendments';
import { evaluateNegativeListForPlot, getApplicableRegulationsForPlot } from './complianceEngine';
import { formatInr, round2, sqmToSqft, sqmToSqyd } from './unitConversions';
import type {
  ComplianceResult,
  JantriFeeResult,
  PlotInput,
  ReportOptions,
} from '../types/gdcr';
import { UI_TEXT } from '../i18n/translations';

/**
 * Generates a vector English A4 PDF using jsPDF + jspdf-autotable.
 * Pure, selectable text & crisp tables — works in Node/Vitest as well as browser.
 */
export function buildEnglishVectorPdf(
  input: PlotInput,
  result: ComplianceResult,
  options: ReportOptions,
  jantriResult?: JantriFeeResult,
  diagramPng?: string | null
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const auth = getAuthorityById(input.authorityId);
  const meta = input.metadata;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 14;

  // Header Banner
  doc.setFillColor(30, 58, 138);
  doc.roundedRect(marginX, 12, pageW - marginX * 2, 24, 2, 2, 'F');
  doc.setTextColor(191, 219, 254);
  doc.setFontSize(8);
  doc.text('GUJARAT COMPREHENSIVE GDCR (2017 - DEC 2026)', marginX + 5, 19);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text(
    options.format === 'summary'
      ? 'Plot Compliance Summary Report'
      : 'Detailed CGDCR Compliance Report',
    marginX + 5,
    27
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`${auth.name.en}  |  Zone: ${input.zone}  |  ${auth.category}`, marginX + 5, 32.5);

  // Project & Plot Metadata Table
  autoTable(doc, {
    startY: 40,
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2.2 },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold' },
    head: [['Plot / Project Profile', 'Value', 'Planning Parameter', 'Value']],
    body: [
      ['Project Name', meta?.projectName || '—', 'Building Type', UI_TEXT.buildingTypes[input.buildingType].en],
      ['Owner / Client', meta?.ownerName || '—', 'Road Width', `${result.effectiveRoadWidthM} m${input.cornerPlot ? ' (Corner)' : ''}`],
      ['Survey / FP No.', meta?.surveyOrFpNo || '—', 'Dimensions', `${input.widthM} m × ${input.depthM} m`],
      [
        'TP Scheme / City',
        [meta?.tpSchemeNo, meta?.villageOrCity].filter(Boolean).join(' • ') || '—',
        'Total Plot Area',
        `${result.plotAreaSqm} sq m (${round2(sqmToSqyd(result.plotAreaSqm))} sq yd)`,
      ],
    ],
  });

  // KPI Highlights Table
  let y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 72) + 5;
  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2.5, halign: 'center' },
    headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255], fontStyle: 'bold' },
    head: [['Max BUA', 'Max FSI', 'Max Height', 'Coverage', 'Parking Req.', 'Staircase']],
    body: [
      [
        `${result.totalMaxBuaSqm} sq m\n(${round2(sqmToSqft(result.totalMaxBuaSqm))} sq ft)`,
        `${result.totalMaxFsi}\n(${result.baseFsi} + ${result.chargeableFsi})`,
        `${result.maxPermissibleHeightM} m\n(~${result.estimatedMaxFloors} flr)`,
        `${result.groundCoveragePct}%\n(${result.buildableFootprintSqm} sq m)`,
        `${result.parkingAreaSqm} sq m\n(~${result.estimatedCarSpaces} ECS)`,
        `${result.staircaseMinWidthM} m\n(${result.requiresDualStaircase ? 'Dual' : 'Single'})`,
      ],
    ],
  });

  y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 22) + 5;

  // Embedded Diagram & Uploaded Sketch (if available)
  if (options.includeDiagram && diagramPng) {
    const hasSketch = options.includeSketchImage && Boolean(input.geometry?.sketchDataUrl);
    const imgW = hasSketch ? 88 : 140;
    const imgX = hasSketch ? marginX : (pageW - imgW) / 2;
    try {
      doc.addImage(diagramPng, 'PNG', imgX, y, imgW, 60);
      if (hasSketch && input.geometry?.sketchDataUrl) {
        doc.addImage(input.geometry.sketchDataUrl, 'PNG', marginX + 94, y, 88, 60);
      }
      y += 64;
    } catch {
      // Skip invalid image buffers safely
    }
  }

  // Flags Summary
  autoTable(doc, {
    startY: y,
    theme: 'striped',
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255] },
    head: [['Compliance Flags & Advisories', 'Details', 'Citation']],
    body: result.flags
      .slice(0, options.format === 'summary' ? 6 : 12)
      .map((f) => [f.title.en, f.detail.en, f.citation]),
  });

  y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 30) + 5;

  // Summary Jantri section if selected
  if (options.includeJantri && jantriResult) {
    autoTable(doc, {
      startY: y,
      theme: 'grid',
      styles: { fontSize: 8.5, cellPadding: 2.2 },
      headStyles: { fillColor: [15, 118, 110], textColor: [255, 255, 255] },
      head: [['Jantri & Development-Charge Estimate (Indicative INR)', 'Amount (₹)']],
      body: [
        [`Jantri Land Value (Active 15 Apr 2023 Rates)`, formatInr(jantriResult.jantriLandValue)],
        [`Taxable Base (${jantriResult.valuationBasisUsed.toUpperCase()})`, formatInr(jantriResult.taxableValuationBase)],
        [`Stamp Duty (${jantriResult.effectiveStampDutyPercent}%) + Registration Fee`, formatInr(jantriResult.totalConveyanceDuty)],
        ['Chargeable FSI Cost', formatInr(jantriResult.chargeableFsiCost)],
        ['Development Charge + Scrutiny Fee', formatInr(jantriResult.developmentCharge + jantriResult.scrutinyFee)],
        ['Optional Betterment Levy + NA Premium', formatInr(jantriResult.totalOptionalCharges)],
        ['Grand Estimated Outlay', formatInr(jantriResult.grandTotalOutlay)],
      ],
    });
  }

  // Detailed Mode extra pages
  if (options.format === 'detailed') {
    doc.addPage();
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 138);
    doc.text('1. Detailed CGDCR Parameter & Formula Breakdown', marginX, 18);

    autoTable(doc, {
      startY: 22,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2.2 },
      headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255] },
      head: [['Parameter', 'Calculated Value', 'Formula / Basis', 'Citation']],
      body: result.formulaRows.map((r) => [r.parameter.en, r.value, r.formula, r.citation]),
    });

    const y2 = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 90) + 8;
    doc.text('2. Zone-Wise Negative-List & Permissible Uses (Nov 25, 2026)', marginX, y2);
    const negList = evaluateNegativeListForPlot(input.zone, result.effectiveRoadWidthM);
    autoTable(doc, {
      startY: y2 + 4,
      theme: 'striped',
      styles: { fontSize: 7.8, cellPadding: 2 },
      headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255] },
      head: [['Activity / Use', 'Status', 'Condition / Reason']],
      body: negList.map((e) => [
        e.activity.name.en,
        UI_TEXT.permissionLabels[e.status].en,
        e.reason.en,
      ]),
    });

    doc.addPage();
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 138);
    doc.text('3. Part I Approval Checklist & Recent Amendments', marginX, 18);

    autoTable(doc, {
      startY: 22,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2.2 },
      headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255] },
      head: [['Stage', 'Requirement', 'Citation']],
      body: result.applicableChecklist.map((c) => [c.stage.en, c.item.en, c.citation]),
    });

    const y3 = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 80) + 8;
    autoTable(doc, {
      startY: y3,
      theme: 'striped',
      styles: { fontSize: 7.8, cellPadding: 2 },
      headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255] },
      head: [['Date', 'Amendment Title', 'Status']],
      body: AMENDMENTS.slice(0, 7).map((a) => [
        a.date,
        a.title.en,
        UI_TEXT.statusLabels[a.status].en,
      ]),
    });

    const ySign = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 170) + 18;
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text('Owner / Applicant Signature: ______________________', marginX, ySign);
    doc.text('Licensed Architect (POR): ______________________', marginX + 95, ySign);

    // PAGE 4+: ALL APPLICABLE REGULATIONS ACROSS PART I, PART II & PART III
    const applicable = getApplicableRegulationsForPlot(input, result);
    doc.addPage();
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 58, 138);
    doc.text('4. Applicable CGDCR Regulations — Parts I, II & III', marginX, 18);
    doc.setFontSize(8.2);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Includes ${applicable.partI.length} Part I (Procedure), ${applicable.partII.length} Part II (Planning), and ${applicable.partIII.length} Part III (Performance) regulations applicable to this plot.`,
      marginX,
      23.5
    );

    autoTable(doc, {
      startY: 27,
      theme: 'grid',
      styles: { fontSize: 7.4, cellPadding: 2, overflow: 'linebreak' },
      headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: { 0: { cellWidth: 16 }, 1: { cellWidth: 25 }, 2: { cellWidth: 44 }, 3: { cellWidth: 'auto' } },
      head: [['Part', 'Clause', 'Regulation Title', 'Applicable Requirement Summary']],
      body: applicable.all.map((sec) => [
        `Part ${sec.part}`,
        sec.regNumber,
        sec.title.en,
        sec.summary.en,
      ]),
    });
  }

  // Footers & page numbers on every page
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(UI_TEXT.disclaimerShort.en, marginX, pageH - 8, { maxWidth: pageW - 42 });
    doc.text(`Page ${i} / ${totalPages}`, pageW - marginX, pageH - 8, { align: 'right' });
  }

  return doc;
}

/**
 * Downloads either:
 * - English crisp vector PDF (jsPDF + autotable), OR
 * - Gujarati / Bilingual HarfBuzz-shaped PDF by capturing rendered Noto Sans Gujarati A4 HTML pages.
 */
export async function downloadCompliancePdf(
  input: PlotInput,
  result: ComplianceResult,
  options: ReportOptions,
  jantriResult?: JantriFeeResult,
  diagramPng?: string | null
): Promise<void> {
  const safeName = (input.metadata?.projectName || `CGDCR-${input.zone}-${Math.round(result.plotAreaSqm)}sqm`)
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 40);
  const fileName = `${safeName}_${options.format}_${options.language}.pdf`;

  if (options.language === 'en') {
    const doc = buildEnglishVectorPdf(input, result, options, jantriResult, diagramPng);
    doc.save(fileName);
    return;
  }

  // Gujarati or Bilingual: capture native browser HarfBuzz-shaped A4 HTML pages
  const root = document.getElementById('gujarati-pdf-root');
  if (!root) {
    throw new Error('Gujarati report preview container not ready.');
  }

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const pages = Array.from(root.querySelectorAll<HTMLElement>('.pdf-a4-page'));
  if (pages.length === 0) {
    throw new Error('No A4 report pages found to export.');
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  for (let i = 0; i < pages.length; i++) {
    const canvas = await html2canvas(pages[i], {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
    });
    const imgData = canvas.toDataURL('image/jpeg', 0.94);
    if (i > 0) doc.addPage();
    doc.addImage(imgData, 'JPEG', 0, 0, pageW, Math.min(pageH, (canvas.height * pageW) / canvas.width));
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`${i + 1} / ${pages.length}`, pageW - 10, pageH - 5, { align: 'right' });
  }

  doc.save(fileName);
}
