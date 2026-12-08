"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { api } from "@/lib/api";

// قراءة من الـ API. اللغة جزء من المفتاح لأن الخادم يعيد نصوصًا مترجمة
export function useApi(path, params, options) {
  const { i18n } = useTranslation();
  return useQuery({
    queryKey: [i18n.language, path, params ?? null],
    queryFn: () => api(path, { params }).then((response) => response.data),
    ...options,
  });
}

// أي عملية حفظ: تعرض رسالة الخادم وتحدّث البيانات المعروضة
export function useAction() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ method = "POST", path, body }) => api(path, { method, body }),
    onSuccess: (response, { done }) => {
      if (response.message) toast.success(response.message);
      done?.(response.data);
      return queryClient.invalidateQueries();
    },
    // قد يكون الرفض بسبب تغيّر البيانات (وقت حُجز للتو مثلًا) فتُحدَّث أيضًا
    onError: (error, { failed }) => {
      if (failed) failed(error);
      else toast.error(error.message);
      return queryClient.invalidateQueries();
    },
  });

  return { run: mutation.mutate, pending: mutation.isPending };
}

export const usePolicies = () => useApi("policies").data;
export const useDoctors = () => useApi("doctors");
export const useFamily = () => useApi("patient/family");

// ملف محمي بالرمز: يُنزَّل بالطلب ثم يُفتح في تبويب جديد
export async function openFile(path) {
  // يُفتح التبويب قبل الانتظار حتى لا يحجبه المتصفح
  const tab = window.open("", "_blank");
  try {
    const link = URL.createObjectURL(await api(path, { blob: true }));
    if (tab) tab.location = link;
    else window.location.assign(link);
    setTimeout(() => URL.revokeObjectURL(link), 60000);
  } catch (error) {
    tab?.close();
    toast.error(error.message);
  }
}
