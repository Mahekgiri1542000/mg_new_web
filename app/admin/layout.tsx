import type { Metadata } from "next";
import { ThemeBoot } from "@/components/admin/Nav";
import "./admin.css";
export const metadata: Metadata = { title: "Admin | Mahek Giri", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default function Layout({ children }: { children: React.ReactNode }) { return <><ThemeBoot />{children}</>; }
