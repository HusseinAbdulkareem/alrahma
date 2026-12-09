import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/axios";

export const get = (url, params) => api.get(url, { params }).then((response) => response.data.data);

export function useApi(url, params, { list = false, ...options } = {}) {
  return useQuery({
    queryKey: [url, params ?? null],
    queryFn: () => get(url, params),
    placeholderData: list ? keepPreviousData : undefined,
    ...options,
  });
}

export function useAction() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ method = "post", url, body }) =>
      api({ method, url, data: body }).then((response) => response.data),
    onSuccess: (response, { done }) => {
      if (response.message) toast.success(response.message);
      done?.(response.data, response.message);
      return queryClient.invalidateQueries();
    },
    onError: (error) => {
      toast.error(errorMessage(error));
      return queryClient.invalidateQueries();
    },
  });

  return { run: mutation.mutate, pending: mutation.isPending };
}

export const useClinicDoctors = () => useApi("doctors", undefined, { staleTime: 5 * 60000 }).data ?? [];

export const usePolicies = () => useApi("policies", undefined, { staleTime: 5 * 60000 }).data;

export function serverPager(data, setPage) {
  const { total = 0, page = 1, perPage = 20 } = data ?? {};
  const offset = (page - 1) * perPage;
  return {
    page,
    pages: Math.max(1, Math.ceil(total / perPage)),
    total,
    offset,
    from: total === 0 ? 0 : offset + 1,
    to: Math.min(offset + perPage, total),
    setPage,
  };
}

export async function openFile(url) {
  const tab = window.open("", "_blank");
  try {
    const { data } = await api.get(url, { responseType: "blob" });
    const link = URL.createObjectURL(data);
    if (tab) tab.location = link;
    else window.location.assign(link);
    setTimeout(() => URL.revokeObjectURL(link), 60000);
  } catch (error) {
    tab?.close();
    toast.error(errorMessage(error));
  }
}
