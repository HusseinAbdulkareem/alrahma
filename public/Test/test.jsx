import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, Pencil, Trash2, MoreHorizontal, Search } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const orders = [
  {
    id: "ORD-001",
    customer: "أحمد محمد علي",
    product: "لابتوب Dell XPS 15",
    quantity: 1,
    amount: "$1,299.00",
    status: "مكتمل",
  },
  {
    id: "ORD-002",
    customer: "فاطمة حسن",
    product: "آيفون 15 برو ماكس",
    quantity: 2,
    amount: "$2,398.00",
    status: "قيد المعالجة",
  },
  {
    id: "ORD-003",
    customer: "محمود خالد",
    product: "سماعة Sony WH-1000XM5",
    quantity: 3,
    amount: "$1,197.00",
    status: "مكتمل",
  },
  {
    id: "ORD-004",
    customer: "سارة أحمد",
    product: "ماوس Logitech MX Master 3S",
    quantity: 5,
    amount: "$499.95",
    status: "قيد الشحن",
  },
  {
    id: "ORD-005",
    customer: "يوسف عبدالله",
    product: "كيبورد Keychron K2",
    quantity: 2,
    amount: "$179.98",
    status: "مكتمل",
  },
  {
    id: "ORD-006",
    customer: "نور الدين",
    product: "شاشة LG UltraWide 34 بوصة",
    quantity: 1,
    amount: "$449.99",
    status: "ملغي",
  },
  {
    id: "ORD-007",
    customer: "ليلى مصطفى",
    product: "تابلت iPad Pro 12.9",
    quantity: 1,
    amount: "$1,099.00",
    status: "قيد المعالجة",
  },
  {
    id: "ORD-008",
    customer: "عمر سعيد",
    product: "ساعة Apple Watch Series 9",
    quantity: 2,
    amount: "$798.00",
    status: "مكتمل",
  },
];

export default function TEST() {
  return (
    <div className="w-full space-y-6 p-6">
      {/*  البحث والفلترة */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative w-full">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="ابحث باسم العميل..." className="pr-10 h-11" />
        </div>

        <div className="w-full sm:w-auto">
          <Select>
            <SelectTrigger className="w-full sm:w-[200px] h-11">
              <SelectValue placeholder="فلترة حسب الحالة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الحالات</SelectItem>
              <SelectItem value="completed">مكتمل</SelectItem>
              <SelectItem value="processing">قيد المعالجة</SelectItem>
              <SelectItem value="shipping">قيد الشحن</SelectItem>
              <SelectItem value="cancelled">ملغي</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* الجدول */}
      <div className="rounded-xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-center font-bold text-base whitespace-nowrap w-[120px]">
                  رقم الطلب
                </TableHead>
                <TableHead className="text-center font-bold text-base whitespace-nowrap w-[180px]">
                  العميل
                </TableHead>
                <TableHead className="text-center font-bold text-base whitespace-nowrap w-[250px]">
                  البنك
                </TableHead>
                <TableHead className="text-center font-bold text-base whitespace-nowrap w-[100px]">
                  السعر
                </TableHead>
                <TableHead className="text-center font-bold text-base whitespace-nowrap w-[130px]">
                  الحالة
                </TableHead>

                <TableHead className="text-center font-bold text-base whitespace-nowrap w-[120px]">
                  الإجراءات
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-8 text-muted-foreground"
                  >
                    لا توجد نتائج
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => (
                  <TableRow key={order.id} className="">
                    <TableCell className="text-center font-mono font-semibold text-primary">
                      {order.id}
                    </TableCell>
                    <TableCell className="text-center">
                      <p className="font-medium text-base">{order.customer}</p>
                    </TableCell>
                    <TableCell className="text-center">
                      <p className="font-medium">{order.product}</p>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="inline-flex items-center justify-center rounded-full text-primary px-3 py-1.5 text-sm font-bold min-w-[40px]">
                        {order.quantity}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      {order.status}
                    </TableCell>

                    <TableCell className="text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9"
                          >
                            <MoreHorizontal className="h-5 w-5" />
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent
                          align="end"
                          className="w-48 ml-6 mt-1"
                        >
                          <DropdownMenuLabel>الإجراءات</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>
                            <Eye className="ml-2 h-4 w-4" />
                            عرض التفاصيل
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Pencil className="ml-2 h-4 w-4" />
                            تعديل
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive focus:text-destructive">
                            <Trash2 className="ml-2 h-4 w-4" />
                            حذف
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
