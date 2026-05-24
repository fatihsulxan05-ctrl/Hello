import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";

const API_BASE = "/api";

type Lang = "tr" | "en" | "or" | "am";

interface LangMap { tr: string; en: string; or: string; am: string; }

interface MenuItem {
  id: string;
  name: LangMap;
  description: LangMap;
  price: number;
  category: string;
  image: string;
}

interface Category {
  id: string;
  name: LangMap;
  order: number;
}

function QrGate({ tableId }: { tableId: string }) {
  return (
    <div className="min-h-[100dvh] bg-[#F8F5F2] flex flex-col items-center justify-center p-8 text-center">
      <img src="/logo.png" alt="Sofra" className="h-20 mx-auto drop-shadow-md mb-6" />
      <h2 className="text-2xl font-serif font-bold text-[#C1440E] mb-3">Masa {tableId}</h2>
      <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center shadow-md mb-6 mx-auto border border-stone-200">
        <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10 text-stone-400" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75V16.5zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" />
        </svg>
      </div>
      <p className="text-stone-700 font-semibold text-lg mb-2">QR Kod ile Giriş Yapın</p>
      <p className="text-stone-400 text-sm max-w-xs">Menüye erişmek için lütfen masanızdaki QR kodu telefon kameranızla okutunuz.</p>
    </div>
  );
}

