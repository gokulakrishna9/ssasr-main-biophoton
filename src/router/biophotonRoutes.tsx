import type { ComponentType } from "react";
import { Navigate } from "react-router-dom";
import type { RouteObject } from "react-router-dom";
import { BIOPHOTON_BASE } from "../data/biophoton/navigation";
import type { BiophotonSection } from "../data/biophoton/navigation";
import biophotonSections from "../data/biophoton/navigation";
import BiophotonHomePage from "../pages/biophoton/BiophotonHomePage";

type PageModule = { default: ComponentType };

// Every page file under src/pages/biophoton is registered here; routes are looked up by the
// `component` name in the navigation data, so adding a data entry adds its route.
const pageModules = import.meta.glob<PageModule>("../pages/biophoton/*.tsx", { eager: true });

export function findBiophotonPage(name: string): ComponentType | undefined {
  return pageModules[`../pages/biophoton/${name}.tsx`]?.default;
}

/** Strips the leading slash and the /biophoton prefix so the path is relative to the parent route. */
function toChildPath(path: string): string {
  return path.replace(new RegExp(`^${BIOPHOTON_BASE}/`), "");
}

/** Builds the route objects for the BioPhoton section: home, section redirects, and sub-pages. */
export function createBiophotonRoutes(sections: BiophotonSection[] = biophotonSections): RouteObject[] {
  const routes: RouteObject[] = [{ path: "biophoton", element: <BiophotonHomePage /> }];

  for (const section of sections) {
    if (section.items.length === 0) continue;
    routes.push({
      path: `biophoton/${toChildPath(section.path)}`,
      element: <Navigate to={section.items[0].path} replace />,
    });
    for (const item of section.items) {
      const Page = findBiophotonPage(item.component);
      if (!Page) {
        throw new Error(`BioPhoton navigation item "${item.id}" names a missing page component: ${item.component}`);
      }
      routes.push({ path: `biophoton/${toChildPath(item.path)}`, element: <Page /> });
    }
  }
  return routes;
}
