import Header from "@/components/sections/Header";
import Footer from "@/components/sections/Footer";

export default function RallyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-svh bg-ink pb-16 pt-24 text-on-ink">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">{children}</div>
      </main>
      <Footer />
    </>
  );
}
