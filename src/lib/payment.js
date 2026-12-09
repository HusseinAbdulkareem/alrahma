import * as WebBrowser from "expo-web-browser";
import { reachable } from "@/lib/api";
import { queryClient } from "@/lib/query";

export async function pay(url) {
  await WebBrowser.openBrowserAsync(reachable(url));
  await queryClient.invalidateQueries();
}
