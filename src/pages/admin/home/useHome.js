// الدمي داتا (تنحذف لما يجهز الباك إند)
const todayRows = [
  { id: 1, doctor: "د. أحمد الكربلائي", patients: 14, booked: 18, waiting: 3, expected: 350000, collected: 325000 },
  { id: 2, doctor: "د. سارة الحسيني", patients: 17, booked: 23, waiting: 3, expected: 340000, collected: 320000 },
  { id: 3, doctor: "د. علي الموسوي", patients: 9, booked: 12, waiting: 4, expected: 300000, collected: 270000 },
];

const noShowPatients = [
  { id: 1, name: "حسين علي", phone: "07701112233", missed: 4 },
  { id: 2, name: "زينب كاظم", phone: "07802223344", missed: 3 },
  { id: 3, name: "محمد جاسم", phone: "07903334455", missed: 3 },
  { id: 4, name: "فاطمة حسن", phone: "07714445566", missed: 2 },
];

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

export function useHome() {
  const rows = todayRows;

  const stats = {
    patients: sum(rows, "patients"),
    booked: sum(rows, "booked"),
    waiting: sum(rows, "waiting"),
    expected: sum(rows, "expected"),
    collected: sum(rows, "collected"),
  };

  return {
    stats,
    rows,
    noShowPatients,
  };
}
