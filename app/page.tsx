import { redirect } from "next/navigation";

export default function Home() {
  const slug = process.env.NEXT_PUBLIC_FIXED_SLUG;
  redirect(`/u/${slug}`);
}
