export const ROLES = {
  super_admin: { name: "Super admin", note: "Everything, including people, security and the activity log." },
  admin: { name: "Admin", note: "All content, menus, leads, redirects and site settings." },
  editor: { name: "Editor", note: "Write, edit and publish all content. Manage media." },
  author: { name: "Author", note: "Write own blog posts as drafts. An editor publishes them." },
} as const;
export type Role = keyof typeof ROLES;

/** Usernames are lower case and never look like an email, so the two cannot be confused. */
export const cleanUsername = (v: unknown) => String(v ?? "").trim().toLowerCase();
export const usernameOk = (v: string) => /^[a-z0-9][a-z0-9._-]{2,29}$/.test(v);

/** People who can change the whole site have to use two-step sign-in. */
export const needsTwoStep = (role: Role) => role === "super_admin" || role === "admin";

const LEVEL = {
  write: ["super_admin", "admin", "editor", "author"],
  media: ["super_admin", "admin", "editor", "author"],
  publish: ["super_admin", "admin", "editor"],
  menus: ["super_admin", "admin"],
  leads: ["super_admin", "admin"],
  redirects: ["super_admin", "admin"],
  settings: ["super_admin", "admin"],
  users: ["super_admin"],
  audit: ["super_admin"],
} satisfies Record<string, Role[]>;
export type Permission = keyof typeof LEVEL;
export const can = (role: Role, p: Permission) => (LEVEL[p] as Role[]).includes(role);
