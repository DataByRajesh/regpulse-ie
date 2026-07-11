import { EmptyState, PageHeader } from "@/components/ui";

export default function PlaceholderPage() {
  return <><PageHeader eyebrow="Sprint 1 placeholder" title="Gap and remediation workspace" description="This route is intentionally present to frame later product modules without pretending the workflow is complete." /><EmptyState title="Read-only placeholder" body="Deferred workflow for gap triage, remediation ownership, target dates and closure evidence. Sprint 1 includes action-required statuses only." /></>;
}