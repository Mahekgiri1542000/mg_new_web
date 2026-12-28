import { Logo } from "@/components/site/A";
import { ThemeButton } from "@/components/site/Theme";
/** Frame for sign-in pages: the site's own header, borders and large footer word. */
export const Gate = ({ children }: { children: React.ReactNode }) => (
  <div className="pg gatep"><header className="top"><div className="bar"><a href="/" className="logo o m"><Logo />~/mahekgiri/admin</a><div><ThemeButton /><a href="/" className="nv f m dk">view site</a></div></div></header>
    <main>{children}</main><div className="wm" aria-hidden="true">{[..."mahekgiri"].map((c, i) => <span key={i}>{c}</span>)}</div></div>
);
