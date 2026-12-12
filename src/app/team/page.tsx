import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import TeamPageClient from "@/components/team/TeamPageClient";

export const metadata: Metadata = {
  title: "Team | NUCPA",
  description:
    "Meet the student leaders, problem setters, engineers, and organizing committees behind NUCPA at Nile University.",
};

export default function TeamPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow bg-dots-about">
        <TeamPageClient />
      </main>
      <Footer />
    </div>
  );
}
