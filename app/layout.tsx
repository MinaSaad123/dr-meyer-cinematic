import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title:"د. ماير أشرف | حركة أفضل، حياة أفضل",description:"العلاج الطبيعي والتأهيل الحركي مع د. ماير أشرف. تعرف على الخدمات وشارك تجربتك وتواصل للحجز."};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl"><body>{children}</body></html>}