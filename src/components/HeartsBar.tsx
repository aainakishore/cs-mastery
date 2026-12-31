import { Heart } from 'lucide-react'
import { useHearts } from '../state/HeartsContext'

export function HeartsBar() {
  const { count } = useHearts()

  return (
    <div className="app-hearts" role="img" aria-label={`${count} of 5 hearts`}>
      <span className="app-hearts__full" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Heart
            key={i}
            size={18}
            className={i < count ? 'text-red-500 fill-red-500' : 'text-slate-600'}
          />
        ))}
      </span>
      <span className="app-hearts__compact" aria-hidden="true">
        <Heart size={16} className="text-red-500 fill-red-500" /> {count}
      </span>
    </div>
  )
}

