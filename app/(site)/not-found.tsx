import { A } from "@/components/site/A";
export default function NotFound() {
  return <section><div className="ah"><h1 className="h1">404: this page moved out.</h1></div><div className="intro"><p>The address may have changed, or the page was removed. Start from the home page, or tell me what you were looking for.</p><div className="cta"><A className="f b" href="/">Go to the home page</A><A className="o b ln" href="/contact/">Contact me</A></div></div></section>;
}
