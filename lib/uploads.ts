import path from "node:path";
/** Set UPLOADS_DIR to a folder outside the app when the host replaces the app folder on each deploy. */
export const UPLOADS = path.resolve(/* turbopackIgnore: true */ process.env.UPLOADS_DIR || path.join(process.cwd(), "data", "uploads"));
