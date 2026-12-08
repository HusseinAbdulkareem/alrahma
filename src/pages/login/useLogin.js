import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api, errorMessage } from "@/lib/axios";
import { Context } from "@/hooks/Context";
import i18n from "@/i18n";
import { getLoginSchema } from "./schema";

export function useLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { signIn } = useContext(Context);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const parsed = getLoginSchema().safeParse({ username, password });
    if (!parsed.success) {
      toast(parsed.error.issues[0].message);
      return;
    }

    setIsLoading(true);

    try {
      const { data } = await api.post("auth/login", parsed.data);
      navigate("/");
      signIn(data.data.token, data.data.user);
      toast(i18n.t("auth:success"), { duration: 700 });
    } catch (error) {
      toast(errorMessage(error));
      setIsLoading(false);
    }
  };

  return {
    username,
    setUsername,
    password,
    setPassword,
    isLoading,
    handleSubmit,
  };
}
