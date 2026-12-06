import { STATUS_GROUPS, CANCELLED } from '../../config/constants.js';
import { ServiceRequest, Technician } from '../../models/index.js';
import { AppError } from '../../utils/AppError.js';
import { logActivity } from '../../utils/activity.js';

const OPEN = { $nin: [...STATUS_GROUPS.completed, CANCELLED] };

export async function list(_req, res) {
  const [items, load] = await Promise.all([
    Technician.find().sort({ isActive: -1, name: 1 }).lean(),
    ServiceRequest.aggregate([
      { $match: { technician: { $ne: null }, status: OPEN } },
      { $group: { _id: '$technician', open: { $sum: 1 } } },
    ]),
  ]);
  const openBy = Object.fromEntries(load.map((l) => [String(l._id), l.open]));
  res.json({ items: items.map((t) => ({ ...t, openJobs: openBy[String(t._id)] ?? 0 })) });
}

export async function create(req, res) {
  const tech = await Technician.create(req.body);
  await logActivity(req, {
    action: 'technician.create',
    entity: 'Technician',
    entityId: tech._id,
    meta: { name: tech.name },
  });
  res.status(201).json({ technician: tech });
}

export async function update(req, res) {
  const tech = await Technician.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!tech) throw AppError.notFound('Technician not found');
  await logActivity(req, {
    action: 'technician.update',
    entity: 'Technician',
    entityId: tech._id,
    meta: req.body,
  });
  res.json({ technician: tech });
}

export async function remove(req, res) {
  const open = await ServiceRequest.countDocuments({ technician: req.params.id, status: OPEN });
  if (open) {
    throw AppError.conflict(
      `This technician has ${open} open request(s). Reassign them or mark the technician inactive.`,
    );
  }
  const tech = await Technician.findByIdAndDelete(req.params.id);
  if (!tech) throw AppError.notFound('Technician not found');
  await logActivity(req, {
    action: 'technician.delete',
    entity: 'Technician',
    entityId: tech._id,
    meta: { name: tech.name },
  });
  res.status(204).end();
}
