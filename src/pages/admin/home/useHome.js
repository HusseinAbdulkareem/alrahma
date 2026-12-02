import { useState } from "react";

// الدمي داتا (تنحذف لما يجهز الباك إند)
export const branchOptions = [
  { id: 1, name: "الفرع الرئيسي" },
  { id: 2, name: "الفرع الثاني" },
];

const todayRows = [
  { id: 1, doctor: "د. أحمد الكربلائي", branchId: 1, patients: 14, booked: 18, waiting: 3, expected: 350000, collected: 325000 },
  { id: 2, doctor: "د. سارة الحسيني", branchId: 1, patients: 11, booked: 15, waiting: 2, expected: 220000, collected: 200000 },
  { id: 3, doctor: "د. سارة الحسيني", branchId: 2, patients: 6, booked: 8, waiting: 1, expected: 120000, collected: 120000 },
  { id: 4, doctor: "د. علي الموسوي", branchId: 2, patients: 9, booked: 12, waiting: 4, expected: 300000, collected: 270000 },
];

const noShowPatients = [
  { id: 1, name: "حسين علي", phone: "07701112233", missed: 4 },
  { id: 2, name: "زينب كاظم", phone: "07802223344", missed: 3 },
  { id: 3, name: "محمد جاسم", phone: "07903334455", missed: 3 },
  { id: 4, name: "فاطمة حسن", phone: "07714445566", missed: 2 },
];

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

export function useHome() {
  const [branch, setBranch] = useState("all"); // "all" أو رقم الفرع كنص

  const rows =
    branch === "all"
      ? todayRows
      : todayRows.filter((r) => r.branchId === Number(branch));

  const stats = {
    patients: sum(rows, "patients"),
    booked: sum(rows, "booked"),
    waiting: sum(rows, "waiting"),
    expected: sum(rows, "expected"),
    collected: sum(rows, "collected"),
  };

  return {
    branch,
    setBranch,
    branchOptions,
    stats,
    rows,
    noShowPatients,
  };
}
