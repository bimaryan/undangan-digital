"use client";

import { SectionIdentitas } from "../../_components/SectionIdentitas";
import { useEditor } from "../_components/EditorProvider";

export default function IdentitasSection() {
  const {
    editing,
    slugUnlocked,
    setSlugUnlocked,
    copiedHostLink,
    tokenUnsaved,
    hostAccessPath,
    updateEditing,
    generateToken,
    copyHostLink,
  } = useEditor();

  if (!editing) return null;

  return (
    <SectionIdentitas
      editing={editing}
      slugUnlocked={slugUnlocked}
      copiedHostLink={copiedHostLink}
      tokenUnsaved={tokenUnsaved}
      hostAccessPath={hostAccessPath}
      onUpdate={updateEditing}
      onToggleSlugLock={() => setSlugUnlocked(!slugUnlocked)}
      onGenerateToken={generateToken}
      onCopyHostLink={copyHostLink}
    />
  );
}
