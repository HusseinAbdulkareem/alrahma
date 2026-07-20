import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAxios } from "@/lib/axios";
import { Context } from "@/hooks/Context";
import { toast } from "sonner";

export function useLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const axios = useAxios();
  const navigate = useNavigate();
  const { setToken, setUserToken } = useContext(Context);

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!username.trim()) {
      toast("يرجى إدخال اسم المستخدم");
      return;
    }

    if (!password.trim()) {
      toast("يرجى إدخال كلمة المرور");
      return;
    }

    setIsLoading(true);

    try {
      const response = await axios.post("auth/login", { username, password });

      if (!response.data?.success) {
        toast(response.data?.message || "حدث خطأ أثناء تسجيل الدخول");
        setIsLoading(false);
        return;
      }

      const token = response.data?.data?.token || response.data?.token;
      const user = response.data?.data?.user || response.data?.user;

      if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        setToken(token);
        setUserToken(user);
        toast("تم تسجيل الدخول بنجاح", { duration: 700 });
        navigate("/");
      } else {
        toast("حدث خطأ في البيانات المستلمة");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Login error:", error);
      toast(error?.response?.data?.message || "حدث خطأ أثناء تسجيل الدخول");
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
