// import { useTheme } from '@/hooks/useTheme'
// import { Button } from '@/components/ui/button'
// import {
//   Tooltip,
//   TooltipContent,
//   TooltipTrigger,
// } from '@/components/ui/tooltip'

// /**
//  * ThemeToggle
//  *
//  * Single icon button. Icon shows what WILL happen on click:
//  *   Dark mode active  → show ☀️  (click to go light)
//  *   Light mode active → show 🌙  (click to go dark)
//  *
//  * Uses shadcn Button + Tooltip.
//  * TooltipProvider must wrap TopNav (already done there).
//  */
// export default function ThemeToggle() {
//   const { isDark, toggleTheme } = useTheme()

//   return (
//     <Tooltip>
//       <TooltipTrigger asChild>
//         <Button
//           variant="ghost"
//           size="icon"
//           onClick={toggleTheme}
//           aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
//           className="h-9 w-9 rounded-[10px] border border-border text-base transition-all duration-150"
//         >
//           {/* Show sun when dark (click → go light), moon when light (click → go dark) */}
//           <span
//             className="transition-all duration-300"
//             style={{ filter: isDark ? 'none' : 'grayscale(0)' }}
//           >
//             {isDark ? '☀️' : '🌙'}
//           </span>
//         </Button>
//       </TooltipTrigger>
//       <TooltipContent>
//         {isDark ? 'Switch to light mode' : 'Switch to dark mode'}
//       </TooltipContent>
//     </Tooltip>
//   )
// }

import { useTheme } from "@/hooks/useTheme";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * ThemeToggle
 *
 * Single icon button. Icon shows what WILL happen on click:
 *   Dark mode active  → show ☀️  (click to go light)
 *   Light mode active → show 🌙  (click to go dark)
 *
 * TooltipProvider is NOT here — it lives in App.jsx at root level.
 * This means ThemeToggle works anywhere in the tree including
 * inside Sheet/Dialog portals which render outside the component tree.
 */
export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          className="h-9 w-9 rounded-[10px] border border-border text-base transition-all duration-150"
        >
          {isDark ? "☀️" : "🌙"}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {isDark ? "Switch to light mode" : "Switch to dark mode"}
      </TooltipContent>
    </Tooltip>
  );
}