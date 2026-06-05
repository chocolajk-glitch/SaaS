import { WwwHeader } from "@/components/www/Header";
import { WwwFooter } from "@/components/www/Footer";

export default function WwwLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <WwwHeader />
      <main className="flex-1">{children}</main>
      <WwwFooter />
    </div>
  );
}
