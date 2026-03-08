import React, { useState } from "react";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pencil } from "lucide-react";

export default function Model() {
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handelSubmit = async (e) => {
    setIsLoading(true);
    e.preventDefault();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild className="flex gap-1 p-0.5">
        <button className="flex items-center hover:bg-secondary/50  w-full rounded-md">
          <Pencil className="ml-3 h-4 w-4" />
          تعديل
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]" dir="rtl">
        <form>
          <DialogHeader>
            <DialogTitle>تحديث المختبر</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3">
              <Label htmlFor="name-1">اسم المختبر</Label>
              <Input isLoading={isLoading} id="name-1" name="name" />
            </div>

            <div className="grid gap-3">
              <Select>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="اختر المسؤول" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="blueberry">اسم المسؤول 1</SelectItem>
                    <SelectItem value="grapes">اسم المسؤول 2</SelectItem>
                    <SelectItem value="pineapple">اسم المسؤول 3</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="  gap-3 mt-4">
            <Button type="submit" disabled={isLoading}>
              حفظ
            </Button>

            <DialogClose asChild>
              <Button disabled={isLoading} variant="outline">
                إلغاء
              </Button>
            </DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
