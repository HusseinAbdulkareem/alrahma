import { Route, Routes } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import Login from "@/pages/Login";

function App() {
  // تجاوز مؤقت لتسجيل الدخول لحد ما يجهز الباك إند
  const token = true;

  if (!token) return <Login />;

  return (
    <Routes>
      <Route path="/*" element={<Layout />} />
    </Routes>
  );
}

export default App;
