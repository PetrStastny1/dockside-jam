// Daily tasks and the weekly challenge (BRIEF §7). Days are UTC days, weeks ISO weeks in UTC. A later date starts a
// clean set, an earlier one (clock turned back) adds nothing. Progress counts only when a win is saved.

import type { Content, DailyTaskId, Tier, WeeklyChallengeId } from '../../content/types.ts'
import { createChest } from './chests.ts'
import { applyGrant, grantOf, rewardGrant } from './grant.ts'
import { coinsAtPort, hasWonCampaignLevel, highestUnlockedPort, MAX_STARS } from './progress.ts'
import type { CompletedTask, Profile, Stars } from './types.ts'

const DAY_MS = 86_400_000

export const dayNumber = (ms: number): number => Math.floor(ms / DAY_MS)

/** `YYYY-MM-DD` of a UTC day number, used in `sourceId`s. */
export const utcDate = (day: number): string => new Date(day * DAY_MS).toISOString().slice(0, 10)

export interface IsoWeek {
  year: number
  week: number
  /** Day number of its Monday. */
  monday: number
}

export function isoWeek(day: number): IsoWeek {
  // Day 0 (1 January 1970) was a Thursday; Monday is 0 in this count.
  const monday = day - ((day + 3) % 7)
  const thursday = monday + 3
  const year = new Date(thursday * DAY_MS).getUTCFullYear()
  const firstOfYear = dayNumber(Date.UTC(year, 0, 1))
  return { year, week: Math.floor((thursday - firstOfYear) / 7) + 1, monday }
}

export const isoWeekId = ({ year, week }: IsoWeek): string => `${year}-W${String(week).padStart(2, '0')}`

/** One step of Marsaglia's xorshift32 (13, 17, 5) on a uint32 seed; a zero seed is replaced by 1. */
export function xorshift32(seed: number): number {
  let x = seed >>> 0 || 1
  x ^= x << 13
  x ^= x >>> 17
  x ^= x << 5
  return x >>> 0
}

export function dailyTaskOf(content: Content, day: number, slotIndex: number): { id: DailyTaskId; target: number } {
  const { seed, dayMultiplier, slots } = content.economy.dailyTasks
  const tasks = slots[slotIndex].tasks
  return tasks[xorshift32(seed + day * dayMultiplier + slotIndex) % tasks.length]
}

export function weeklyChallengeOf(content: Content, week: IsoWeek): { id: WeeklyChallengeId; target: number } {
  const { seed, weekMultiplier, challenges } = content.economy.weekly
  return challenges[xorshift32(seed + week.week * weekMultiplier + week.year) % challenges.length]
}

/** A win as the tasks see it. */
export interface TaskWin {
  level: string
  stars: Stars
  boostersUsed: number
  tier: Tier
  cars: number
  ferries: number
}

const isHardOrFinal = (tier: Tier) => tier === 'hard' || tier === 'final'

function dailyIncrement(task: DailyTaskId, win: TaskWin, profile: Profile): number {
  switch (task) {
    case 'winDistinctLevels':
      return profile.dailyTasks.wonLevels.includes(win.level) ? 0 : 1
    case 'boardCars':
      return win.cars
    case 'sendFerries':
      return win.ferries
    case 'winWithoutBooster':
      return win.boostersUsed === 0 ? 1 : 0
    case 'earnStars':
      return win.stars
    case 'threeStarLevel':
      return win.stars === MAX_STARS ? 1 : 0
    case 'winHardOrFinal':
      return isHardOrFinal(win.tier) ? 1 : 0
    case 'winLevels':
      return 1
    case 'winInARow':
      // Progress is the longest run of the day, set after the run grows.
      return 0
  }
}

function weeklyIncrement(challenge: WeeklyChallengeId, win: TaskWin): number {
  switch (challenge) {
    case 'winLevels':
      return 1
    case 'earnStars':
      return win.stars
    case 'sendFerries':
      return win.ferries
    case 'winHardOrFinal':
      return isHardOrFinal(win.tier) ? 1 : 0
    case 'completeDailyTasks':
      return 0
  }
}

/** The streak broke: "win levels in a row" starts again. */
export function breakDailyRun(profile: Profile): void {
  profile.dailyTasks.run = 0
}

/**
 * Counts a win for the daily tasks and the weekly challenge, pays finished tasks (`task:<date>:<slot>`) and creates
 * the weekly chest. `unlocked` is taken before the win, so the win that unlocks a feature does not count for it.
 * Coins use F of `portIndex`, the furthest unlocked port when the reward is created.
 */
