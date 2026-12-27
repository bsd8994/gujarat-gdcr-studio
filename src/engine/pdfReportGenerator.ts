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
 * Sanitizes Unicode characters that jsPDF's built-in Helvetica (WinAnsi encoding)
 * cannot encode — prevents corrupted glyphs like "¹" for ₹, '"e' for ≥, and broken spacing.
 */
export function pdfSafeText(raw: string): string {
  return String(raw ?? '')
    .replace(/\u20B9/g, 'Rs. ')       // ₹ -> Rs.
    .replace(/\u2265/g, '>= ')        // ≥ -> >=
    .replace(/\u2264/g, '<= ')        // ≤ -> <=
    .replace(/\u2212/g, '-')          // Unicode minus − -> ASCII -
    .replace(/\u00D7/g, 'x')          // × -> x (clean uniform kerning)
    .replace(/\u00F7/g, '/')          // ÷ -> /
    .replace(/\u00A7/g, 'Sec. ')      // § -> Sec.
    .replace(/\u2192/g, '->')         // → -> ->
    .replace(/\u2022/g, '|')          // • -> |
    .replace(/[\u2013\u2014]/g, '-')  // en/em dash -> ASCII -
    .replace(/[\u2018\u2019]/g, "'")  // smart single quotes
    .replace(/[\u201C\u201D]/g, '"')  // smart double quotes
    .replace(/\u2026/g, '...')        // ellipsis -> ...
    .replace(/\u00A0/g, ' ')          // NBSP -> space
    .replace(/\u00B2/g, '^2')         // ² -> ^2
    .replace(/\u00B3/g, '^3')         // ³ -> ^3
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function pdfInr(amount: number): string {
  return pdfSafeText(formatInr(amount));
}

/**
 * Generates a crisp, compact, properly typeset vector English A4 PDF using jsPDF + jspdf-autotable.
 * Pure selectable text, consistent Helvetica font sizing, zero broken glyphs, zero clipped cells,
 * and balanced pagination (no orphan split rows).
 */
export function buildEnglishVectorPdf(
  input: PlotInput,
  result: ComplianceResult,
  options: ReportOptions,
  jantriResult?: JantriFeeResult,
  diagramImg?: string | null
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });
  const auth = getAuthorityById(input.authorityId);
  const meta = input.metadata;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 12;
  const contentW = pageW - marginX * 2; // 186 mm

  const S = pdfSafeText;
  const tableBase = {
    font: 'helvetica',
    textColor: [30, 41, 59] as [number, number, number],
    lineColor: [203, 213, 225] as [number, number, number],
    lineWidth: 0.2,
    overflow: 'linebreak' as const,
  };

  const sectionHeading = (title: string, yPos: number, subtitle?: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 58, 138);
    doc.text(S(title), marginX, yPos);
    doc.setDrawColor(30, 58, 138);
    doc.setLineWidth(0.45);
    doc.line(marginX, yPos + 1.4, pageW - marginX, yPos + 1.4);
    if (subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(71, 85, 105);
      doc.text(S(subtitle), marginX, yPos + 5.6);
      return yPos + 8.5;
    }
    return yPos + 4.5;
  };

  // =========================================================================
  // PAGE 1 — COVER, PROFILE, KPI STRIP, SCALED DIAGRAM, FLAGS & JANTRI
  // =========================================================================
  doc.setFillColor(30, 58, 138);
  doc.roundedRect(marginX, 10, contentW, 21, 2, 2, 'F');
  doc.setTextColor(191, 219, 254);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('GUJARAT COMPREHENSIVE GDCR (2017 - DEC 2026)', marginX + 5, 16);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(
    options.format === 'summary'
      ? 'Plot Compliance Summary Report'
      : 'Detailed CGDCR Compliance Report',
    marginX + 5,
    22.5
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.text(
    S(`${auth.name.en}  |  Zone: ${input.zone}  |  Category: ${auth.category}`),
    marginX + 5,
    27.5
  );

  // Date stamp top-right inside banner
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  doc.setFontSize(7.5);
  doc.setTextColor(219, 234, 254);
  doc.text(S(`Generated: ${today}`), pageW - marginX - 5, 16, { align: 'right' });

  // Plot Profile Table
  autoTable(doc, {
    startY: 34.5,
    margin: { left: marginX, right: marginX },
    tableWidth: contentW,
    theme: 'grid',
    rowPageBreak: 'avoid',
    styles: { ...tableBase, fontSize: 7.8, cellPadding: 2.0 },
    headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: 'bold', fontSize: 7.8 },
    columnStyles: {
      0: { cellWidth: 32, fontStyle: 'bold', fillColor: [248, 250, 252] },
      1: { cellWidth: 61 },
      2: { cellWidth: 33, fontStyle: 'bold', fillColor: [248, 250, 252] },
      3: { cellWidth: 60 },
    },
    head: [['Plot / Project Profile', 'Value', 'Planning Parameter', 'Value']],
    body: [
      ['Project Name', S(meta?.projectName || '-'), 'Building Type', S(UI_TEXT.buildingTypes[input.buildingType].en)],
      ['Owner / Client', S(meta?.ownerName || '-'), 'Road Width', S(`${result.effectiveRoadWidthM} m${input.cornerPlot ? ' (Corner Plot)' : ''}`)],
      ['Survey / FP No.', S(meta?.surveyOrFpNo || '-'), 'Dimensions', S(`${input.widthM} m x ${input.depthM} m`)],
      [
        'TP Scheme / City',
        S([meta?.tpSchemeNo, meta?.villageOrCity].filter(Boolean).join(' | ') || '-'),
        'Total Plot Area',
        S(`${result.plotAreaSqm.toLocaleString('en-IN')} sq m (${round2(sqmToSqyd(result.plotAreaSqm)).toLocaleString('en-IN')} sq yd)`),
      ],
    ],
  });

  // KPI Highlights Table
  let y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 64) + 4;
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    tableWidth: contentW,
    theme: 'grid',
    rowPageBreak: 'avoid',
    styles: { ...tableBase, fontSize: 7.8, cellPadding: 2.2, halign: 'center' },
    headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.6 },
    bodyStyles: { fontStyle: 'bold', textColor: [15, 23, 42] },
    head: [['Max BUA', 'Max FSI', 'Max Height', 'Coverage', 'Parking Req.', 'Staircase']],
    body: [
      [
        S(`${result.totalMaxBuaSqm.toLocaleString('en-IN')} sq m\n(${round2(sqmToSqft(result.totalMaxBuaSqm)).toLocaleString('en-IN')} sq ft)`),
        S(`${result.totalMaxFsi}\n(${result.baseFsi} + ${result.chargeableFsi})`),
        S(`${result.maxPermissibleHeightM} m\n(~${result.estimatedMaxFloors} flr)`),
        S(`${result.groundCoveragePct}%\n(${result.buildableFootprintSqm.toLocaleString('en-IN')} sq m)`),
        S(`${result.parkingAreaSqm.toLocaleString('en-IN')} sq m\n(~${result.estimatedCarSpaces} ECS)`),
        S(`${result.staircaseMinWidthM} m\n(${result.requiresDualStaircase ? 'Dual' : 'Single'})`),
      ],
    ],
  });

  y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 18) + 4.5;

  // Embedded Diagram & Uploaded Sketch — preserve exact 1040:760 (1.368) aspect ratio!
  if (options.includeDiagram && diagramImg) {
    const hasSketch = options.includeSketchImage && Boolean(input.geometry?.sketchDataUrl);
    const fmt = diagramImg.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
    const imgW = hasSketch ? 88 : 104;
    const imgH = imgW * (760 / 1040); // exact aspect ratio (~64.3mm or ~76mm)
    const imgX = hasSketch ? marginX : (pageW - imgW) / 2;
    try {
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.25);
      doc.rect(imgX - 0.5, y - 0.5, imgW + 1, imgH + 1);
      doc.addImage(diagramImg, fmt, imgX, y, imgW, imgH, undefined, 'FAST');

      if (hasSketch && input.geometry?.sketchDataUrl) {
        const sUrl = input.geometry.sketchDataUrl;
        const sFmt = sUrl.startsWith('data:image/jpeg') ? 'JPEG' : 'PNG';
        doc.rect(marginX + 97.5, y - 0.5, imgW + 1, imgH + 1);
        doc.addImage(sUrl, sFmt, marginX + 98, y, imgW, imgH, undefined, 'FAST');
      }
      y += imgH + 5;
    } catch {
      // Skip invalid image buffers safely
    }
  }

  // Compliance Flags Summary
  autoTable(doc, {
    startY: y,
    margin: { left: marginX, right: marginX },
    tableWidth: contentW,
    theme: 'striped',
    rowPageBreak: 'avoid',
    styles: { ...tableBase, fontSize: 7.5, cellPadding: 1.9 },
    headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.6 },
    columnStyles: {
      0: { cellWidth: 46, fontStyle: 'bold' },
      1: { cellWidth: 100 },
      2: { cellWidth: 40 },
    },
    head: [['Compliance Flags & Advisories', 'Details', 'Citation']],
    body: result.flags
      .slice(0, options.format === 'summary' ? 6 : 12)
      .map((f) => [S(f.title.en), S(f.detail.en), S(f.citation)]),
  });

  y = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y + 26) + 5;

  // Jantri & Development-Charge Estimate
  if (options.includeJantri && jantriResult) {
    autoTable(doc, {
      startY: y,
      margin: { left: marginX, right: marginX },
      tableWidth: contentW,
      theme: 'grid',
      rowPageBreak: 'avoid',
      styles: { ...tableBase, fontSize: 7.8, cellPadding: 2.0 },
      headStyles: { fillColor: [15, 118, 110], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 136 },
        1: { cellWidth: 50, halign: 'right', fontStyle: 'bold' },
      },
      head: [['Jantri & Development-Charge Estimate (Indicative INR)', 'Amount (Rs.)']],
      body: [
        ['Jantri Land Value (Active 15 Apr 2023 Rates)', pdfInr(jantriResult.jantriLandValue)],
        [`Taxable Base (${jantriResult.valuationBasisUsed.toUpperCase()})`, pdfInr(jantriResult.taxableValuationBase)],
        [`Stamp Duty (${jantriResult.effectiveStampDutyPercent}%) + Registration Fee`, pdfInr(jantriResult.totalConveyanceDuty)],
        ['Chargeable FSI Cost (Premium FSI)', pdfInr(jantriResult.chargeableFsiCost)],
        ['Development Charge + Plan Scrutiny Fee', pdfInr(jantriResult.developmentCharge + jantriResult.scrutinyFee)],
        ['Optional Betterment Levy + NA Premium', pdfInr(jantriResult.totalOptionalCharges)],
        [
          { content: 'Grand Estimated Outlay', styles: { fontStyle: 'bold', fillColor: [240, 253, 250], textColor: [15, 118, 110] } },
          { content: pdfInr(jantriResult.grandTotalOutlay), styles: { fontStyle: 'bold', halign: 'right', fillColor: [240, 253, 250], textColor: [15, 118, 110] } },
        ],
      ],
    });
  }

  // =========================================================================
  // DETAILED MODE PAGES (2, 3 & 4 — BALANCED, ZERO ORPHAN ROWS)
  // =========================================================================
  if (options.format === 'detailed') {
    // PAGE 2: PARAMETER BREAKDOWN + NEGATIVE LIST
    doc.addPage();
    let p2y = sectionHeading(
      '1. Detailed CGDCR Parameter & Formula Breakdown',
      16,
      `Authority: ${auth.shortName} (${auth.category}) | Zone: ${input.zone} | Road: ${result.effectiveRoadWidthM} m`
    );

    autoTable(doc, {
      startY: p2y,
      margin: { left: marginX, right: marginX },
      tableWidth: contentW,
      theme: 'grid',
      rowPageBreak: 'avoid',
      styles: { ...tableBase, fontSize: 7.7, cellPadding: 2.1 },
      headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.7 },
      columnStyles: {
        0: { cellWidth: 42, fontStyle: 'bold' },
        1: { cellWidth: 34 },
        2: { cellWidth: 68 },
        3: { cellWidth: 42 },
      },
      head: [['Parameter', 'Calculated Value', 'Formula / Basis', 'Citation']],
      body: result.formulaRows.map((r) => [S(r.parameter.en), S(r.value), S(r.formula), S(r.citation)]),
    });

    const y2 = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 90) + 10;
    p2y = sectionHeading(
      '2. Zone-Wise Negative-List & Permissible Uses (Nov 25, 2026)',
      y2,
      `Evaluated for Zone ${input.zone} on a ${result.effectiveRoadWidthM} m abutting road.`
    );

    const negList = evaluateNegativeListForPlot(input.zone, result.effectiveRoadWidthM);
    autoTable(doc, {
      startY: p2y,
      margin: { left: marginX, right: marginX },
      tableWidth: contentW,
      theme: 'striped',
      rowPageBreak: 'avoid',
      styles: { ...tableBase, fontSize: 7.6, cellPadding: 2.1 },
      headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.7 },
      columnStyles: {
        0: { cellWidth: 48, fontStyle: 'bold' },
        1: { cellWidth: 34 },
        2: { cellWidth: 104 },
      },
      head: [['Activity / Use', 'Status', 'Condition / Reason']],
      body: negList.map((e) => [
        S(e.activity.name.en),
        S(UI_TEXT.permissionLabels[e.status].en),
        S(e.reason.en),
      ]),
    });

    // PAGE 3: APPROVAL CHECKLIST + AMENDMENTS + SIGN-OFF
    doc.addPage();
    let p3y = sectionHeading(
      '3. Part I Approval Checklist & Recent Amendments',
      16,
      'Mandatory filing sequence from land title verification through Building Use (BU) Permission.'
    );

    autoTable(doc, {
      startY: p3y,
      margin: { left: marginX, right: marginX },
      tableWidth: contentW,
      theme: 'grid',
      rowPageBreak: 'avoid',
      styles: { ...tableBase, fontSize: 7.8, cellPadding: 2.2 },
      headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.8 },
      columnStyles: {
        0: { cellWidth: 30, fontStyle: 'bold' },
        1: { cellWidth: 112 },
        2: { cellWidth: 44 },
      },
      head: [['Stage', 'Requirement', 'Citation']],
      body: result.applicableChecklist.map((c) => [S(c.stage.en), S(c.item.en), S(c.citation)]),
    });

    const y3 = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 80) + 10;
    p3y = sectionHeading('Key CGDCR Amendments Referenced (2017 - Dec 2026)', y3);

    autoTable(doc, {
      startY: p3y,
      margin: { left: marginX, right: marginX },
      tableWidth: contentW,
      theme: 'striped',
      rowPageBreak: 'avoid',
      styles: { ...tableBase, fontSize: 7.7, cellPadding: 2.1 },
      headStyles: { fillColor: [51, 65, 85], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.7 },
      columnStyles: {
        0: { cellWidth: 26, fontStyle: 'bold' },
        1: { cellWidth: 128 },
        2: { cellWidth: 32 },
      },
      head: [['Date', 'Amendment Title', 'Status']],
      body: AMENDMENTS.slice(0, 8).map((a) => [
        S(a.date),
        S(a.title.en),
        S(UI_TEXT.statusLabels[a.status].en),
      ]),
    });

    // Clean bordered verification sign-off box
    const ySign = ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 170) + 12;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.roundedRect(marginX, ySign, contentW, 30, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(15, 23, 42);
    doc.text('Owner / Applicant Verification', marginX + 6, ySign + 7);
    doc.text('Licensed Architect / Engineer (POR)', marginX + 98, ySign + 7);
    doc.setDrawColor(100, 116, 139);
    doc.line(marginX + 6, ySign + 21, marginX + 82, ySign + 21);
    doc.line(marginX + 98, ySign + 21, marginX + 178, ySign + 21);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.4);
    doc.setTextColor(71, 85, 105);
    doc.text(S(meta?.ownerName || 'Signature & Date'), marginX + 6, ySign + 25.5);
    doc.text(
      S([meta?.architectName, meta?.architectLicenseNo].filter(Boolean).join(' | ') || 'Signature, Seal & License No.'),
      marginX + 98,
      ySign + 25.5
    );

    // PAGE 4+: ALL APPLICABLE REGULATIONS — COMFORTABLE, READABLE FONTS (AUTO-PAGINATED)
    const applicable = getApplicableRegulationsForPlot(input, result);
    doc.addPage();
    const p4y = sectionHeading(
      '4. Applicable CGDCR Regulations - Parts I, II & III',
      16,
      `Includes ${applicable.partI.length} Part I (Procedure), ${applicable.partII.length} Part II (Planning), and ${applicable.partIII.length} Part III (Performance) regulations applicable to this plot.`
    );

    autoTable(doc, {
      startY: p4y,
      margin: { left: marginX, right: marginX, top: 15, bottom: 16 },
      tableWidth: contentW,
      theme: 'grid',
      rowPageBreak: 'avoid',
      showHead: 'everyPage',
      styles: { ...tableBase, fontSize: 8.0, cellPadding: 2.3, valign: 'top' },
      headStyles: { fillColor: [30, 58, 138], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.2, cellPadding: 2.5 },
      columnStyles: {
        0: { cellWidth: 16, fontStyle: 'bold', textColor: [30, 58, 138] },
        1: { cellWidth: 26, fontStyle: 'bold' },
        2: { cellWidth: 44, fontStyle: 'bold' },
        3: { cellWidth: 100 },
      },
      head: [['Part', 'Clause', 'Regulation Title', 'Applicable Requirement Summary']],
      body: applicable.all.map((sec) => [
        `Part ${sec.part}`,
        S(sec.regNumber),
        S(sec.title.en),
        S(sec.summary.en),
      ]),
    });
  }

  // Footers & page numbers on every page
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(marginX, pageH - 11.5, pageW - marginX, pageH - 11.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.6);
    doc.setTextColor(100, 116, 139);
    doc.text(S(UI_TEXT.disclaimerShort.en), marginX, pageH - 7.5, { maxWidth: contentW - 24 });
    doc.setFont('helvetica', 'bold');
    doc.text(`Page ${i} / ${totalPages}`, pageW - marginX, pageH - 7.5, { align: 'right' });
  }

  return doc;
}

