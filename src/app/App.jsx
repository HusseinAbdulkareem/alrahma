import { Route, Routes } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import LoginPage from "@/pages/login/LoginPage";
import { useSession } from "./useSession";

function App() {
  const token = useSession();

  if (!token) return <LoginPage />;

  return (
    <Routes>
      <Route path="/*" element={<Layout />} />
    </Routes>
  );
}

export default App;
