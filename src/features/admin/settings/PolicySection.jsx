export default function PolicySection({ title, description, children }) {
  return (
    <section className="rounded-lg border bg-card p-5">
      <h2 className="font-bold">{title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}