/**
 * Downloads either:
 * - English crisp, compact vector PDF (jsPDF + autotable), OR
 * - Gujarati / Bilingual HarfBuzz-shaped PDF by capturing rendered Noto Sans Gujarati A4 HTML pages.
 */
export async function downloadCompliancePdf(
  input: PlotInput,
  result: ComplianceResult,
  options: ReportOptions,
  jantriResult?: JantriFeeResult,
  diagramImg?: string | null
): Promise<void> {
  const safeName = (input.metadata?.projectName || `CGDCR-${input.zone}-${Math.round(result.plotAreaSqm)}sqm`)
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 40);
  const fileName = `${safeName}_${options.format}_${options.language}.pdf`;

  if (options.language === 'en') {
    const doc = buildEnglishVectorPdf(input, result, options, jantriResult, diagramImg);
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

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  let isFirstPdfPage = true;
  const usableH = pageH - 4; // leave clean bottom breathing room for page number

  for (let i = 0; i < pages.length; i++) {
    const canvas = await html2canvas(pages[i], {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: 794,
    });

    const naturalH = (canvas.height * pageW) / canvas.width;
    if (naturalH <= pageH + 1.5) {
      // Exact 1:1 aspect ratio — zero vertical squash or horizontal stretching
      const imgData = canvas.toDataURL('image/jpeg', 0.78);
      if (!isFirstPdfPage) doc.addPage();
      isFirstPdfPage = false;
      doc.addImage(imgData, 'JPEG', 0, 0, pageW, Math.min(pageH, naturalH), undefined, 'FAST');
    } else {
      // Safety net: slice tall page into exact A4-aspect-ratio chunks so text never distorts
      const slicePxH = Math.floor((canvas.width * usableH) / pageW);
      let offsetY = 0;
      while (offsetY < canvas.height) {
        const curH = Math.min(slicePxH, canvas.height - offsetY);
        if (curH < 24) break;
        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = curH;
        const ctx = sliceCanvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
          ctx.drawImage(canvas, 0, offsetY, canvas.width, curH, 0, 0, canvas.width, curH);
        }
        const sliceImg = sliceCanvas.toDataURL('image/jpeg', 0.78);
        const renderedSliceH = (curH * pageW) / canvas.width;
        if (!isFirstPdfPage) doc.addPage();
        isFirstPdfPage = false;
        doc.addImage(sliceImg, 'JPEG', 0, 0, pageW, renderedSliceH, undefined, 'FAST');
        offsetY += curH;
      }
    }
  }

  // Stamp exact Page X / Y footer on every generated page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Page ${p} / ${totalPages}`, pageW - 10, pageH - 5, { align: 'right' });
  }

  doc.save(fileName);
}
