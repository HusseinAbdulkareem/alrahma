import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 15000, refetchOnReconnect: true } },
});

export function useApi(path, params, options) {
  const { i18n } = useTranslation();
  return useQuery({
    queryKey: [i18n.language, path, params ?? null],
    queryFn: () => api(path, { params }).then((response) => response.data),
    ...options,
  });
}

export function useAction() {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ method = "POST", path, body }) => api(path, { method, body }),
    onSuccess: (response, { done, silent }) => {
      if (response.message && !silent) toast.success(response.message);
      done?.(response.data);
      return client.invalidateQueries();
    },
    onError: (error, { failed }) => {
      if (failed) failed(error);
      else toast.error(error.message);
      return client.invalidateQueries();
    },
  });

  return { run: mutation.mutate, pending: mutation.isPending };
}

export const usePolicies = () => useApi("policies").data;
export const useDoctors = () => useApi("doctors");
export const useFamily = () => useApi("patient/family");
