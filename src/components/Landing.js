"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Icon from "@/components/Icon";
import { dictionary } from "@/content/dictionary";
import { site } from "@/config/site";
import {
  AppBanner,
  Button,
  Contact,
  Container,
  Doctors,
  Faq,
  Features,
  Footer,
  Hero,
  HowToBook,
  Services,
  Stats,
} from "@/components/Sections";

function Header({ t, onToggleLang }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = ["services", "how", "features", "doctors", "faq", "contact"];

  return (
    <header
      className={`sticky top-0 z-50 transition-all ${
        scrolled || open ? "bg-white/90 shadow-sm backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <Container className="flex h-18 items-center justify-between gap-4 py-3">
        <a href="#" className="flex items-center gap-3">
          <Image src="/logo.png" alt={t.brand} width={48} height={48} className="rounded-full" priority />
          <span className="hidden whitespace-nowrap text-lg font-extrabold text-secondary sm:block lg:hidden xl:block">{t.brand}</span>
        </a>

        <nav className="hidden items-center gap-6 lg:flex">
          {links.map((k) => (
            <a key={k} href={`#${k}`} className="whitespace-nowrap text-sm font-semibold text-muted-foreground hover:text-primary">
              {t.nav[k]}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold text-secondary hover:bg-muted"
          >
            <Icon name="globe" className="size-4" />
            {t.switchLang}
          </button>
          <Button href={site.bookingUrl} className="hidden whitespace-nowrap !px-5 !py-2.5 !text-sm sm:inline-flex">
            {t.cta.book}
          </Button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full text-secondary hover:bg-muted lg:hidden"
            aria-label="Menu"
            aria-expanded={open}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </Container>

      {open && (
        <nav className="border-t bg-white lg:hidden">
          <Container className="flex flex-col py-3">
            {links.map((k) => (
              <a
                key={k}
                href={`#${k}`}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 font-semibold text-secondary hover:bg-muted"
              >
                {t.nav[k]}
              </a>
            ))}
            <Button href={site.bookingUrl} className="mt-2">
              {t.cta.book}
            </Button>
          </Container>
        </nav>
      )}
    </header>
  );
}

export default function Landing() {
  const [lang, setLang] = useState("ar");
  const t = dictionary[lang];

  // العربية افتراضية؛ عند التبديل نحدّث اتجاه الصفحة
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = t.dir;
    document.title = lang === "ar" ? "مجمع الرحمة الطبي | احجز موعدك في دقيقة" : "Alrahma Medical Complex | Book in a minute";
  }, [lang, t.dir]);

  return (
    <>
      <Header t={t} onToggleLang={() => setLang((l) => (l === "ar" ? "en" : "ar"))} />
      <main>
        <Hero t={t} />
        <Stats t={t} />
        <Services t={t} />
        <HowToBook t={t} />
        <Features t={t} />
        <Doctors t={t} lang={lang} />
        <Faq t={t} />
        <AppBanner t={t} />
        <Contact t={t} lang={lang} />
      </main>
      <Footer t={t} />
    </>
  );
}
