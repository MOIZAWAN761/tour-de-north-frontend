// // src/features/sos/components/SosStatusBadge.jsx

import { Badge } from "@/components/ui/badge";
import { SOS_STATUS_CONFIG } from "../config/sosConfig";
import { cn } from "@/lib/utils";

// export default function SosStatusBadge({ status, className }) {
//   const config = SOS_STATUS_CONFIG[status];

//   if (!config) return null;

//   return (
//     <Badge
//       variant="outline"
//       className={cn(
//         "font-semibold",
//         config.textColor,
//         "border-current",
//         className,
//       )}
//     >
//       <span className="mr-1">{config.icon}</span>
//       {config.label}
//     </Badge>
//   );
// }

export default function SosStatusBadge({ status, className }) {
  const config = SOS_STATUS_CONFIG[status];

  if (!config) return null;

  const Icon = config.icon; // get component

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-semibold",
        config.textColor,
        "border-current",
        className,
      )}
    >
      <span className="mr-1">{Icon && <Icon className="h-4 w-4" />}</span>
      {config.label}
    </Badge>
  );
}