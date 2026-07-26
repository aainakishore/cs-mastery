import { AnimatePresence, motion } from 'framer-motion'
import type { RewardNotice } from '../lib/rewards'

export function RewardToast({ reward, onDone }: { reward: RewardNotice | null; onDone: () => void }) {
  if (!reward) return null
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        onAnimationComplete={() => window.setTimeout(onDone, 2800)}
        className="fixed left-1/2 top-4 z-50 w-[min(92vw,360px)] -translate-x-1/2 rounded-2xl border border-amber-400/50 bg-slate-950/95 p-4 shadow-2xl"
      >
        <div className="flex items-center gap-3">
          <div className="text-3xl">{reward.icon}</div>
          <div className="min-w-0">
            <p className="text-sm font-black text-white">{reward.title}</p>
            <p className="text-xs text-slate-300">{reward.message}</p>
            {reward.xp ? <p className="mt-1 text-xs font-bold text-amber-300">+{reward.xp} XP</p> : null}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
