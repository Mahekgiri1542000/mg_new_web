/** Website pictures in /work/ come in two sizes: the full one, and a 1000 px copy ending in -s for phones, menus and lists. Uploaded pictures are used as they are. */
const WORK = /^\/work\/(?!mg-true-backup)([a-z0-9-]+?)(?:-s)?\.(?:jpg|webp)$/;
export const big = (u = "") => u.replace(WORK, "/work/$1.webp");
export const small = (u = "") => u.replace(WORK, "/work/$1-s.webp");
/** Picture attributes that let the browser choose the right size. `sizes` is the width the picture takes on the page. */
export const pic = (u: string, sizes: string) => (WORK.test(u) ? { src: big(u), srcSet: `${small(u)} 1000w, ${big(u)} ${u.includes("guj-patolas") ? 1440 : 1920}w`, sizes } : { src: u });
