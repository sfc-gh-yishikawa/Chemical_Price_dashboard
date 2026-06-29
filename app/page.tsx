"use client";

import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import { MarginCommand } from "@/components/pages/margin-command";
import { PricingDesk } from "@/components/pages/pricing-desk";
import { DataScience } from "@/components/pages/data-science";
import { MarketIntelligence } from "@/components/pages/market-intelligence";
import { AskCortex } from "@/components/pages/ask-cortex";
import { MarketData } from "@/components/pages/market-data";
import { PricingOptimizer } from "@/components/pages/pricing-optimizer";

export default function Home() {
  const [activePage, setActivePage] = useState("margin-command");

  const renderPage = () => {
    switch (activePage) {
      case "margin-command": return <MarginCommand />;
      case "pricing-desk": return <PricingDesk />;
      case "data-science": return <DataScience />;
      case "market-intelligence": return <MarketIntelligence />;
      case "ask-cortex": return <AskCortex />;
      case "market-data": return <MarketData />;
      case "pricing-optimizer": return <PricingOptimizer />;
      default: return <MarginCommand />;
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main style={{ flex: 1, padding: "1.5rem", overflow: "auto" }}>
        {renderPage()}
      </main>
    </div>
  );
}
