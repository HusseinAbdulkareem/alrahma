import { useContext, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { Context } from "@/hooks/Context";

export function useSession() {
  const { token, signIn } = useContext(Context);
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["me", token],
    queryFn: () => api.get("auth/me").then((r) => r.data.data),
    enabled: Boolean(token),
  });

  useEffect(() => {
    if (data && token) signIn(token, data);
  }, [data, token, signIn]);

  useEffect(() => {
    if (!token) queryClient.clear();
  }, [token, queryClient]);

  return token;
}
