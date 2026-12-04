// Daily tasks and the weekly challenge (BRIEF §7, §10). Both are opened from their badge on the home screen and their
// cross returns there.

import type { Shell } from '../app/shell.ts'
import { coinSvg } from '../game/render/icons.ts'
import { rewardGrant } from '../game/meta/grant.ts'
import { highestUnlockedPort } from '../game/meta/progress.ts'
import { dailyTasksView, dayNumber, weeklyView } from '../game/meta/tasks.ts'
import { shellIcon } from './icons.ts'
import { grantItems } from './rewards.ts'

const DAY_MS = 86_400_000
const MINUTE_MS = 60_000

/** Hours and minutes until the next UTC midnight, when the tasks change. */
export function untilUtcMidnight(now: number): { hours: number; minutes: number } {
  const minutes = Math.ceil(((dayNumber(now) + 1) * DAY_MS - now) / MINUTE_MS)
  return { hours: Math.floor(minutes / 60), minutes: minutes % 60 }
}

const progressBar = (progress: number, target: number) =>
  `<span class="bar" role="presentation"><span class="bar-fill" style="width: ${(100 * progress) / target}%"></span></span>`

export function openDailyTasksWindow(shell: Shell): void {
  const { t, session, content } = shell
  const win = shell.open({
    name: 'daily',
    title: () => t('shell.daily.title'),
    render(body) {
      const tasks = dailyTasksView(session.profile, content, session.now()) ?? []
      body.innerHTML = `<ul class="task-list">${tasks
        .map(
          (task) => `<li class="task" data-paid="${task.paid}">
            <span class="task-text">${t(`shell.meta.dailyTasks.${task.task}`, { count: task.target })}</span>
            ${progressBar(task.progress, task.target)}
            <span class="task-progress">${t('shell.common.progress', { progress: task.progress, target: task.target })}</span>
            <span class="task-coins">${coinSvg()}${task.coins}</span>
            <span class="task-paid">${task.paid ? `${shellIcon('check')}${t('shell.daily.paid')}` : t('shell.daily.autoPay')}</span>
          </li>`,
        )
        .join('')}</ul>
        <p class="window-text">${t('shell.daily.resets', untilUtcMidnight(session.now()))}</p>`
    },
    onClose: () => win.close(),
    onHome: () => shell.goHome(),
  })
}

export function openWeeklyWindow(shell: Shell): void {
  const { t, session, content } = shell
  const win = shell.open({
    name: 'weekly',
    title: () => t('shell.weekly.title'),
    render(body) {
      const weekly = weeklyView(session.profile, content, session.now())
      if (!weekly) return
      const chest = rewardGrant(content.economy, [content.economy.chests.weekly.reward], highestUnlockedPort(session.profile, content).index)
      body.innerHTML = `<p class="task-text">${t(`shell.meta.weekly.${weekly.challenge}`, { count: weekly.target })}</p>
        ${progressBar(weekly.progress, weekly.target)}
        <p class="task-progress">${t('shell.common.progress', { progress: weekly.progress, target: weekly.target })}</p>
        <p class="window-text">${weekly.done ? t('shell.weekly.done') : t('shell.weekly.daysLeft', { count: weekly.daysLeft })}</p>
        <h3 class="section-title">${shellIcon('chest')}${t('shell.meta.chests.weekly')}</h3>
        <ul class="rewards">${grantItems(shell, chest).join('')}</ul>`
    },
    onClose: () => win.close(),
    onHome: () => shell.goHome(),
  })
}
