//

// src/layout/main/MainLayout.jsx
import { Outlet } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import TopNav from "@/components/shared/TopNav";
import PageTransition from "@/styles/animations/PageTransition";

/**
 * MainLayout
 *
 * Structure:
 *   ┌─────────────────────────────┐
 *   │         TopNav (60px)       │  ← fixed height
 *   ├─────────────────────────────┤
 *   │                             │
 *   │     <Outlet /> (scrollable) │  ← overflow-y-auto takes remaining height
 *   │                             │
 *   └─────────────────────────────┘
 *
 * WHY not ScrollArea here:
 * shadcn ScrollArea uses an inner div with position:absolute to measure height.
 * When ScrollArea itself has flex-1 (no explicit px height), that inner div
 * measures 0 and the scrollbar never appears.
 *
 * Solution: use plain overflow-y-auto on a div that has min-h-0.
 * min-h-0 is required in flex children to allow shrinking below content size,
 * which lets the browser correctly calculate the scroll height.
 *
 * Pages that want ScrollArea's styled scrollbar can wrap their OWN content
 * in <ScrollArea className="h-full"> — the h-full will resolve correctly
 * because the parent (this div) now has a real bounded height.
 */
export default function MainLayout() {
  return (
    <div className="flex flex-col h-screen bg-theme overflow-hidden">
      {/* ── Fixed top nav ── */}
      <TopNav />

      {/* ── Scrollable content area ──
          flex-1       → takes all remaining vertical space after TopNav
          min-h-0      → allows flex child to shrink (REQUIRED for scroll to work)
          overflow-y-auto → native scroll, always works regardless of child height
      ── */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <AnimatePresence mode="wait">
          <PageTransition>
            <div className="px-4 py-4 sm:px-6 sm:py-5 h-full">
              <Outlet />
            </div>
          </PageTransition>
        </AnimatePresence>
      </div>
    </div>
  );
}