export function countWinForTasks(
  profile: Profile,
  content: Content,
  win: TaskWin,
  now: number,
  unlocked: { daily: boolean; weekly: boolean },
  portIndex: number,
): { tasksCompleted: CompletedTask[]; weeklyCompleted: WeeklyChallengeId | null } {
  const { economy } = content
  const day = dayNumber(now)
  const tasksCompleted: CompletedTask[] = []
  let dailyCompletions = 0

  if (unlocked.daily) {
    const state = profile.dailyTasks
    if (state.day === null || day > state.day) {
      const slots = economy.dailyTasks.slots.length
      profile.dailyTasks = { day, progress: Array(slots).fill(0), paid: Array(slots).fill(false), wonLevels: [], run: 0 }
    }
    if (day === profile.dailyTasks.day) {
      const daily = profile.dailyTasks
      daily.run += 1
      economy.dailyTasks.slots.forEach((slot, index) => {
        const task = dailyTaskOf(content, day, index)
        const reached = task.id === 'winInARow' ? daily.run : daily.progress[index] + dailyIncrement(task.id, win, profile)
        daily.progress[index] = Math.min(task.target, Math.max(daily.progress[index], reached))
        if (daily.paid[index] || daily.progress[index] < task.target) return
        daily.paid[index] = true
        const coins = coinsAtPort(economy, slot.coinsF, portIndex)
        applyGrant(profile, grantOf({ coins }), `task:${utcDate(day)}:${slot.id}`)
        tasksCompleted.push({ slot: slot.id, task: task.id, coins })
        dailyCompletions++
      })
      if (!daily.wonLevels.includes(win.level)) daily.wonLevels.push(win.level)
    }
  }

  let weeklyCompleted: WeeklyChallengeId | null = null
  if (unlocked.weekly) {
    const week = isoWeek(day)
    if (profile.weekly.weekStart === null || week.monday > profile.weekly.weekStart) {
      profile.weekly = { weekStart: week.monday, progress: 0, done: false }
    }
    if (week.monday === profile.weekly.weekStart && !profile.weekly.done) {
      const challenge = weeklyChallengeOf(content, week)
      const increment = challenge.id === 'completeDailyTasks' ? dailyCompletions : weeklyIncrement(challenge.id, win)
      profile.weekly.progress = Math.min(challenge.target, profile.weekly.progress + increment)
      if (profile.weekly.progress >= challenge.target) {
        profile.weekly.done = true
        weeklyCompleted = challenge.id
        createChest(profile, {
          sourceId: `weekly:${isoWeekId(week)}`,
          kind: 'weekly',
          grant: rewardGrant(economy, [economy.chests.weekly.reward], portIndex),
        })
      }
    }
  }
  return { tasksCompleted, weeklyCompleted }
}

export interface DailyTaskView {
  slot: string
  task: DailyTaskId
  target: number
  progress: number
  paid: boolean
  coins: number
}

/** Today's three tasks with progress, or `null` before the feature unlocks. */
export function dailyTasksView(profile: Profile, content: Content, now: number): DailyTaskView[] | null {
  const { economy } = content
  if (!hasWonCampaignLevel(profile, content, economy.unlockAtLevel.dailyTasks)) return null
  const day = dayNumber(now)
  const state = profile.dailyTasks.day === day ? profile.dailyTasks : null
  const portIndex = highestUnlockedPort(profile, content).index
  return economy.dailyTasks.slots.map((slot, index) => {
    const task = dailyTaskOf(content, day, index)
    return {
      slot: slot.id,
      task: task.id,
      target: task.target,
      progress: state?.progress[index] ?? 0,
      paid: state?.paid[index] ?? false,
      coins: coinsAtPort(economy, slot.coinsF, portIndex),
    }
  })
}

export interface WeeklyView {
  challenge: WeeklyChallengeId
  target: number
  progress: number
  done: boolean
  /** Days left in this ISO week, today included (7 on Monday, 1 on Sunday). */
  daysLeft: number
}

/** This week's challenge with progress, or `null` before the feature unlocks. */
export function weeklyView(profile: Profile, content: Content, now: number): WeeklyView | null {
  if (!hasWonCampaignLevel(profile, content, content.economy.unlockAtLevel.weekly)) return null
  const day = dayNumber(now)
  const week = isoWeek(day)
  const challenge = weeklyChallengeOf(content, week)
  const state = profile.weekly.weekStart === week.monday ? profile.weekly : null
  return {
    challenge: challenge.id,
    target: challenge.target,
    progress: state?.progress ?? 0,
    done: state?.done ?? false,
    daysLeft: week.monday + 7 - day,
  }
}
