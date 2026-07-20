import { useAxios } from "@/lib/axios";

export function Test() {
  const axios = useAxios();
  return {
    queryKey: [""],
    queryFn: async () => {
      try {
        const response = await axios.get("");
        return response.data;
      } catch (error) {
        console.error("Error fetching orders:", error);
        return [];
      }
    },
    staleTime: 10 * 60 * 1000,
    cacheTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
  };
}
