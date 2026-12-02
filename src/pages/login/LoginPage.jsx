import LoginForm from "@/features/auth/LoginForm";
import { useLogin } from "./useLogin";

export default function LoginPage() {
  const login = useLogin();

  return (
    <div
      className="flex min-h-screen items-center justify-center p-4"
      dir="rtl"
    >
      <LoginForm {...login} />
    </div>
  );
}
