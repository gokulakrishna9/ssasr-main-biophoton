import { Navigate, Outlet, createBrowserRouter } from "react-router-dom";
import type { RouteObject } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import ScrollToTop from "../components/ScrollToTop";
import { contactInfo } from "../data/contact";
import { navigationData } from "../data/navigation";
import { relatedSites } from "../data/relatedSites";
import { societyInfo } from "../data/society";
import AboutPage from "../pages/AboutPage";
import BiophotonLabSetupPage from "../pages/BiophotonLabSetupPage";
import ContactPage from "../pages/ContactPage";
import CurrentResearchPage from "../pages/CurrentResearchPage";
import GalleryPage from "../pages/GalleryPage";
import HomePage from "../pages/HomePage";
import MembersPage from "../pages/MembersPage";
import NotFoundPage from "../pages/NotFoundPage";
import PlantElectrophysiologyPage from "../pages/PlantElectrophysiologyPage";
import PolyhousePage from "../pages/PolyhousePage";
import PublicationsPage from "../pages/PublicationsPage";
import ResearchProjectsPage from "../pages/ResearchProjectsPage";
import ResearchTeamPage from "../pages/ResearchTeamPage";
import { createBiophotonRoutes } from "./biophotonRoutes";
import { legacyRedirects, toRoutePath } from "./legacyRedirects";

/** Root element: mounts ScrollToTop once for every route (Requirement 4.6). */
function RootLayout() {
  return (
    <>
      <ScrollToTop />
      <Outlet />
    </>
  );
}

// Legacy paths that are identical to a new route need no redirect (and would loop).
const legacyRedirectRoutes: RouteObject[] = legacyRedirects
  .filter(({ from, to }) => toRoutePath(from) !== toRoutePath(to))
  .map(({ from, to }) => ({
    path: toRoutePath(from),
    element: <Navigate to={to} replace />,
  }));

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [
      {
        path: "/",
        element: (
          <PageLayout
            navItems={navigationData}
            contact={contactInfo}
            relatedSites={relatedSites}
            title={societyInfo.name}
          />
        ),
        children: [
          { index: true, element: <HomePage /> },
          { path: "about", element: <AboutPage /> },
          { path: "members", element: <MembersPage /> },
          { path: "research-projects", element: <ResearchProjectsPage /> },
          { path: "research-team", element: <ResearchTeamPage /> },
          { path: "publications", element: <PublicationsPage /> },
          { path: "current-research", element: <CurrentResearchPage /> },
          { path: "biophoton-lab-setup", element: <BiophotonLabSetupPage /> },
          { path: "plant-electrophysiology", element: <PlantElectrophysiologyPage /> },
          { path: "polyhouse", element: <PolyhousePage /> },
          { path: "gallery", element: <GalleryPage /> },
          { path: "contact", element: <ContactPage /> },
          ...createBiophotonRoutes(),
          ...legacyRedirectRoutes,
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

/** Creates the browser router; `basename` comes from the single base-path config value. */
export function createAppRouter(basename?: string) {
  return createBrowserRouter(routes, { basename });
}
