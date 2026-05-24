import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-[100dvh] bg-[#F8F5F2] flex flex-col items-center justify-center p-8 text-center">
      <h1 className="text-6xl font-serif font-bold text-[#C1440E] mb-4">404</h1>
      <p className="text-stone-600 mb-8">Aradığınız sayfa bulunamadı.</p>
      <Link href="/" className="bg-zinc-900 text-white px-6 py-3 rounded-2xl font-semibold hover:bg-zinc-800 transition-colors">
        Ana Sayfaya Dön
      </Link>
    </div>
  );
}
