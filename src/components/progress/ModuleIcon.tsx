import {
  Coffee,
  Boxes,
  Library,
  Sparkles,
  ShieldAlert,
  Cpu,
  Binary,
  HardDrive,
  Wrench,
  Award,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  Coffee,
  Boxes,
  Library,
  Sparkles,
  ShieldAlert,
  Cpu,
  Binary,
  HardDrive,
  Wrench,
  Award,
};

export function ModuleIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = MAP[name] ?? Coffee;
  return <Icon className={className} />;
}
