import { Card, CardContent } from "@/components/ui/card";

export default function StatCard({ icon, label, value, hint }) {
  const Icon = icon;

  return (
    <Card>
      <CardContent className="flex items-start gap-3 p-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="whitespace-nowrap text-xl font-bold">{value}</p>
          {hint && (
            <p className="whitespace-nowrap text-xs text-muted-foreground">
              {hint}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
