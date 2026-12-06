import { CANCELLED, REQUEST_STEPS, STATUS_GROUPS } from '../config/constants.js';

/** Index (0-7) of the furthest timeline step reached, ignoring Cancelled. */
export function currentStepIndex(request) {
  if (request.status !== CANCELLED) return REQUEST_STEPS.indexOf(request.status);
  const last = [...request.statusHistory].reverse().find((h) => h.status !== CANCELLED);
  return last ? REQUEST_STEPS.indexOf(last.status) : 0;
}

export const isCompleted = (status) => STATUS_GROUPS.completed.includes(status);

/**
 * Whitelisted, customer-safe projection of a request.
 * Never includes internal remarks, staff identities, other customers' data,
 * internal status notes, image storage ids or technician phone numbers.
 */
export function toPublicView(request, { hasReview = false } = {}) {
  const idx = currentStepIndex(request);
  const lastAt = (status) =>
    [...request.statusHistory].reverse().find((h) => h.status === status)?.at ?? null;

  return {
    requestId: request.requestId,
    title: request.serviceName || request.category,
    category: request.category,
    serviceName: request.serviceName ?? null,
    device: [request.deviceType, request.brandModel].filter(Boolean).join(' · ') || null,
    status: request.status,
    cancelled: request.status === CANCELLED,
    cancelledAt: request.status === CANCELLED ? lastAt(CANCELLED) : null,
    stepIndex: idx,
    totalSteps: REQUEST_STEPS.length,
    timeline: REQUEST_STEPS.map((status, i) => ({
      status,
      done: i <= idx,
      current: i === idx && request.status !== CANCELLED,
      at: i <= idx ? lastAt(status) : null,
    })),
    updates: request.publicUpdates
      .map((u) => ({ text: u.text, at: u.at }))
      .sort((a, b) => new Date(b.at) - new Date(a.at)),
    technician: request.technician?.name ? { name: request.technician.name } : null,
    quote: request.charges?.quoted ?? null,
    finalCharge: isCompleted(request.status) ? (request.charges?.final ?? null) : null,
    expectedDate: request.expectedDate ?? null,
    preferredDate: request.preferredDate ?? null,
    locationType: request.location?.type ?? null,
    warranty:
      request.warranty?.months > 0
        ? { months: request.warranty.months, expiresAt: request.warranty.expiresAt }
        : null,
    createdAt: request.createdAt,
    completedAt: request.completedAt ?? null,
    canReview: isCompleted(request.status) && !hasReview,
    reviewed: hasReview,
  };
}