export default function MenuPage() {
  const params = useParams();
  const tableId = params.tableId || "1";

  const hasQrParam = new URLSearchParams(window.location.search).get("qr") === "true";
  if (hasQrParam) {
    try { sessionStorage.setItem("qr_" + tableId, "true"); } catch {}
  }
  const hasSession = (() => { try { return sessionStorage.getItem("qr_" + tableId) === "true"; } catch { return false; } })();
  if (!hasQrParam && !hasSession) {
    return <QrGate tableId={tableId} />;
  }

  const [lang, setLang] = useState<Lang>("tr");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [restaurantLogo] = useState<string | null>(() => { try { return localStorage.getItem("restaurant_logo"); } catch { return null; } });
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [waiterCalled, setWaiterCalled] = useState(false);

  const { data: menuData = [] } = useQuery({
    queryKey: ["menu"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/menu`);
      if (!res.ok) return [];
      return res.json() as Promise<MenuItem[]>;
    }
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/categories`);
      if (!res.ok) return [];
      return res.json() as Promise<Category[]>;
    }
  });

  const callWaiter = useMutation({
    mutationFn: async () => {
      await fetch(`${API_BASE}/waiter-call`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableId })
      });
    },
    onSuccess: () => {
      setWaiterCalled(true);
      setTimeout(() => setWaiterCalled(false), 4000);
    }
  });

  const allCategory: Category = {
    id: "all",
    name: { tr: "Tümü", en: "All", or: "Hundumaa", am: "ሁሉም" },
    order: 0
  };

  const allTabs = [allCategory, ...categories];

  const filteredItems = activeCategory === "all"
    ? menuData
    : menuData.filter(item => item.category === activeCategory);

  const getLocalized = (map: LangMap | undefined, l: Lang) => {
    if (!map) return "";
    return map[l] || map.tr || "";
  };

  return (
    <div className="min-h-[100dvh] bg-background max-w-[430px] mx-auto w-full flex flex-col relative shadow-2xl shadow-foreground/5 md:my-4 md:rounded-[2rem] overflow-hidden border border-border/50">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-border/40 backdrop-blur-xl bg-background/95">
        {/* Logo Banner */}
        <div className="relative w-full flex flex-col items-center justify-center py-8 px-6 overflow-hidden" style={{minHeight: "160px"}}>
          <div className="absolute inset-0 bg-cover bg-center" style={{backgroundImage: "url('/images/banner-bg.png')"}} />
          <div className="absolute inset-0 bg-[#1a0a00]/75" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C1440E]/60 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C1440E]/60 to-transparent" />

          <p className="relative text-[#C1440E]/80 text-[10px] tracking-[0.35em] font-bold mb-1">مطعم</p>

          {restaurantLogo && (
            <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-[#C1440E]/40 shadow-lg mb-2 bg-white/5">
              <img src={restaurantLogo} alt="Restoran Logosu" className="w-full h-full object-contain p-1" />
            </div>
          )}

          <h1 className="relative font-serif text-3xl font-bold text-white tracking-[0.15em] uppercase drop-shadow-lg">AL-RISALA</h1>
          <p className="relative text-[#C1440E] text-sm font-bold tracking-[0.3em] mt-1">الرسالة</p>
        </div>

        {/* Language button — fixed so it's never clipped by overflow-hidden parents */}
        <div className="fixed top-4 right-4 z-50">
          <button
            onClick={() => setLangMenuOpen(o => !o)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-xs font-bold uppercase text-white transition-colors backdrop-blur-sm"
          >
            <span>{lang === "tr" ? "🇹🇷" : lang === "en" ? "🇬🇧" : "🇪🇹"}</span>
            <span>{lang.toUpperCase()}</span>
            <span className="text-white/60 text-[10px]">▾</span>
          </button>
          {langMenuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setLangMenuOpen(false)} />
              <div className="fixed top-14 right-4 z-50 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden w-48 py-1">
                {([
                  { code: "tr", flag: "🇹🇷", label: "Türkçe" },
                  { code: "en", flag: "🇬🇧", label: "English" },
                  { code: "or", flag: "🇪🇹", label: "Afaan Oromoo" },
                  { code: "am", flag: "🇪🇹", label: "አማርኛ" },
                ] as { code: Lang; flag: string; label: string }[]).map(({ code, flag, label }) => (
                  <button
                    key={code}
                    onClick={() => { setLang(code); setLangMenuOpen(false); }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors",
                      lang === code
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    <span className="text-base">{flag}</span>
                    <span className="flex-1 text-left">{label}</span>
                    {lang === code && <span className="text-primary text-xs font-bold">✓</span>}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto py-3 px-6 no-scrollbar snap-x bg-background">
          {allTabs.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={cn(
                  "snap-start px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 flex-shrink-0",
                  isActive
                    ? "bg-primary text-white shadow-md shadow-primary/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}
              >
                {getLocalized(category.name, lang)}
              </button>
            );
          })}
        </div>
      </header>

      {/* Menu Grid */}
      <main className="flex-1 px-4 py-6 overflow-y-auto pb-28 bg-[#F8F5F2]">
        <div key={activeCategory} className="grid grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col bg-card rounded-[1.25rem] overflow-hidden shadow-sm border border-border/40 hover:shadow-md transition-shadow"
            >
              <div className="relative aspect-square overflow-hidden bg-muted">
                <img
                  src={item.image}
                  alt={getLocalized(item.name, lang)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  loading="lazy"
                />
              </div>

              <div className="p-3 flex flex-col flex-1">
                <h3 className="font-serif font-bold text-foreground leading-tight text-sm mb-1">
                  {getLocalized(item.name, lang)}
                </h3>
                <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2 flex-1 mb-2">
                  {getLocalized(item.description, lang)}
                </p>
                <span className="font-semibold text-primary mt-auto">{item.price} Br</span>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Sticky Bottom Bar — waiter call with animation */}
      <div className="absolute bottom-0 inset-x-0 p-6 pb-8 bg-gradient-to-t from-background via-background/95 to-transparent pointer-events-none">
        <AnimatePresence mode="wait">
          {waiterCalled ? (
            <motion.div
              key="success"
              initial={{ scale: 0.85, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 10 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="pointer-events-auto w-full flex items-center justify-center gap-3 bg-green-500 text-white py-4 rounded-2xl font-bold shadow-lg shadow-green-500/30"
            >
              <motion.div
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 20, delay: 0.05 }}
              >
                <CheckCircle className="w-5 h-5" />
              </motion.div>
              <span className="text-sm tracking-wide uppercase">
                {lang === "tr" ? "Garson Yolda!" : lang === "en" ? "Waiter is Coming!" : lang === "or" ? "Garsoniin Dhufa!" : "ዌይተሩ እየመጣ ነው!"}
              </span>

              {/* countdown bar */}
              <motion.div
                className="absolute bottom-0 left-0 h-1 bg-white/40 rounded-b-2xl"
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: 4, ease: "linear" }}
              />
            </motion.div>
          ) : (
            <motion.button
              key="idle"
              initial={{ scale: 0.85, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0, y: 10 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              onClick={() => callWaiter.mutate()}
              disabled={callWaiter.isPending}
              className="pointer-events-auto relative w-full flex items-center justify-center gap-3 bg-secondary text-foreground py-4 rounded-2xl font-bold shadow-lg border border-border/50 active:scale-95 transition-transform disabled:opacity-60"
            >
              <motion.div
                animate={callWaiter.isPending ? { rotate: [0, -15, 15, -15, 15, 0] } : {}}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 0.8 }}
              >
                <Bell className="w-5 h-5" />
              </motion.div>
              <span className="text-sm tracking-wide uppercase">
                {callWaiter.isPending
                  ? (lang === "tr" ? "Çağırılıyor..." : lang === "en" ? "Calling..." : lang === "or" ? "Waamamaa..." : "እየጠሩ ነው...")
                  : (lang === "tr" ? "Garson Çağır" : lang === "en" ? "Call Waiter" : lang === "or" ? "Garsonii Waami" : "ዌይተር ጥራ")}
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
