import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Editor Undangan",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function EditorIndexPage() {
  await connection();
  redirect("/admin");
}
