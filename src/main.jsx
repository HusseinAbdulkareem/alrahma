import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import DirectionBridge from "@/components/layout/DirectionBridge";
import AppToaster from "@/components/layout/AppToaster";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@/components/layout/theme-provider.jsx";
import { ContextProvider } from "@/hooks/Context";
import "@fontsource-variable/cairo";
import "./styles/globals.css";
import "./i18n";
import App from "./app/App.jsx";

const queryClient = new QueryClient();

createRoot(document.getElementById("root")).render(
  <ThemeProvider defaultTheme="light" storageKey="theme">
    <ContextProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <DirectionBridge>
            <App />
          </DirectionBridge>
          <AppToaster />
        </BrowserRouter>
      </QueryClientProvider>
    </ContextProvider>
  </ThemeProvider>,
);
