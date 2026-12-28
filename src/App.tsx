import { lazy, Suspense } from "react";
import { ThemeProvider } from "next-themes";
import { BrowserRouter, Routes, Route } from "react-router";
import ErrorPage from "@/components/ErrorPage";
import Toaster from "@/components/Toaster";
import { API_PAGE } from "@/data/pages";
import { loadOrReload } from "@/lib/loadOrReload";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const ApiPage = lazy(() => loadOrReload(() => import("./pages/ApiPage")));

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    <Toaster />
    {/* The search field reads its text from the URL: as a transition, that update lags and drops keystrokes */}
    <ErrorPage>
      <BrowserRouter basename={import.meta.env.BASE_URL} useTransitions={false}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route
            path={API_PAGE.path}
            element={
              <Suspense>
                <ApiPage />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ErrorPage>
  </ThemeProvider>
);

export default App;
