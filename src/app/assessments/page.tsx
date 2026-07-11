import { EmptyState, PageHeader } from "@/components/ui";

export default function PlaceholderPage() {
  return <><PageHeader eyebrow="Sprint 1 placeholder" title="Assessment workspace" description="This route is intentionally present to frame later product modules without pretending the workflow is complete." /><EmptyState title="Read-only placeholder" body="Deferred workflow for control assessment planning, review execution and outcome approval. Sprint 1 seed data powers dashboard and control details." /></>;
}