import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16">
        <EmptyState
          title="We can't find that page"
          description="The item may have been sold or taken down, or the link might be wrong."
          actionLabel="Browse what's available"
          actionHref="/marketplace"
        />
      </main>
      <Footer />
    </div>
  );
}
