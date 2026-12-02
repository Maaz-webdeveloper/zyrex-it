"use client";

import { usePathname } from "next/navigation";
import SmoothScroll from "@/components/SmoothScroll";
import Navbar from "@/components/Navbar";
import { ReactNode } from "react";

export default function RootLayoutClient({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isEmbed = pathname?.startsWith("/embed/");

  return (
    <>
      {!isEmbed && <SmoothScroll />}
      {!isEmbed && <Navbar />}
      {children}
    </>
  );
}