import { useMemo } from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { RouterProvider } from "react-router-dom";
import { createAppRouter } from "./router/routes";
import theme from "./theme/theme";

/** Base path comes from the single VITE_BASE_PATH value (exposed by Vite as BASE_URL). */
function getBasename(): string | undefined {
  const base = import.meta.env.BASE_URL || "/";
  const trimmed = base.replace(/\/+$/, "");
  return trimmed === "" ? undefined : trimmed;
}

export default function App() {
  const router = useMemo(() => createAppRouter(getBasename()), []);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
