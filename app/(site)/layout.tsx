import { allLive, getSettings } from "@/lib/content";
import { Shell } from "@/components/site/Shell";

const THEME = `(function(){var d=document.documentElement,s;try{s=localStorage.getItem("mg-theme")}catch(e){}s=s||(d.dataset.mode==="auto"?(matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):d.dataset.mode);d.classList.remove("dark","light");d.classList.add(s==="light"?"light":"dark")})()`;
export default async function Layout({ children }: { children: React.ReactNode }) {
  const [s, every] = await Promise.all([getSettings(), allLive()]);
  return <><script dangerouslySetInnerHTML={{ __html: THEME }} /><Shell s={s} every={every}>{children}</Shell></>;
}
