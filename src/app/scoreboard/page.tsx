import React from "react";
import { TeamScore } from "@/components/scoreboard/ScoreboardTable";
import ScoreboardClient from "@/components/scoreboard/ScoreboardClient";
import scoreboard2026Data from "@/lib/data/scoreboard.json";
import scoreboard2025Data from "@/lib/data/scoreboard-2025.json";
import { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Scoreboard | NUCPA",
  description: "Final Onsite Standings for NUCPA 2025 and 2026. Egypt's largest competitive programming arena.",
};

const ScoreboardPage = () => {
  const dataByYear = {
    "2025": scoreboard2025Data as TeamScore[],
    "2026": scoreboard2026Data as TeamScore[],
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow pt-24 pb-20 px-4 md:px-8 bg-white">
        <ScoreboardClient dataByYear={dataByYear} />
      </main>
      <Footer />
    </div>
  );
};

export default ScoreboardPage;
