import { availabilityLabel } from "@/lib/format";
import type { Availability } from "@/lib/types";

const styles: Record<Availability, string> = {
  Available: "bg-accent/15 text-accent",
  OutOfStock: "bg-lilac/15 text-lilac",
  ComingSoon: "bg-turquoise text-deep",
};

export function AvailabilityBadge({ availability, className = "" }: { availability: Availability; className?: string }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styles[availability]} ${className}`}>
      {availabilityLabel[availability]}
    </span>
  );
}
