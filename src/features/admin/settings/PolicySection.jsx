import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// مجموعة إعدادات: كل إعداد سطر واحد
export default function PolicySection({ title, children }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="divide-y">{children}</CardContent>
    </Card>
  );
}
