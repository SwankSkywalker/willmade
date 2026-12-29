import React from "react";
import HeroSection from "@/components/HeroSection";

export default function Home() {
  return (
    <>
      {/* Hero section outside the container so it can span full w/h */}
      {/*<HeroSection />*/}

      {/* Main container for rest of page */}
      <div className="container max-w-4xl py-6 lg:py-10">
        <div className="grid h-svh">
          <h1 className="mx-auto place-content-center p-1 text-6xl font-bold italic">
            Salut!
          </h1>
          <p className="mx-auto h-0 content-center p-4">
            Welcome to my little corner of the internet
            < br/>A smorgasbord of creativity, curiosity, and chaos.
          </p>
        </div>
      </div>
    </>
  );
}
