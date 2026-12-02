import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import FormField from "@/components/shared/FormField";
import { validateReverse } from "@/pages/accountant/payments/schema";

function ReverseForm({ info, onClose, onSubmit }) {
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const { data, errors } = validateReverse({ note }, info);
    if (data) onSubmit(data);
    else setErrors(errors);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="سبب العكس" htmlFor="note" error={errors.note}>
        <Input
          id="note"
          placeholder="مثال: المبلغ انكتب غلط"
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            setErrors({});
          }}
        />
      </FormField>

      {errors.general && (
        <p className="flex items-start gap-1 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {errors.general}
        </p>
      )}

      <DialogFooter className="gap-2 sm:space-x-0">
        <Button type="submit">تسجيل العملية العكسية</Button>
        <Button type="button" variant="outline" onClick={onClose}>
          إلغاء
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function ReverseModal({ target, info, onClose, onSubmit }) {
  return (
    <Dialog open={!!target} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>عكس عملية</DialogTitle>
          <DialogDescription>
            العملية المسجلة ما تنمسح. تنضاف عملية عكسية وتبقى الاثنتين بالسجل
            مع اسمك.
          </DialogDescription>
        </DialogHeader>
        {target && (
          <ReverseForm info={info} onClose={onClose} onSubmit={onSubmit} />
        )}
      </DialogContent>
    </Dialog>
  );
}
