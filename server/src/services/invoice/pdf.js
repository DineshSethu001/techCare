import PDFDocument from 'pdfkit';
import { business } from '../../config/business.js';

const NAVY = '#081329';
const BLUE = '#1F66F0';
const MUTED = '#4C5872';
const LINE = '#E3E8F2';

const money = (n) =>
  `${business.currency} ${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const date = (d) =>
  new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

/** Stream an invoice PDF (built-in Helvetica, A4) into `out`. */
export function writeInvoicePdf(invoice, request, out) {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 50,
    info: { Title: `Invoice ${invoice.invoiceNo}` },
  });
  doc.pipe(out);
  const W = doc.page.width - 100;

  // Header band
  doc.rect(0, 0, doc.page.width, 110).fill(NAVY);
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(24).text(business.name, 50, 38);
  doc.font('Helvetica').fontSize(10).fillColor('#B9C7E2').text(business.tagline, 50, 68);
  doc
    .font('Helvetica-Bold')
    .fontSize(18)
    .fillColor('#FFFFFF')
    .text('INVOICE', 50, 40, { width: W, align: 'right' });
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#B9C7E2')
    .text(invoice.invoiceNo, 50, 66, { width: W, align: 'right' });

  // From / To
  let y = 140;
  doc
    .fillColor(MUTED)
    .fontSize(9)
    .font('Helvetica-Bold')
    .text('FROM', 50, y)
    .text('BILL TO', 320, y);
  doc.font('Helvetica').fontSize(10).fillColor(NAVY);
  doc.text(
    [
      business.name,
      business.address,
      business.phone,
      business.email,
      `Tax ID: ${business.taxId}`,
    ].join('\n'),
    50,
    y + 14,
    { width: 240 },
  );
  doc.text(
    [
      request.snapshot.name,
      request.snapshot.mobile,
      request.snapshot.email,
      request.location?.address,
    ]
      .filter(Boolean)
      .join('\n'),
    320,
    y + 14,
    { width: 225 },
  );

  y = 245;
  doc.fontSize(9).fillColor(MUTED);
  doc.text(`Issued: ${date(invoice.issuedAt)}`, 50, y);
  doc.text(`Request: ${request.requestId}`, 200, y);
  doc.text(`Service: ${request.serviceName || request.category}`, 350, y, { width: 195 });

  // Items table
  y = 280;
  const cols = { desc: 50, qty: 330, price: 390, amount: 470 };
  doc.rect(50, y, W, 24).fill('#F3F6FB');
  doc.fillColor(MUTED).font('Helvetica-Bold').fontSize(9);
  doc.text('DESCRIPTION', cols.desc + 8, y + 8);
  doc.text('QTY', cols.qty, y + 8, { width: 40, align: 'right' });
  doc.text('UNIT PRICE', cols.price, y + 8, { width: 70, align: 'right' });
  doc.text('AMOUNT', cols.amount, y + 8, { width: 67, align: 'right' });
  y += 32;

  doc.font('Helvetica').fontSize(10).fillColor(NAVY);
  for (const item of invoice.items) {
    const h = Math.max(18, doc.heightOfString(item.description, { width: 260 }) + 6);
    if (y + h > doc.page.height - 160) {
      doc.addPage();
      y = 50;
    }
    doc.text(item.description, cols.desc + 8, y, { width: 260 });
    doc.text(String(item.quantity), cols.qty, y, { width: 40, align: 'right' });
    doc.text(money(item.unitPrice), cols.price, y, { width: 70, align: 'right' });
    doc.text(money(item.amount), cols.amount, y, { width: 67, align: 'right' });
    y += h;
    doc
      .moveTo(50, y)
      .lineTo(50 + W, y)
      .strokeColor(LINE)
      .lineWidth(1)
      .stroke();
    y += 8;
  }

  // Totals
  y += 6;
  const row = (label, value, bold = false) => {
    doc
      .font(bold ? 'Helvetica-Bold' : 'Helvetica')
      .fontSize(bold ? 12 : 10)
      .fillColor(bold ? NAVY : MUTED);
    doc.text(label, 330, y, { width: 130, align: 'right' });
    doc.fillColor(NAVY).text(value, cols.amount - 10, y, { width: 77, align: 'right' });
    y += bold ? 22 : 18;
  };
  row('Subtotal', money(invoice.subtotal));
  row(`Tax (${invoice.taxRate}%)`, money(invoice.tax));
  doc
    .moveTo(330, y)
    .lineTo(50 + W, y)
    .strokeColor(BLUE)
    .lineWidth(1.5)
    .stroke();
  y += 8;
  row('Total', money(invoice.total), true);

  if (request.warranty?.months > 0) {
    y += 16;
    doc
      .font('Helvetica')
      .fontSize(9)
      .fillColor(MUTED)
      .text(
        `Warranty: ${request.warranty.months} month(s), valid until ${date(request.warranty.expiresAt)}.`,
        50,
        y,
        { width: W },
      );
  }

  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor(MUTED)
    .text(`Thank you for choosing ${business.name}.`, 50, doc.page.height - 70, {
      width: W,
      align: 'center',
    });

  doc.end();
}
