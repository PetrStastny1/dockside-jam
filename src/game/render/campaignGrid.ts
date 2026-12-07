// The largest grid of the campaign (layout.ts `largestGrid`), read from the `grid` field of every level file at build
// time. The query makes a separate module that keeps only that field, so the levels themselves still load lazily.

import { largestGrid } from './layout.ts'

const grids = import.meta.glob<[number, number]>('../../content/ports/*/levels/*.json', { eager: true, query: '?grid&lang.json', import: 'grid' })

export const CAMPAIGN_GRID = largestGrid(Object.values(grids))
