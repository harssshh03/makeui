import { Container, Frame } from "@/components/site/frame";
import { DocsSidebar } from "@/components/docs/docs-sidebar";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/site-chrome";

export default function ComponentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <Frame>
      <SiteHeader />
      <Container className="flex flex-1 gap-10">
        <DocsSidebar />
        <div className="min-w-0 flex-1 pt-10 pb-24">{children}</div>
      </Container>
      <SiteFooter />
    </Frame>
  );
}
