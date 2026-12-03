import LoginForm from "@/features/auth/LoginForm";
import { useTranslation } from "react-i18next";
import { useLogin } from "./useLogin";

export default function LoginPage() {
  const login = useLogin();
  const { i18n } = useTranslation();

  return (
    <div
      className="flex min-h-screen items-center justify-center p-4"
      dir={i18n.dir()}
    >
      <LoginForm {...login} />
    </div>
  );
}
