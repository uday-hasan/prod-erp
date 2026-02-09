import AdminLayout from "@/components/shared/AdminLayout";
import { Toaster } from "@/components/ui/sonner";
import NextTopLoader from "nextjs-toploader";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <section>
      <NextTopLoader color="#DAA520" easing="ease" showSpinner={false} />
      <AdminLayout>{children}</AdminLayout>
      <Toaster />
    </section>
  );
}
