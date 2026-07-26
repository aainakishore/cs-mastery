export const REWARD_EVENT_NAME = 'csm:reward'

export interface RewardNotice {
  icon: string
  title: string
  message: string
  xp?: number
}

function emitReward(reward: RewardNotice): void {
  window.dispatchEvent(new CustomEvent<RewardNotice>(REWARD_EVENT_NAME, { detail: reward }))
}

export function showRewardNotice(reward: RewardNotice): void {
  emitReward(reward)
}

export function showRewardBurst(reward: RewardNotice): void {
  emitReward(reward)
}
