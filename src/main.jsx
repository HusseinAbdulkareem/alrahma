import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import DirectionBridge from "@/components/layout/DirectionBridge";
import AppToaster from "@/components/layout/AppToaster";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ContextProvider } from "@/hooks/Context";
import "@fontsource-variable/cairo";
import "./styles/globals.css";
import "./i18n";
import App from "./app/App.jsx";

// تُعاد المحاولة فقط إذا لم يرد الخادم، لا عند رفض الصلاحية أو الأخطاء
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: (count, error) => !error.response && count < 2 },
  },
});

createRoot(document.getElementById("root")).render(
  <ContextProvider>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <DirectionBridge>
          <App />
        </DirectionBridge>
        <AppToaster />
      </BrowserRouter>
    </QueryClientProvider>
  </ContextProvider>,
);
