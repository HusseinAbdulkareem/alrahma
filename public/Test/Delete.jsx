import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Trash2, AlertTriangle } from "lucide-react";

export default function DeleteLab({ labData }) {
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleDelete = async () => {
    setIsLoading(true);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild className="flex gap-1 p-0.5">
        <button className="flex items-center hover:bg-secondary/50  text-red-700 w-full rounded-md">
          <Trash2 className="ml-3 h-4 w-4" />
          حذف
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[450px]" dir="rtl">
        <DialogHeader>
          <div className="flex items-center gap-3 justify-center text-center">
            <DialogTitle className="text-lg font-semibold">
              تأكيد حذف المختبر
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <p className="text-base text-muted-foreground leading-relaxed">
            هل أنت متأكد من حذف هذا المختبر؟ هذا الإجراء لا يمكن التراجع عنه.
          </p>

          {labData && (
            <div className="rounded-lg bg-muted p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-muted-foreground">
                  رقم المختبر:
                </span>
                <span className="font-mono font-bold text-primary">
                  {labData.id}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-muted-foreground">
                  اسم المختبر:
                </span>
                <span className="font-semibold">{labData.labName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-muted-foreground">
                  المسؤول:
                </span>
                <span className="font-medium">{labData.responsible}</span>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
            <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <p className="text-sm text-destructive font-medium">
              تحذير: سيتم حذف جميع البيانات المرتبطة بهذا المختبر نهائياً.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-3">
          <DialogClose asChild>
            <Button variant="outline" disabled={isLoading}>
              إلغاء
            </Button>
          </DialogClose>

          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isLoading}
            className="gap-2"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 border-2 border-current border-r-transparent rounded-full animate-spin" />
                جارِ الحذف...
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                حذف نهائياً
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
