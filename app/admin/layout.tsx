import { Suspense, type ReactNode } from "react";
import AdminRouteProgress from "./_components/AdminRouteProgress";

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <AdminRouteProgress />
      </Suspense>
      {children}
    </>
  );
}
