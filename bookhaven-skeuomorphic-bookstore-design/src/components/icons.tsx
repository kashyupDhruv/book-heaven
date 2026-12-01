import {
  Atom, BookMarked, Brain, Briefcase, Compass, Eye, Feather, GraduationCap, Heart, Landmark, Rocket, Sparkles, Sprout, Terminal, Trophy,
} from "lucide-react";
import type { LucideProps } from "lucide-react";
import type { ComponentType } from "react";

export const ICONS: Record<string, ComponentType<LucideProps>> = {
  Feather, Compass, Atom, Terminal, Briefcase, Sprout, Brain, Landmark, Sparkles, Heart, Eye, GraduationCap, Rocket, Trophy, BookMarked,
};

export const ICON_KEYS = Object.keys(ICONS);

export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const I = ICONS[name] ?? BookMarked;
  return <I {...props} />;
}
