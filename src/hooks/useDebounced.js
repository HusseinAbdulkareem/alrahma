import { useEffect, useState } from "react";

// قيمة تتأخر قليلاً حتى لا يُرسل طلب مع كل حرف يُكتب في البحث
export function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
