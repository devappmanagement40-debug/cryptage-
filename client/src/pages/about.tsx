import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col text-[#26352d]" style={{ background: "#f8f9fa", color: "#26352d" }}>
      <header className="ielp-about-header flex items-center border-b border-[#dbe8df] bg-[#087a38] px-4 py-3 text-white">
        <Link href="/account">
          <button className="p-1" data-testid="button-back">
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
        </Link>
        <h1 className="flex-1 pr-6 text-center text-lg font-semibold text-white">À propos</h1>
      </header>

      <div className="flex flex-1 items-center justify-center p-6 pb-20">
        <p className="max-w-sm rounded-2xl border border-[#dbe8df] bg-white p-6 text-center leading-relaxed text-[#3f4d45] shadow-sm">
          Aucune information de présentation n’est disponible pour le moment.
        </p>
      </div>
    </div>
  );
}
