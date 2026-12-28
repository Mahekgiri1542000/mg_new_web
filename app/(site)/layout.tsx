import { allLive, getSettings } from "@/lib/content";
import { Shell } from "@/components/site/Shell";

const THEME = `try{if(localStorage.getItem("mg-theme")==="light"){var c=document.documentElement.classList;c.remove("dark");c.add("light")}}catch(e){}`;
export default async function Layout({ children }: { children: React.ReactNode }) {
  const [s, every] = await Promise.all([getSettings(), allLive()]);
  return <><script dangerouslySetInnerHTML={{ __html: THEME }} /><Shell s={s} every={every}>{children}</Shell></>;
}
