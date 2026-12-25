import { Footer, Header } from '@/components/shell';
import { getShop } from '@/lib/server';

export default async function SiteLayout({ children }: LayoutProps<'/'>) {
  const { notice } = await getShop();
  return (
    <>
      <Header notice={notice} />
      <main className="flex flex-1 flex-col overflow-x-clip">{children}</main>
      <Footer />
    </>
  );
}
