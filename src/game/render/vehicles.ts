// Vehicle bodies seen from above, front up (BRIEF §9 "Typy vozidel"). The body takes the patch colour through
// `--body`; glass, wheels and type details stay neutral. Every type fills the same cell, so the arrow, the symbol and
// the ×2 mark sit in the same place on all of them.

import type { VehicleTypeId } from '../../content/types.ts'

const WHEELS_SHORT =
  '<g fill="var(--vehicle-wheel)"><rect x="6.5" y="8" width="3.5" height="7" rx="1.2"/><rect x="30" y="8" width="3.5" height="7" rx="1.2"/><rect x="6.5" y="25" width="3.5" height="7" rx="1.2"/><rect x="30" y="25" width="3.5" height="7" rx="1.2"/></g>'
const WHEELS_LONG =
  '<g fill="var(--vehicle-wheel)"><rect x="6" y="6" width="3.5" height="7" rx="1.2"/><rect x="30.5" y="6" width="3.5" height="7" rx="1.2"/><rect x="6" y="28" width="3.5" height="7" rx="1.2"/><rect x="30.5" y="28" width="3.5" height="7" rx="1.2"/></g>'
const BODY = 'fill="var(--body)" stroke="var(--vehicle-outline)" stroke-width="1.5"'
const GLASS = 'fill="var(--vehicle-glass)"'
const DETAIL = 'fill="none" stroke="var(--vehicle-detail)" stroke-width="1.5"'

const BODIES: Record<VehicleTypeId, string> = {
  car: `${WHEELS_SHORT}<rect x="9" y="3.5" width="22" height="33" rx="8" ${BODY}/><rect x="12" y="10" width="16" height="6.5" rx="2" ${GLASS}/><rect x="12.5" y="26" width="15" height="5" rx="2" ${GLASS}/>`,
  caravan: `${WHEELS_SHORT}<rect x="8.5" y="3" width="23" height="34" rx="5" ${BODY}/><rect x="11.5" y="6" width="17" height="5.5" rx="2" ${GLASS}/><rect x="15" y="17" width="10" height="9" rx="1.5" ${GLASS}/><path d="M15 21.5h10" ${DETAIL}/>`,
  van: `${WHEELS_LONG}<rect x="8" y="2" width="24" height="36" rx="5" ${BODY}/><rect x="11" y="5" width="18" height="6" rx="2" ${GLASS}/><path d="M11 16h18M11 34h18" ${DETAIL}/>`,
  bus: `${WHEELS_LONG}<rect x="8" y="1" width="24" height="38" rx="4" ${BODY}/><rect x="11" y="3" width="18" height="5" rx="1.5" ${GLASS}/><g ${GLASS}><rect x="9.5" y="11" width="3" height="5" rx="1"/><rect x="9.5" y="18" width="3" height="5" rx="1"/><rect x="9.5" y="25" width="3" height="5" rx="1"/><rect x="27.5" y="11" width="3" height="5" rx="1"/><rect x="27.5" y="18" width="3" height="5" rx="1"/><rect x="27.5" y="25" width="3" height="5" rx="1"/></g>`,
  truck: `${WHEELS_LONG}<rect x="9.5" y="1" width="21" height="11" rx="3.5" ${BODY}/><rect x="12" y="3" width="16" height="4.5" rx="1.5" ${GLASS}/><rect x="17.5" y="12" width="5" height="2.5" fill="var(--vehicle-wheel)"/><rect x="8" y="14.5" width="24" height="24.5" rx="2" ${BODY}/><path d="M11 20h18M11 26h18M11 32h18" ${DETAIL}/>`,
}

export const vehicleSvg = (type: VehicleTypeId): string =>
  `<svg class="vehicle-body" viewBox="0 0 40 40" aria-hidden="true">${BODIES[type]}</svg>`
