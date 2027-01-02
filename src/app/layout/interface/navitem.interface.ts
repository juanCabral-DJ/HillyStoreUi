/** Un grupo desplegable del menú del panel */
export interface AdminNavGroup {
  label: string;
  icon: string;
  items: AdminNavItem[];
}

export interface AdminNavItem {
  label: string;
  routerLink: string;
}
