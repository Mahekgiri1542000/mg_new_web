import { Mark } from "@/components/site/A";
import { ThemeButton } from "@/components/site/Theme";
/** Frame for sign-in pages: the website's own header, colours and type. */
export const Gate = ({ children }: { children: React.ReactNode }) => (
  <div className="pg gatep"><header><a href="/" className="alogo"><Mark />Mahekgiri<small>admin</small></a><div><ThemeButton /><a href="/" className="ab1">View site</a></div></header><main>{children}</main></div>
);
