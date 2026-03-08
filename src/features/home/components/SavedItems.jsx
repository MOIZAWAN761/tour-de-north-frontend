import { useNavigate } from 'react-router-dom'
import Skeleton from '@/components/shared/Skeleton'
import EmptyState from '@/components/shared/EmptyState'
import { FadeIn, StaggerContainer, StaggerItem } from '@/styles/animations/PageTransition'
import { cn } from '@/lib/utils'

/**
 * SavedItems
 *
 * 2-column grid showing saved places and jeeps.
 * Max 4 items (2 places + 2 jeeps) — "View all" navigates to saved page.
 *
 * Props:
 *   savedPlaces — array from useHomeData().savedPlaces
 *   savedJeeps  — array from useHomeData().savedJeeps
 *   isLoading   — show skeletons
 */

const TYPE_CONFIG = {
  place: { icon: '📍', bg: 'bg-blue-50 dark:bg-blue-950/40',   label: 'Place' },
  hotel: { icon: '🏨', bg: 'bg-primary/8',                      label: 'Hotel' },
  jeep:  { icon: '🚙', bg: 'bg-amber-50 dark:bg-amber-950/40',  label: 'Jeep'  },
}

export default function SavedItems({ savedPlaces = [], savedJeeps = [], isLoading = false }) {
  const navigate = useNavigate()

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} variant="card" className="h-14 rounded-xl" />
        ))}
      </div>
    )
  }

  // Combine places and jeeps — max 4 items total
  const combined = [
    ...savedPlaces.slice(0, 2).map((p) => ({ ...p, _type: 'place' })),
    ...savedJeeps.slice(0, 2).map((j) => ({ ...j, _type: 'jeep' })),
  ].slice(0, 4)

  if (!combined.length) {
    return (
      <EmptyState
        icon="📌"
        title="No saved items"
        description="Save places and jeeps to find them here."
        size="sm"
      />
    )
  }

  return (
    <FadeIn>
      <StaggerContainer className="grid grid-cols-2 gap-2" staggerDelay={0.05}>
        {combined.map((item) => {
          const config = TYPE_CONFIG[item._type] ?? TYPE_CONFIG.place
          const path   = item._type === 'jeep'
            ? `/jeeps/${item._id}`
            : `/places/${item._id}`

          return (
            <StaggerItem key={`${item._type}-${item._id}`}>
              <button
                onClick={() => navigate(path)}
                className={cn(
                  'w-full flex items-center gap-2.5 p-2.5 rounded-xl text-left',
                  'bg-card border border-border',
                  'hover:bg-accent hover:border-border/80 transition-all duration-150',
                  'cursor-pointer group',
                )}
              >
                {/* Icon */}
                <div className={cn(
                  'w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0',
                  config.bg,
                )}>
                  {config.icon}
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[11px] text-foreground truncate leading-tight">
                    {item.name ?? item.jeepName ?? 'Unnamed'}
                  </p>
                  <p className="text-[9px] text-muted-foreground mt-0.5">
                    {config.label}
                  </p>
                </div>
              </button>
            </StaggerItem>
          )
        })}
      </StaggerContainer>
    </FadeIn>
  )
}