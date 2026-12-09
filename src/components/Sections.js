import Image from "next/image";
import Icon from "@/components/Icon";
import { site, doctors } from "@/config/site";

/* ---------- عناصر مشتركة ---------- */

export function Container({ className = "", children }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

function SectionHeading({ eyebrow, title, text, center = true }) {
  return (
    <div className={`mb-12 max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <p className="mb-3 inline-block rounded-full bg-primary-soft px-4 py-1 text-sm font-bold text-primary">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-extrabold leading-tight text-secondary sm:text-4xl">{title}</h2>
      {text && <p className="mt-4 text-lg leading-8 text-muted-foreground">{text}</p>}
    </div>
  );
}

export function Button({ href, variant = "primary", className = "", children, ...rest }) {
  const styles = {
    primary: "bg-primary text-white shadow-lg shadow-primary/25 hover:bg-secondary",
    outline: "border-2 border-primary/20 bg-white text-primary hover:border-primary",
    light: "bg-white text-secondary hover:bg-primary-soft",
    ghost: "text-white ring-1 ring-white/40 hover:bg-white/10",
  };
  return (
    <a
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-base font-bold transition-colors ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </a>
  );
}

/* ---------- 1. Hero ---------- */

export function Hero({ t }) {
  const c = t.hero.card;
  return (
    <section className="relative overflow-hidden pb-20 pt-10 sm:pt-16">
      {/* زخرفة الخلفية */}
      <div className="pointer-events-none absolute -top-40 end-[-10rem] size-[34rem] rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 start-[-8rem] size-80 rounded-full bg-highlight/10 blur-3xl" />

      <Container className="relative grid items-center gap-14 lg:grid-cols-2">
        <div>
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border bg-white px-4 py-1.5 text-sm font-semibold text-muted-foreground">
            <Icon name="pin" className="size-4 text-highlight" />
            {t.hero.badge}
          </p>
          <h1 className="text-4xl font-black leading-[1.3] text-secondary sm:text-5xl lg:text-[3.4rem]">
            {t.brand}
            <span className="mt-2 block text-primary">{t.hero.title1}</span>
            <span className="block">{t.hero.title2}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">{t.hero.text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={site.bookingUrl}>
              <Icon name="calendar" className="size-5" />
              {t.cta.book}
            </Button>
            <Button href="#app" variant="outline">
              <Icon name="phone" className="size-5" />
              {t.cta.app}
            </Button>
          </div>
        </div>

        {/* موكب الموبايل */}
        <div className="relative mx-auto w-full max-w-sm">
          <div className="rounded-[2.75rem] border-[10px] border-secondary bg-background p-5 shadow-2xl shadow-secondary/30">
            <div className="mx-auto mb-5 h-1.5 w-20 rounded-full bg-border" />
            <div className="mb-5 flex items-center gap-3">
              <Image src="/logo.png" alt="" width={44} height={44} className="rounded-full" />
              <div>
                <p className="text-xs text-muted-foreground">{t.brand}</p>
                <p className="font-bold text-secondary">{c.title}</p>
              </div>
            </div>

            <div className="rounded-3xl bg-primary p-5 text-white">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-white/15">
                  <Icon name="user" />
                </span>
                <div>
                  <p className="font-bold">{c.doctor}</p>
                  <p className="text-sm text-white/75">{c.specialty}</p>
                </div>
              </div>
              <div className="mt-5 flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3 text-sm">
                <Icon name="clock" className="size-5" />
                {c.when}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-success-soft px-4 py-3 text-sm font-semibold text-success">
              <Icon name="check" className="size-5" strokeWidth={2.4} />
              {c.paid}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {["family", "file", "pill"].map((n) => (
                <div key={n} className="grid h-16 place-items-center rounded-2xl bg-white text-primary shadow-sm">
                  <Icon name={n} />
                </div>
              ))}
            </div>
          </div>

          {/* إشعار عائم */}
          <div className="absolute -bottom-6 start-[-1rem] flex items-center gap-3 rounded-2xl bg-white p-3 pe-5 shadow-xl sm:start-[-3rem]">
            <span className="grid size-10 place-items-center rounded-xl bg-highlight-soft text-highlight">
              <Icon name="bell" className="size-5" />
            </span>
            <p className="text-sm font-bold text-secondary">{c.notify}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------- 2. أرقام سريعة ---------- */

export function Stats({ t }) {
  return (
    <Container>
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-card)] bg-border shadow-sm lg:grid-cols-4">
        {t.stats.map((s) => (
          <div key={s.label} className="bg-white px-6 py-8 text-center">
            <p className="text-4xl font-black text-primary">{s.value}</p>
            <p className="mt-1 text-sm font-semibold text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </Container>
  );
}

/* ---------- 3. خدماتنا ---------- */

export function Services({ t }) {
  return (
    <section id="services" className="py-24">
      <Container>
        <SectionHeading eyebrow={t.services.eyebrow} title={t.services.title} />
        <div className="grid gap-6 md:grid-cols-3">
          {t.services.items.map((s, i) => (
            <article
              key={s.title}
              className="group rounded-[var(--radius-card)] border bg-white p-8 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10"
            >
              <span
                className={`mb-6 grid size-14 place-items-center rounded-2xl ${
                  i === 1 ? "bg-highlight-soft text-highlight" : "bg-primary-soft text-primary"
                }`}
              >
                <Icon name={s.icon} className="size-7" />
              </span>
              <h3 className="text-xl font-bold text-secondary">{s.title}</h3>
              <p className="mt-3 leading-7 text-muted-foreground">{s.text}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------- 4. كيف تحجز ---------- */

export function HowToBook({ t }) {
  return (
    <section id="how" className="bg-secondary py-24 text-white">
      <Container>
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 inline-block rounded-full bg-white/10 px-4 py-1 text-sm font-bold">{t.how.eyebrow}</p>
          <h2 className="text-3xl font-extrabold sm:text-4xl">{t.how.title}</h2>
        </div>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.how.steps.map((s, i) => (
            <li key={s.title} className="relative rounded-[var(--radius-card)] bg-white/5 p-7 ring-1 ring-white/10">
              <span className="mb-5 grid size-12 place-items-center rounded-full bg-primary text-xl font-black">
                {i + 1}
              </span>
              <h3 className="text-lg font-bold">{s.title}</h3>
              <p className="mt-2 leading-7 text-white/70">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 text-center">
          <Button href={site.bookingUrl} variant="light">
            <Icon name="calendar" className="size-5" />
            {t.cta.book}
          </Button>
        </div>
      </Container>
    </section>
  );
}

/* ---------- 5. مميزات التطبيق ---------- */

export function Features({ t }) {
  return (
    <section id="features" className="py-24">
      <Container>
        <SectionHeading eyebrow={t.features.eyebrow} title={t.features.title} text={t.features.text} />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.features.items.map((f) => (
            <div key={f.title} className="flex gap-4 rounded-[var(--radius-card)] bg-white p-6 shadow-sm ring-1 ring-border">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
                <Icon name={f.icon} />
              </span>
              <div>
                <h3 className="font-bold text-secondary">{f.title}</h3>
                <p className="mt-1 leading-7 text-muted-foreground">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------- 6. أطباؤنا ---------- */

export function Doctors({ t, lang }) {
  return (
    <section id="doctors" className="bg-muted py-24">
      <Container>
        <SectionHeading eyebrow={t.doctors.eyebrow} title={t.doctors.title} />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.map((d, i) => (
            <article key={i} className="overflow-hidden rounded-[var(--radius-card)] bg-white shadow-sm">
              <div className="relative grid aspect-[4/3] place-items-center bg-gradient-to-br from-primary-soft to-accent">
                {d.photo ? (
                  <Image src={d.photo} alt={d.name[lang]} fill className="object-cover" sizes="(min-width:1024px) 25vw, 50vw" />
                ) : (
                  <Icon name="user" className="size-20 text-primary/40" strokeWidth={1.2} />
                )}
              </div>
              <div className="p-5">
                <h3 className="font-bold text-secondary">{d.name[lang]}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{d.specialty[lang]}</p>
                <a href={site.bookingUrl} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary hover:text-secondary">
                  {t.doctors.book}
                  <Icon name="chevron" className="size-4 -rotate-90 rtl:rotate-90" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------- 7. الأسئلة الشائعة ---------- */

export function Faq({ t }) {
  return (
    <section id="faq" className="py-24">
      <Container className="max-w-3xl">
        <SectionHeading eyebrow={t.faq.eyebrow} title={t.faq.title} />
        <div className="space-y-3">
          {t.faq.items.map((f, i) => (
            <details key={f.q} className="group rounded-2xl border bg-white px-6 open:shadow-md" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-bold text-secondary">
                {f.q}
                <Icon name="chevron" className="faq-chevron size-5 shrink-0 text-primary transition-transform" />
              </summary>
              <p className="pb-5 leading-8 text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

/* ---------- بانر التطبيق ---------- */

function StoreButton({ href, sub, label, apple }) {
  return (
    <a href={href} className="flex items-center gap-3 rounded-2xl bg-secondary px-5 py-3 text-white transition hover:bg-black">
      <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden="true">
        {apple ? (
          <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1M13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5" />
        ) : (
          <path d="M3.6 1.8c-.3.3-.4.7-.4 1.2v18c0 .5.1.9.4 1.2l10-10.2zM17 8.6 5 1.6c-.4-.2-.8-.3-1.1-.2l10.1 10.2zm3.8 2.2-2.8-1.6-3.2 3.2 3.2 3.2 2.8-1.6c.9-.5.9-2.7 0-3.2M3.9 22.6c.3.1.7 0 1.1-.2l12-7-3-3z" />
        )}
      </svg>
      <span className="text-start leading-tight">
        <span className="block text-[11px] text-white/70">{sub}</span>
        <span className="block font-bold" dir="ltr">{label}</span>
      </span>
    </a>
  );
}

export function AppBanner({ t }) {
  const a = t.appBanner;
  return (
    <section id="app" className="pb-24">
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-8 py-14 text-white sm:px-14">
          <div className="pointer-events-none absolute -end-20 -top-20 size-72 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-24 end-40 size-56 rounded-full bg-highlight/30 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-3xl font-extrabold">{a.title}</h2>
              <p className="mt-3 text-lg text-white/80">{a.text}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <StoreButton href={site.appStoreUrl} sub={a.iosSub} label={a.ios} apple />
              <StoreButton href={site.playStoreUrl} sub={a.androidSub} label={a.android} />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------- 8. تواصل ---------- */

export function Contact({ t, lang }) {
  const c = t.contact;
  const rows = [
    { icon: "call", label: c.phone, value: site.phone, href: `tel:${site.phone}`, ltr: true },
    { icon: "pin", label: c.address, value: site.address[lang] },
    { icon: "clock", label: c.hours, value: c.hoursValue },
  ];
  return (
    <section id="contact" className="bg-muted py-24">
      <Container>
        <SectionHeading eyebrow={c.eyebrow} title={c.title} />
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            {rows.map((r) => (
              <div key={r.label} className="flex items-center gap-4 rounded-[var(--radius-card)] bg-white p-6 shadow-sm">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
                  <Icon name={r.icon} />
                </span>
                <div>
                  <p className="text-sm text-muted-foreground">{r.label}</p>
                  {r.href ? (
                    <a href={r.href} dir={r.ltr ? "ltr" : undefined} className="text-lg font-bold text-secondary hover:text-primary">
                      {r.value}
                    </a>
                  ) : (
                    <p className="text-lg font-bold text-secondary">{r.value}</p>
                  )}
                </div>
              </div>
            ))}
            <div className="flex flex-wrap gap-3 pt-2">
              <Button href={`tel:${site.phone}`}>
                <Icon name="call" className="size-5" />
                {t.cta.call}
              </Button>
              {site.whatsapp && (
                <Button href={`https://wa.me/${site.whatsapp}`} variant="outline" target="_blank" rel="noopener noreferrer">
                  <Icon name="whatsapp" className="size-5" />
                  {c.whatsapp}
                </Button>
              )}
            </div>
          </div>
          <div className="min-h-80 overflow-hidden rounded-[var(--radius-card)] bg-white shadow-sm lg:col-span-3">
            <iframe
              title={c.address}
              src={site.mapEmbedUrl}
              className="h-full min-h-80 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------- Footer ---------- */

export function Footer({ t }) {
  const social = Object.entries(site.social).filter(([, url]) => url);
  return (
    <footer className="bg-secondary py-10 text-white/80">
      <Container className="flex flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt="" width={40} height={40} className="rounded-full bg-white" />
          <span className="font-bold text-white">{t.brand}</span>
        </div>
        {social.length > 0 && (
          <div className="flex gap-4 text-sm capitalize">
            {social.map(([name, url]) => (
              <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                {name}
              </a>
            ))}
          </div>
        )}
        <p className="text-sm">
          © {site.copyrightYear} {t.brand}. {t.footer.rights}
        </p>
      </Container>
    </footer>
  );
}
