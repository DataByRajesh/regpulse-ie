import type { EvidenceHealthState, EvidenceRequestStatus } from "./format";

export const DUE_SOON_DAYS = 7;
export const evidenceTransitions: Record<EvidenceRequestStatus, EvidenceRequestStatus[]> = {
  DRAFT: ["REQUESTED", "CANCELLED"],
  REQUESTED: ["SUBMITTED", "CANCELLED"],
  SUBMITTED: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["APPROVED", "REJECTED"],
  APPROVED: ["EXPIRED"],
  REJECTED: ["SUBMITTED"],
  EXPIRED: [],
  CANCELLED: [],
};

export function canTransitionEvidence(from: string, to: string) {
  return (evidenceTransitions[from as EvidenceRequestStatus] ?? []).includes(to as EvidenceRequestStatus);
}

export function assertEvidenceTransition(from: string, to: string) {
  if (!canTransitionEvidence(from, to)) throw new Error(`Invalid evidence transition ${from} -> ${to}`);
}

export function isDueSoon(dueDate: Date, now: Date) {
  const ms = dueDate.getTime() - now.getTime();
  return ms >= 0 && ms <= DUE_SOON_DAYS * 24 * 60 * 60 * 1000;
}

export function isOverdue(dueDate: Date, now: Date, status: string) {
  return dueDate < now && !["APPROVED", "CANCELLED", "EXPIRED"].includes(status);
}

export function isExpired(validityEndDate: Date | null | undefined, now: Date, status: string) {
  return status === "APPROVED" && !!validityEndDate && validityEndDate < now;
}

export function nextSubmissionVersion(submissions: { submissionVersion: number }[]) {
  return submissions.length === 0 ? 1 : Math.max(...submissions.map((item) => item.submissionVersion)) + 1;
}

export function canStartEvidenceReview(status: string) {
  return status === "SUBMITTED";
}

export function canDecideEvidence(status: string, reviewerId: string, submittedById: string, decision: string, comment: string) {
  if (status !== "UNDER_REVIEW") return false;
  if (reviewerId === submittedById) return false;
  if (decision === "REJECT" && comment.trim().length === 0) return false;
  return decision === "APPROVE" || decision === "REJECT";
}

export function getEvidenceHealthState(input: { status?: string | null; dueDate?: Date | null; validityEndDate?: Date | null }, now: Date): EvidenceHealthState {
  if (!input.status) return "NOT_REQUESTED";
  if (isExpired(input.validityEndDate, now, input.status)) return "EXPIRED";
  if (input.status === "APPROVED") return "APPROVED";
  if (input.status === "UNDER_REVIEW" || input.status === "SUBMITTED") return "UNDER_REVIEW";
  if (input.status === "REJECTED") return "REJECTED";
  if (input.status === "REQUESTED" && input.dueDate && isOverdue(input.dueDate, now, input.status)) return "OVERDUE";
  if (input.status === "REQUESTED" && input.dueDate && isDueSoon(input.dueDate, now)) return "DUE_SOON";
  if (input.status === "REQUESTED") return "ON_TRACK";
  return "MISSING";
}
