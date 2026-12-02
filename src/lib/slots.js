// توليد المواعيد الفاضية من دوام الطبيب
export const SLOT_MINUTES = 15; // تجريبي: ثابت لحد ما تتحدد مدة الكشف لكل طبيب

const dayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const toMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
const toTime = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

// isTaken(time) => هل الموعد محجوز
export function buildSlots({ schedules, doctorId, date, isTaken }) {
  if (!doctorId || !date) return { hasShift: false, slots: [] };

  const dayKey = dayKeys[new Date(`${date}T12:00:00`).getDay()];
  const shifts = schedules.filter(
    (s) => s.doctorId === Number(doctorId) && s.day === dayKey,
  );

  const slots = shifts.flatMap((shift) => {
    const result = [];
    for (
      let t = toMinutes(shift.from);
      t + SLOT_MINUTES <= toMinutes(shift.to);
      t += SLOT_MINUTES
    ) {
      const time = toTime(t);
      result.push({ time, taken: isTaken(time) });
    }
    return result;
  });

  return { hasShift: shifts.length > 0, slots };
}
