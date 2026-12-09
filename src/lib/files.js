import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { API_BASE, authHeaders } from "@/lib/api";
import { toast } from "@/lib/toast";
import i18n from "@/i18n";

export async function openFile(path, name) {
  try {
    const directory = new Directory(Paths.cache, "downloads");
    directory.create({ idempotent: true });
    const target = new File(directory, name || "result");
    if (target.exists) target.delete();
    const file = await File.downloadFileAsync(`${API_BASE}${path}`, target, { headers: authHeaders() });
    await Sharing.shareAsync(file.uri);
  } catch {
    toast.error(i18n.t("errors.network"));
  }
}
