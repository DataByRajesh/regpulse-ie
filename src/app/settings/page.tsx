import { EmptyState, PageHeader } from "@/components/ui";

export default function PlaceholderPage() {
  return <><PageHeader eyebrow="Sprint 1 placeholder" title="Settings workspace" description="This route is intentionally present to frame later product modules without pretending the workflow is complete." /><EmptyState title="Read-only placeholder" body="Deferred workflow for user preferences, taxonomy management and workspace configuration. Authentication is not included in Sprint 1." /></>;
}