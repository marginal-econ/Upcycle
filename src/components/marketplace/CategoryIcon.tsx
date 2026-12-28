import React from "react";
import {
  Backpack, Bike, BookMarked, BookOpen, Calculator, Dices, FlaskConical, LampDesk, Laptop, Music, Package, Shirt, Volleyball,
} from "lucide-react";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Backpack, Bike, BookMarked, BookOpen, Calculator, Dices, FlaskConical, LampDesk, Laptop, Music, Package, Shirt, Volleyball,
};

export function CategoryIcon({ name, className }: { name?: string | null; className?: string }) {
  const Icon = ICONS[name || "Package"] || Package;
  return <Icon className={className} />;
}
