"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import BookingPage from "@/views/booking/BookingPage";

function Booking() {
  const reschedule = useSearchParams().get("reschedule");
  // المفتاح يصفّر خطوات الحجز لما نتنقل بين حجز جديد وتغيير موعد
  return <BookingPage key={reschedule ?? "new"} reschedule={reschedule} />;
}

export default function Page() {
  return (
    <Suspense>
      <Booking />
    </Suspense>
  );
}
