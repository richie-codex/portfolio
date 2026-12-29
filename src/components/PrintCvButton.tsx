"use client";

// Print and PDF export button enabling interview-ready CV output from the About page
import { Printer } from "lucide-react";

export function PrintCvButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 rounded-md bg-[#F97316] px-4 py-2.5 text-sm font-semibold text-white transition duration-200 hover:bg-[#EA580C]"
    >
      <Printer className="h-4 w-4" />
      Print or Save CV as PDF
    </button>
  );
}
