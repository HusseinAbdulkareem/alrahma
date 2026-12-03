// بطاقة قسم: عنوان بأيقونة ومحتوى
export default function Section({ icon, title, children }) {
  const Icon = icon;
  return (
    <section className="space-y-3 rounded-lg border bg-card p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold">
        <Icon className="h-4 w-4 text-primary" />
        {title}
      </h3>
      {children}
    </section>
  );
}
