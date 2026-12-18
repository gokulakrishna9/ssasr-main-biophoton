import { useEffect, useRef, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import useMediaQuery from "@mui/material/useMediaQuery";
import MenuIcon from "@mui/icons-material/Menu";
import { useTheme } from "@mui/material/styles";
import type { Theme } from "@mui/material/styles";
import type { NavItem } from "../data/types";
import { HEADER_COLLAPSE_QUERY, tokens } from "../theme/theme";
import { isPastStickyThreshold } from "../utils/scrollThreshold";
import { mergeSx } from "../layout/sx";
import { LAYOUT, MOTION } from "../layout/tokens";
import type { WithSx } from "../layout/types";
import { useReducedMotion } from "../utils/useReducedMotion";

export interface SiteHeaderProps extends WithSx {
  navItems: NavItem[];
  currentPath: string;
  /** Optional site title; used as the logo's alt text. */
  title?: string;
}

const LOGO_SRC = "/assets/images/logo.png";

const triangleSx = {
  content: '""',
  display: "inline-block",
  ml: "6px",
  verticalAlign: "middle",
  borderLeft: "4px solid transparent",
  borderRight: "4px solid transparent",
  borderTop: "5px solid currentColor",
};

/** Hero height on the home page (when a hero is rendered), header height elsewhere. */
function measureThreshold(header: HTMLElement | null): number {
  const hero = document.querySelector<HTMLElement>("[data-hero], .hero");
  if (hero) return hero.offsetHeight;
  return header?.offsetHeight ?? 0;
}

/** True when the item is the current page, or when the path is under the item's activePrefix. */
function isCurrentItem(item: NavItem, currentPath: string): boolean {
  if (item.path === currentPath) return true;
  const prefix = item.activePrefix;
  return prefix !== undefined && (currentPath === prefix || currentPath.startsWith(`${prefix}/`));
}

function ariaCurrent(item: NavItem, currentPath: string): "page" | "true" | undefined {
  if (item.path === currentPath) return "page";
  return isCurrentItem(item, currentPath) ? "true" : undefined;
}

export default function SiteHeader({ navItems, currentPath, title, sx }: SiteHeaderProps) {
  const collapsed = useMediaQuery(HEADER_COLLAPSE_QUERY);
  const reduceMotion = useReducedMotion();
  const theme = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sticky, setSticky] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const update = () => {
      const threshold = measureThreshold(headerRef.current);
      setSticky(isPastStickyThreshold(window.scrollY, threshold));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [currentPath]);

  useEffect(() => {
    if (!sticky && headerRef.current) setHeaderHeight(headerRef.current.offsetHeight);
  }, [sticky, collapsed]);

  const closeDrawer = () => setDrawerOpen(false);

  const linkBase = {
    display: "block",
    textDecoration: "none",
    color: tokens.navDefault,
    // A color change is not motion, so it stays under reduced motion.
    transition: (t: Theme) => t.transitions.create("color", { duration: t.transitions.duration.shorter }),
    "&:hover": { color: tokens.navHover },
  } as const;
  /** Closed offset and transition of a dropdown; the open state resets the transform (see the parent li). */
  const menuMotion = (axis: "X" | "Y", sign: 1 | -1) =>
    reduceMotion
      ? ({ transform: "none", transition: "none" } as const)
      : {
          transform: `translate${axis}(${sign * MOTION.menuShiftPx}px)`,
          transition: (t: Theme) =>
            t.transitions.create(["opacity", "transform"], { duration: t.transitions.duration.shorter }),
        };

  /** A dropdown entry; entries with their own sub-items open a flyout to the right. */
  const renderDesktopSubItem = (sub: NavItem, flipLeft = false) => {
    const nested = sub.subItems ?? [];
    return (
      <Box
        component="li"
        key={`${sub.path}|${sub.label}`}
        sx={{
          position: "relative",
          border: "1px solid #ccc",
          "& + li": { borderTop: 0 },
          "&:hover > ul, &:focus-within > ul": { opacity: 1, pointerEvents: "auto", transform: "none" },
        }}
      >
        <Box
          component={RouterLink}
          to={sub.path}
          aria-current={ariaCurrent(sub, currentPath)}
          data-has-submenu={nested.length > 0 ? "true" : undefined}
          sx={{ ...linkBase, p: "14px", ...(nested.length > 0 ? { "&::after": { ...triangleSx, transform: "rotate(-90deg)" } } : {}) }}
        >
          {sub.label}
        </Box>
        {nested.length > 0 && (
          <Box
            component="ul"
            data-testid="sub-sub-menu"
            sx={{
              listStyle: "none",
              m: 0,
              p: 0,
              position: "absolute",
              top: "-1px",
              ...(flipLeft ? { right: "100%" } : { left: "100%" }),
              width: 240,
              backgroundColor: "#ffffff",
              boxShadow: "0 0 25px rgba(0,0,0,0.1)",
              zIndex: 2,
              opacity: 0,
              pointerEvents: "none",
              ...menuMotion("X", flipLeft ? 1 : -1),
            }}
          >
            {nested.map((n) => renderDesktopSubItem(n, flipLeft))}
          </Box>
        )}
      </Box>
    );
  };

  /** Drawer entries nest inline, one level of indentation per depth. */
  const renderDrawerSubItems = (items: NavItem[]) => (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, ml: "30px", borderLeft: "3px solid #eee" }}>
      {items.map((sub) => (
        <Box component="li" key={`${sub.path}|${sub.label}`}>
          <Box
            component={RouterLink}
            to={sub.path}
            onClick={closeDrawer}
            aria-current={ariaCurrent(sub, currentPath)}
            sx={{ ...linkBase, p: "14px" }}
          >
            {sub.label}
          </Box>
          {sub.subItems && sub.subItems.length > 0 && renderDrawerSubItems(sub.subItems)}
        </Box>
      ))}
    </Box>
  );

  const toggler = collapsed && (
    <IconButton
      aria-label="open navigation menu"
      onClick={() => setDrawerOpen(true)}
      size="large"
      sx={{ color: tokens.navHover, ml: "auto" }}
    >
      <MenuIcon />
    </IconButton>
  );

  return (
    <Box sx={mergeSx({ minHeight: sticky ? headerHeight : undefined }, sx)}>
      <Box
        component="header"
        ref={headerRef}
        data-sticky={sticky ? "true" : "false"}
        sx={{
          backgroundColor: "#ffffff",
          position: sticky ? "fixed" : "relative",
          top: 0,
          left: 0,
          right: 0,
          mx: "auto",
          width: "100%",
          maxWidth: LAYOUT.stageWidth,
          zIndex: (t) => t.zIndex.appBar,
          boxShadow: sticky ? "0 0 25px rgba(0,0,0,0.1)" : "none",
        }}
      >
        <Box
          data-header-row
          sx={{
            display: "flex",
            alignItems: collapsed ? "center" : { xs: "stretch", xl: "center" },
            flexDirection: collapsed ? "row" : { xs: "column", xl: "row" },
            py: collapsed ? { xs: 1.5, sm: 1 } : { xs: 0, xl: 1.5 },
            pt: collapsed ? undefined : { xs: 1.5, xl: 1.5 },
            px: 2,
          }}
        >
          <RouterLink to="/" style={{ display: "inline-block", alignSelf: "flex-start" }}>
            <Box
              component="img"
              src={LOGO_SRC}
              alt={title ?? "SSASR"}
              sx={{
                display: "block",
                maxWidth: "100%",
                width: "auto",
                height: "auto",
                maxHeight: collapsed ? { xs: 44, sm: 56 } : { xs: 64, xl: 80 },
              }}
            />
          </RouterLink>
          {toggler}

        {!collapsed && (
          <Box
            component="nav"
            aria-label="main navigation"
            sx={{ flex: { xl: 1 }, display: { xl: "flex" }, justifyContent: { xl: "flex-end" } }}
          >
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex" }}>
              {navItems.map((item, index) => {
                // Menus near the right edge open leftward so they stay inside the Stage.
                const isLast = index === navItems.length - 1;
                const flyoutsLeft = index >= navItems.length / 2;
                const selected = isCurrentItem(item, currentPath);
                const subItems = item.subItems ?? [];
                const hasSub = subItems.length > 0;
                return (
                  <Box
                    component="li"
                    key={`${item.path}|${item.label}`}
                    sx={{
                      position: "relative",
                      "&:hover > ul, &:focus-within > ul": { opacity: 1, pointerEvents: "auto", transform: "none" },
                    }}
                  >
                    <Box
                      component={RouterLink}
                      to={item.path}
                      aria-current={ariaCurrent(item, currentPath)}
                      data-has-submenu={hasSub ? "true" : undefined}
                      sx={{
                        ...linkBase,
                        p: { xs: "14px", xl: "12px" },
                        color: selected ? tokens.accentOrange : tokens.navDefault,
                        fontWeight: selected ? 700 : 400,
                        // The border keeps its space for every link; the bar grows over it from the left.
                        position: "relative",
                        borderBottom: "3px solid transparent",
                        "&::before": {
                          content: '""',
                          position: "absolute",
                          left: 0,
                          right: 0,
                          bottom: "-3px",
                          height: "3px",
                          backgroundColor: tokens.accentOrange,
                          transformOrigin: "left",
                          transform: selected ? "scaleX(1)" : "scaleX(0)",
                          transition: reduceMotion
                            ? "none"
                            : (t: Theme) => t.transitions.create("transform", { duration: t.transitions.duration.shorter }),
                        },
                        "&:hover": { color: selected ? tokens.accentOrange : tokens.navHover },
                        ...(hasSub ? { "&::after": triangleSx } : {}),
                      }}
                    >
                      {item.label}
                    </Box>
                    {hasSub && (
                      <Box
                        component="ul"
                        data-testid="sub-menu"
                        sx={{
                          listStyle: "none",
                          m: 0,
                          p: 0,
                          position: "absolute",
                          top: "100%",
                          ...(isLast ? { right: 0 } : { left: 0 }),
                          width: 240,
                          backgroundColor: "#ffffff",
                          boxShadow: "0 0 25px rgba(0,0,0,0.1)",
                          zIndex: 1,
                          opacity: 0,
                          pointerEvents: "none",
                          ...menuMotion("Y", -1),
                        }}
                      >
                        {subItems.map((sub) => renderDesktopSubItem(sub, flyoutsLeft))}
                      </Box>
                    )}
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}
        </Box>
      </Box>

      {collapsed && (
        <Drawer
          anchor="top"
          open={drawerOpen}
          onClose={closeDrawer}
          transitionDuration={
            reduceMotion
              ? 0
              : { enter: theme.transitions.duration.enteringScreen, exit: theme.transitions.duration.leavingScreen }
          }
          PaperProps={{ sx: { width: "100%", backgroundColor: "#ffffff" } }}
        >
          <Box component="nav" aria-label="main navigation" sx={{ width: "100%" }}>
            <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
              {navItems.map((item) => {
                const selected = isCurrentItem(item, currentPath);
                const subItems = item.subItems ?? [];
                return (
                  <Box
                    component="li"
                    key={`${item.path}|${item.label}`}
                    sx={{ borderBottom: "1px solid #ddd" }}
                  >
                    <Box
                      component={RouterLink}
                      to={item.path}
                      onClick={closeDrawer}
                      aria-current={ariaCurrent(item, currentPath)}
                      sx={{
                        ...linkBase,
                        p: "14px",
                        color: selected ? tokens.accentOrange : tokens.navDefault,
                        fontWeight: selected ? 700 : 400,
                      }}
                    >
                      {item.label}
                    </Box>
                    {subItems.length > 0 && renderDrawerSubItems(subItems)}
                  </Box>
                );
              })}
            </Box>
          </Box>
        </Drawer>
      )}
    </Box>
  );
}
