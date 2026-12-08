// The colour of a ferry or its Schedule row: the custom property `--patch` from the token `--car-<id>` (BRIEF §9).
// Colours are told apart by the colour alone; no symbol or shape accompanies them (BRIEF v1.4).

import type { ColorId } from '../../content/types.ts'

export const patchStyle = (color: ColorId): string => `--patch: var(--car-${color.toLowerCase()})`
