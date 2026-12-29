import type { Metadata } from "next";
import type { ReactNode } from "react";

// radio/page.tsx is a Client Component, and those can't export metaD.
export const metadata: Metadata = {
  title: "Radio",
  description: "Current soundtracks of my life + my show :)",
};

export default function RadioLayout({ children }: { children: ReactNode }) {
  return children;
}
