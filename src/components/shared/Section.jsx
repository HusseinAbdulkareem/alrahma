import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// بطاقة قسم: عنوان بأيقونة ومحتوى
export default function Section({ icon, title, children }) {
  const Icon = icon;
  return (
    <Card className="shadow-none">
      <CardHeader className="p-4 pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Icon className="h-4 w-4 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-4 pt-0">{children}</CardContent>
    </Card>
  );
}
