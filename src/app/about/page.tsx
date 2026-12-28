import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { buttonClass } from "@/components/ui/Button";

export const metadata = {
  title: "About us",
  description: "A second-hand marketplace for students, with a thrift room behind it.",
};

const TEAM = [
  {
    name: "Saikrish Karthikeyan",
    role: "Sole Founder & CEO",
    bio: "Saikrish founded and runs UPCYCLE solo, overseeing intake, verification, and where it goes next.",
    image: "/team/saikrish.jpg",
    linkedin: "https://www.linkedin.com/in/saikrish-karthikeyan-074453400/",
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-10 pb-16 sm:px-6 lg:px-8">
        <h1 className="page-title">About UPCYCLE</h1>
        <div className="mt-4 max-w-2xl space-y-4 text-lg leading-relaxed text-ink">
          <p>
            Most of us own good things we never use. Selling them online usually means strangers,
            blurry photos and people who don&apos;t turn up.
          </p>
          <p>
            That&apos;s why there&apos;s a thrift room. Sellers drop their item off, we check it, and buyers can
            come and see it before they pay.
          </p>
        </div>

        <h2 className="mt-12 text-xl font-bold text-heading">Who runs it</h2>
        <ul className="mt-5 grid max-w-md gap-8">
          {TEAM.map((p) => (
            <li key={p.name}>
              <img src={p.image} alt={p.name} className="aspect-[4/3] w-full rounded-xl object-cover object-top" />
              <h3 className="mt-4 text-lg font-bold text-heading">{p.name}</h3>
              <p className="text-sm text-ink-muted">{p.role}</p>
              <p className="mt-2 leading-relaxed text-ink">{p.bio}</p>
              {p.linkedin && (
                <a href={p.linkedin} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm font-medium text-accent underline">
                  LinkedIn
                </a>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-wrap gap-3 border-t border-line pt-8">
          <Link href="/contact" className={buttonClass("primary")}>Visit the thrift room</Link>
          <Link href="/impact" className={buttonClass("outline")}>Why reuse matters</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
