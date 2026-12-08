import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatTime } from "@/lib/utils";

// بعد تسجيل غياب أو تأخر: من لم يصله الإشعار يتصل به الاستقبال
export default function CallListDialog({ patients, onClose }) {
  const { t } = useTranslation("reception");
  const sorted = [...(patients ?? [])].sort((a, b) => Number(a.notified) - Number(b.notified));

  return (
    <Dialog open={!!patients} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle>{t("appointments.callList.title")}</DialogTitle>
          <DialogDescription>{t("appointments.callList.description")}</DialogDescription>
        </DialogHeader>
        <ul className="max-h-80 divide-y overflow-y-auto rounded-md border">
          {sorted.map((patient) => (
            <li key={patient.appointmentId} className="flex items-center justify-between gap-2 px-3 py-2">
              <div>
                <div className="text-sm font-semibold">{patient.patient}</div>
                <div className="text-xs text-muted-foreground">
                  <span dir="ltr">{patient.phone}</span> · {formatTime(patient.time)}
                </div>
              </div>
              <Badge className={patient.notified ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}>
                {t(patient.notified ? "appointments.callList.notified" : "appointments.callList.call")}
              </Badge>
            </li>
          ))}
        </ul>
        <DialogFooter>
          <Button onClick={onClose}>{t("appointments.callList.close")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
