import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { Context } from "@/hooks/Context";
import i18n from "@/i18n";
import { getLoginSchema } from "./schema";

export function useLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const axios = useAxios();
  const navigate = useNavigate();
  const { setToken, setUserToken } = useContext(Context);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const parsed = getLoginSchema().safeParse({ username, password });
    if (!parsed.success) {
      toast(parsed.error.issues[0].message);
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post("auth/login", parsed.data);

      if (!response.data?.success) {
        toast(response.data?.message || i18n.t("auth:errors.loginFailed"));
        return;
      }

      const token = response.data?.data?.token || response.data?.token;
      const user = response.data?.data?.user || response.data?.user;

      if (!token) {
        toast(i18n.t("auth:errors.badData"));
        return;
      }

      setToken(token);
      setUserToken(user);
      toast(i18n.t("auth:success"), { duration: 700 });
      navigate("/");
    } catch (error) {
      toast(error?.response?.data?.message || i18n.t("auth:errors.loginFailed"));
    } finally {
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
