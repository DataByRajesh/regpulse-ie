import { EmptyState, PageHeader } from "@/components/ui";

export default function PlaceholderPage() {
  return <><PageHeader eyebrow="Sprint 1 placeholder" title="Evidence workspace" description="This route is intentionally present to frame later product modules without pretending the workflow is complete." /><EmptyState title="Read-only placeholder" body="Deferred workflow for evidence upload, review, retention and approval. Sprint 1 shows evidence requirements from control detail pages." /></>;
}