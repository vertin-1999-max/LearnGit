const clamp = (v, min, max) => Math.max(min, Math.min(max, v))

const cpuTierScore = (tier) => {
  if (tier === "entry") return 0.4
  if (tier === "mid") return 0.7
  if (tier === "high") return 1.0
  return 0.7
}

const resolutionScore = (res) => {
  if (res === "1080p") return 0.4
  if (res === "2k") return 0.7
  if (res === "4k") return 1.0
  return 0.7
}

const psuOk = (psuWatt, gpuPowerW) => psuWatt >= gpuPowerW + 250

const recommendGpus = (gpus, input) => {
  const {
    budget,
    cpuTier = "mid",
    psuWatt = 650,
    resolution = "2k",
    preferBrand = "all"
  } = input

  const cpuS = cpuTierScore(cpuTier)
  const resS = resolutionScore(resolution)

  const candidates = gpus
    .filter((g) => typeof g.price === "number" && g.price > 0)
    .filter((g) => g.price <= budget)
    .filter((g) => (preferBrand === "all" ? true : g.brand === preferBrand))

  const scored = candidates.map((g) => {
    const perf = typeof g.perfScore === "number" ? g.perfScore : 0
    const vram = typeof g.vramGB === "number" ? g.vramGB : 0
    const power = typeof g.powerW === "number" ? g.powerW : 0
    const tier = typeof g.tier === "number" ? g.tier : 3

    const valueScore = perf > 0 ? perf / g.price : 0
    const budgetFit = clamp(1 - (budget - g.price) / Math.max(budget, 1), 0, 1)

    const vramNeed = 6 + resS * 8
    const vramScore = clamp(vram / vramNeed, 0, 1)

    const cpuNeed = clamp(0.35 + tier * 0.15, 0.35, 1)
    const cpuMatch = clamp(cpuS / cpuNeed, 0, 1)

    const psuScore = psuOk(psuWatt, power) ? 1 : clamp(psuWatt / (power + 250), 0, 1)

    const featureScore =
      (g.features || []).includes("av1") ? 0.1 : 0

    const total =
      valueScore * 0.55 +
      budgetFit * 0.10 +
      vramScore * 0.15 +
      cpuMatch * 0.10 +
      psuScore * 0.10 +
      featureScore

    return {
      ...g,
      _recommend: {
        score: total,
        psuOk: psuOk(psuWatt, power),
        notes: buildNotes({ g, budget, cpuMatch, vramNeed, psuWatt, resolution })
      }
    }
  })

  scored.sort((a, b) => b._recommend.score - a._recommend.score)

  return scored.slice(0, 5)
}

const buildNotes = ({ g, budget, cpuMatch, vramNeed, psuWatt, resolution }) => {
  const notes = []
  if (g.price > budget * 0.9) notes.push("接近预算上限")
  if (typeof g.vramGB === "number" && g.vramGB < vramNeed) notes.push(`当前目标分辨率(${resolution})可能更适合更大显存`)
  if (cpuMatch < 0.75) notes.push("CPU可能存在瓶颈，建议优先升级CPU或降低显卡档位")
  if (typeof g.powerW === "number" && !psuOk(psuWatt, g.powerW)) notes.push("电源功率偏紧，建议更换更高瓦数电源")
  return notes
}

module.exports = {
  recommendGpus
}
