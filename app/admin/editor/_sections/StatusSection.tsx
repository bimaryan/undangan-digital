"use client";

import { SectionKelolaStatus } from "../../_components/SectionKelolaStatus";
import { useEditor } from "../_components/EditorProvider";

export default function StatusSection() {
  const {
    editing,
    currentSummary,
    archiving,
    deleting,
    statusNotice,
    toggleArchive,
    deleteInvitation,
  } = useEditor();

  if (!editing) return null;

  return (
    <SectionKelolaStatus
      editing={editing}
      summary={currentSummary}
      archiving={archiving}
      deleting={deleting}
      statusNotice={statusNotice}
      onToggleArchive={toggleArchive}
      onDeletePermanent={deleteInvitation}
    />
  );
}
