export interface NavItem {
  href: string;
  label: string;
  /** Not built yet: shown with a "soon" marker. */
  soon?: boolean;
}

export const navItems: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/colors", label: "My Colors" },
  { href: "/groups", label: "My Groups" },
  { href: "/discover", label: "Discover", soon: true },
  { href: "/museum", label: "The Museum", soon: true },
];
