// Collections (BRIEF §7 "Sbírky"): stamps of the logbook, ferry skins with their gold variants, vehicle types.
// Hidden fleet skins (the Gold Line of the starter offer) are never offered.

import type { Content, FleetSkin, Port, VehicleTypeId } from '../../content/types.ts'
import { applyGrant, grantOf } from './grant.ts'
import { campaignPort, coinsAtPort, MAX_STARS, portStars, portWins } from './progress.ts'
import type { Profile, PurchaseOutcome } from './types.ts'

export interface PortCollectionAwards {
  stamp: boolean
  goldStampCoins: number | null
  vehiclesUnlocked: VehicleTypeId[]
  skinsUnlocked: string[]
}

/**
 * Awards what a win in the port earned: the port skin at its star threshold, the stamp after every level is won,
 * the gold stamp with its coins when every star is earned, and vehicle types by number of stamps.
 */
export function awardPortCollections(profile: Profile, content: Content, portId: string): PortCollectionAwards {
  const { economy } = content
  const { port, index } = campaignPort(content, portId)
  const awards: PortCollectionAwards = { stamp: false, goldStampCoins: null, vehiclesUnlocked: [], skinsUnlocked: [] }
  const stars = portStars(profile, content, portId)

  const skin = port.ferrySkin.id
  if (stars >= economy.skins.portSkin.starsInPort && !profile.skins.includes(skin)) {
    applyGrant(profile, grantOf({ skins: [skin] }), `skin:${skin}`)
    awards.skinsUnlocked.push(skin)
  }

  if (!profile.stamps.includes(portId) && portWins(profile, content, portId) === content.levelsPerPort) {
    profile.stamps.push(portId)
    awards.stamp = true
  }

  if (!profile.goldStamps.includes(portId) && stars === content.levelsPerPort * MAX_STARS) {
    profile.goldStamps.push(portId)
    const coins = coinsAtPort(economy, economy.goldStamp.coinsF, index)
    applyGrant(profile, grantOf({ coins }), `stamp:gold:${portId}`)
    awards.goldStampCoins = coins
  }

  for (const vehicle of economy.vehicles) {
    if (vehicle.stamps === 0 || profile.stamps.length < vehicle.stamps) continue
    if (applyGrant(profile, grantOf({ vehicles: [vehicle.id] }), `vehicle:${vehicle.id}`)) {
      awards.vehiclesUnlocked.push(vehicle.id)
    }
  }
  return awards
}

export const portSkinPrice = (content: Content, portId: string): number =>
  coinsAtPort(content.economy, content.economy.skins.portSkin.priceF, campaignPort(content, portId).index)

export const goldSkinPrice = (content: Content, portId: string): number =>
  coinsAtPort(content.economy, content.economy.skins.goldSkin.priceF, campaignPort(content, portId).index)

/** Buys the port skin with coins after the first win in the port. Coins are not returned when the stars arrive. */
export function buyPortSkin(profile: Profile, content: Content, portId: string): PurchaseOutcome {
  const skin = campaignPort(content, portId).port.ferrySkin.id
  if (profile.skins.includes(skin) || portWins(profile, content, portId) === 0) return 'unavailable'
  const price = portSkinPrice(content, portId)
  if (profile.coins < price) return 'unaffordable'
  profile.coins -= price
  profile.skins.push(skin)
  return 'bought'
}

/** Buys the gold variant: needs the port stamp and the base skin. */
export function buyGoldSkin(profile: Profile, content: Content, portId: string): PurchaseOutcome {
  const skin = campaignPort(content, portId).port.ferrySkin.id
  const available = profile.stamps.includes(portId) && profile.skins.includes(skin) && !profile.goldSkins.includes(skin)
  if (!available) return 'unavailable'
  const price = goldSkinPrice(content, portId)
  if (profile.coins < price) return 'unaffordable'
  profile.coins -= price
  profile.goldSkins.push(skin)
  return 'bought'
}

/** Equips an owned skin, or its owned gold variant, for both ferries from the next level start. */
export function equipSkin(profile: Profile, skin: string, gold: boolean): void {
  if (!profile.skins.includes(skin) || (gold && !profile.goldSkins.includes(skin))) {
    throw new RangeError(`Skin ${skin}${gold ? ' (gold)' : ''} is not owned`)
  }
  profile.equippedSkin = { skin, gold }
}

export interface PortSkinView {
  port: Port
  owned: boolean
  /** Can be bought now (first win in the port, not owned). */
  buyable: boolean
  price: number
  stars: number
  starsNeeded: number
  gold: { owned: boolean; buyable: boolean; price: number }
}

export interface FleetView {
  /** Skins outside ports; hidden ones only once owned. */
  fleet: { skin: FleetSkin; owned: boolean }[]
  ports: PortSkinView[]
}

export function fleetView(profile: Profile, content: Content): FleetView {
  const fleet = content.fleet.skins
    .filter((skin) => !skin.hidden || profile.skins.includes(skin.id))
    .map((skin) => ({ skin, owned: profile.skins.includes(skin.id) }))
  const ports = content.ports.map(({ port }): PortSkinView => {
    const id = port.ferrySkin.id
    const owned = profile.skins.includes(id)
    const goldOwned = profile.goldSkins.includes(id)
    return {
      port,
      owned,
      buyable: !owned && portWins(profile, content, port.id) > 0,
      price: portSkinPrice(content, port.id),
      stars: portStars(profile, content, port.id),
      starsNeeded: content.economy.skins.portSkin.starsInPort,
      gold: {
        owned: goldOwned,
        buyable: !goldOwned && owned && profile.stamps.includes(port.id),
        price: goldSkinPrice(content, port.id),
      },
    }
  })
  return { fleet, ports }
}

/** Switches an unlocked vehicle type on or off. Default types (unlocked without stamps) stay on. */
export function setVehicleEnabled(profile: Profile, content: Content, id: VehicleTypeId, enabled: boolean): void {
  const state = profile.vehicles.find((vehicle) => vehicle.id === id)
  if (!state) throw new RangeError(`Vehicle ${id} is not unlocked`)
  if (!enabled && content.economy.vehicles.some((vehicle) => vehicle.id === id && vehicle.stamps === 0)) {
    throw new RangeError(`Default vehicle ${id} cannot be switched off`)
  }
  state.enabled = enabled
}

/**
 * Look of a car in a level: the switched-on types of its size in unlock order, index
 * `(campaignLevelNumber × 31 + carId) mod count`. Purely cosmetic, the rules never see it.
 */
export function vehicleTypeFor(
  profile: Profile,
  content: Content,
  size: 1 | 2,
  campaignLevelNumber: number,
  carId: number,
): VehicleTypeId {
  const candidates = profile.vehicles.flatMap((state) => {
    const type = content.economy.vehicles.find((vehicle) => vehicle.id === state.id)
    return state.enabled && type?.size === size ? [type.id] : []
  })
  return candidates[(campaignLevelNumber * 31 + carId) % candidates.length]
}
