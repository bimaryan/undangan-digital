import { redirect } from "next/navigation";
import { connection } from "next/server";

export const instant = false;

export default async function EditorSlugIndexPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  redirect(`/admin/editor/${encodeURIComponent(slug)}/identitas`);
}
