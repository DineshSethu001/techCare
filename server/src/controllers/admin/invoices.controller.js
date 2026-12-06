import { STATUS_GROUPS } from '../../config/constants.js';
import { Invoice, nextSequence, ServiceRequest } from '../../models/index.js';
import { AppError } from '../../utils/AppError.js';
import { logActivity } from '../../utils/activity.js';
import { pageMeta } from '../../utils/pagination.js';
import { writeInvoicePdf } from '../../services/invoice/pdf.js';

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export async function list(req, res) {
  const { page, limit } = req.query;
  const [items, total] = await Promise.all([
    Invoice.find()
      .sort({ issuedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('request', 'requestId snapshot.name category serviceName')
      .lean(),
    Invoice.countDocuments(),
  ]);
  res.json({ items, ...pageMeta(total, { page, limit }) });
}

/** Completed requests that do not have an invoice yet (for the "new invoice" picker). */
export async function eligibleRequests(_req, res) {
  const invoiced = await Invoice.distinct('request');
  const items = await ServiceRequest.find({
    status: { $in: STATUS_GROUPS.completed },
    _id: { $nin: invoiced },
  })
    .sort({ completedAt: -1 })
    .limit(100)
    .select('requestId snapshot.name category serviceName charges completedAt')
    .lean();
  res.json({ items });
}

export async function create(req, res) {
  const { request: requestId, items, taxRate } = req.body;
  const request = await ServiceRequest.findById(requestId);
  if (!request) throw AppError.notFound('Request not found');
  if (!STATUS_GROUPS.completed.includes(request.status)) {
    throw AppError.conflict('Invoices can only be created for completed requests');
  }
  if (await Invoice.exists({ request: request._id })) {
    throw AppError.conflict('This request already has an invoice');
  }

  const lines = items.map((i) => ({ ...i, amount: round2(i.quantity * i.unitPrice) }));
  const subtotal = round2(lines.reduce((s, i) => s + i.amount, 0));
  const tax = round2((subtotal * taxRate) / 100);
  const year = new Date().getFullYear();
  const seq = await nextSequence(`invoice-${year}`);

  const invoice = new Invoice({
    invoiceNo: `INV-${year}-${String(seq).padStart(4, '0')}`,
    request: request._id,
    items: lines,
    subtotal,
    taxRate,
    tax,
    total: round2(subtotal + tax),
    createdBy: req.admin._id,
  });
  invoice.pdfUrl = `/api/admin/invoices/${invoice._id}/pdf`;
  await invoice.save();

  await logActivity(req, {
    action: 'invoice.create',
    entity: 'Invoice',
    entityId: invoice.invoiceNo,
    meta: { request: request.requestId, total: invoice.total },
  });
  res.status(201).json({ invoice });
}

export async function get(req, res) {
  const invoice = await Invoice.findById(req.params.id)
    .populate('request', 'requestId snapshot category serviceName')
    .lean();
  if (!invoice) throw AppError.notFound('Invoice not found');
  res.json({ invoice });
}

export async function pdf(req, res) {
  const invoice = await Invoice.findById(req.params.id).lean();
  if (!invoice) throw AppError.notFound('Invoice not found');
  const request = await ServiceRequest.findById(invoice.request).lean();
  if (!request) throw AppError.notFound('The request for this invoice no longer exists');

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${req.query.download ? 'attachment' : 'inline'}; filename="${invoice.invoiceNo}.pdf"`,
  );
  res.setHeader('Cache-Control', 'private, no-store');
  writeInvoicePdf(invoice, request, res);
}
