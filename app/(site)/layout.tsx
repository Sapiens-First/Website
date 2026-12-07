import { SiteHeader } from "@/components/shared/site-header";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteBackdrop } from "@/components/shared/site-backdrop";

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteBackdrop />
      <SiteHeader />
      <div
        id="main"
        tabIndex={-1}
        className="flex min-w-0 flex-1 flex-col focus:outline-none"
      >
        {children}
      </div>
      <SiteFooter />
    </>
  );
}
