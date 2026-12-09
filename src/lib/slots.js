const dayKeys = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const toMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};
const toTime = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export const visitMinutes = (doctor, visitType) =>
  visitType === "followUp" ? doctor.followUpMinutes : doctor.newVisitMinutes;

export function buildSlots({ schedules, doctorId, date, duration, booked = [] }) {
  if (!doctorId || !date || !duration) return { hasShift: false, slots: [] };

  const dayKey = dayKeys[new Date(`${date}T12:00:00`).getDay()];
  const shifts = schedules.filter(
    (s) => s.doctorId === Number(doctorId) && s.day === dayKey,
  );

  const intervals = booked.map((b) => [
    toMinutes(b.time),
    toMinutes(b.time) + b.duration,
  ]);

  const slots = shifts.flatMap((shift) => {
    const result = [];
    for (
      let t = toMinutes(shift.from);
      t + duration <= toMinutes(shift.to);
      t += duration
    ) {
      const taken = intervals.some(([start, end]) => t < end && t + duration > start);
      result.push({ time: toTime(t), taken });
    }
    return result;
  });

  return { hasShift: shifts.length > 0, slots };
}
