import { EmptyState, PageHeader } from "@/components/ui";

export default function PlaceholderPage() {
  return <><PageHeader eyebrow="Sprint 1 placeholder" title="ICT incident workspace" description="This route is intentionally present to frame later product modules without pretending the workflow is complete." /><EmptyState title="Read-only placeholder" body="Deferred workflow for incident intake, classification, escalation and post-incident evidence. Sprint 1 includes obligation and control references." /></>;
}