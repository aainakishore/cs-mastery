import { AnimatePresence, motion } from 'framer-motion'
import type { RewardNotice } from '../lib/rewards'

export function RewardBurst({ reward, onDone }: { reward: RewardNotice | null; onDone: () => void }) {
  if (!reward?.xp) return null
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [0.7, 1.05, 1, 1.15] }}
        transition={{ duration: 1.4 }}
        onAnimationComplete={onDone}
        className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
      >
        <div className="rounded-full border border-amber-300/50 bg-amber-500/20 px-8 py-5 text-center shadow-2xl backdrop-blur">
          <div className="text-5xl">{reward.icon}</div>
          <div className="mt-2 text-2xl font-black text-amber-100">+{reward.xp} XP</div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
