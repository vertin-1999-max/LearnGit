const cloud = require("wx-server-sdk")

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const db = cloud.database()

const featuresText = (features) => {
  const map = {
    rayTracing: "光追",
    dlss: "DLSS",
    fsr: "FSR",
    xeSS: "XeSS",
    av1: "AV1 编码",
    hdmi21: "HDMI 2.1"
  }
  return (features || []).map((f) => map[f] || f).join(" / ")
}

const withKeywords = (doc) => {
  const tokens = [
    doc.name,
    doc.brand,
    doc.publisher,
    `${doc.vramGB}GB`,
    ...(doc.features || [])
  ]
  const keywords = tokens.filter(Boolean).join(" ")
  return { ...doc, keywords, featuresText: doc.featuresText || featuresText(doc.features) }
}

const seed = () => [
  withKeywords({
    name: "RTX 4060 8GB",
    brand: "NVIDIA",
    publisher: "华硕",
    price: 2399,
    vramGB: 8,
    powerW: 115,
    lengthMM: 240,
    recommendedPsuW: 550,
    features: ["rayTracing", "dlss", "av1", "hdmi21"],
    perfScore: 6500,
    tier: 2
  }),
  withKeywords({
    name: "RTX 4060 Ti 16GB",
    brand: "NVIDIA",
    publisher: "微星",
    price: 3499,
    vramGB: 16,
    powerW: 160,
    lengthMM: 250,
    recommendedPsuW: 550,
    features: ["rayTracing", "dlss", "av1", "hdmi21"],
    perfScore: 8300,
    tier: 3
  }),
  withKeywords({
    name: "RTX 4070 12GB",
    brand: "NVIDIA",
    publisher: "技嘉",
    price: 4499,
    vramGB: 12,
    powerW: 200,
    lengthMM: 270,
    recommendedPsuW: 650,
    features: ["rayTracing", "dlss", "av1", "hdmi21"],
    perfScore: 11000,
    tier: 4
  }),
  withKeywords({
    name: "RTX 4070 SUPER 12GB",
    brand: "NVIDIA",
    publisher: "影驰",
    price: 4999,
    vramGB: 12,
    powerW: 220,
    lengthMM: 285,
    recommendedPsuW: 650,
    features: ["rayTracing", "dlss", "av1", "hdmi21"],
    perfScore: 12500,
    tier: 5
  }),
  withKeywords({
    name: "RTX 4080 SUPER 16GB",
    brand: "NVIDIA",
    publisher: "索泰",
    price: 8599,
    vramGB: 16,
    powerW: 320,
    lengthMM: 330,
    recommendedPsuW: 850,
    features: ["rayTracing", "dlss", "av1", "hdmi21"],
    perfScore: 19000,
    tier: 7
  }),
  withKeywords({
    name: "RX 7600 8GB",
    brand: "AMD",
    publisher: "蓝宝石",
    price: 2099,
    vramGB: 8,
    powerW: 165,
    lengthMM: 245,
    recommendedPsuW: 550,
    features: ["rayTracing", "fsr", "av1", "hdmi21"],
    perfScore: 6200,
    tier: 2
  }),
  withKeywords({
    name: "RX 7700 XT 12GB",
    brand: "AMD",
    publisher: "华擎",
    price: 3799,
    vramGB: 12,
    powerW: 245,
    lengthMM: 290,
    recommendedPsuW: 700,
    features: ["rayTracing", "fsr", "av1", "hdmi21"],
    perfScore: 10500,
    tier: 4
  }),
  withKeywords({
    name: "RX 7800 XT 16GB",
    brand: "AMD",
    publisher: "讯景",
    price: 4299,
    vramGB: 16,
    powerW: 263,
    lengthMM: 300,
    recommendedPsuW: 750,
    features: ["rayTracing", "fsr", "av1", "hdmi21"],
    perfScore: 12800,
    tier: 5
  }),
  withKeywords({
    name: "RX 7900 GRE 16GB",
    brand: "AMD",
    publisher: "蓝宝石",
    price: 4999,
    vramGB: 16,
    powerW: 260,
    lengthMM: 320,
    recommendedPsuW: 750,
    features: ["rayTracing", "fsr", "av1", "hdmi21"],
    perfScore: 14200,
    tier: 6
  }),
  withKeywords({
    name: "RX 7900 XTX 24GB",
    brand: "AMD",
    publisher: "华擎",
    price: 7899,
    vramGB: 24,
    powerW: 355,
    lengthMM: 330,
    recommendedPsuW: 850,
    features: ["rayTracing", "fsr", "av1", "hdmi21"],
    perfScore: 18500,
    tier: 7
  }),
  withKeywords({
    name: "Arc A770 16GB",
    brand: "Intel",
    publisher: "英特尔",
    price: 2299,
    vramGB: 16,
    powerW: 225,
    lengthMM: 270,
    recommendedPsuW: 650,
    features: ["rayTracing", "xeSS", "av1", "hdmi21"],
    perfScore: 7000,
    tier: 3
  })
]

exports.main = async () => {
  const collection = db.collection("gpus")
  const countRes = await collection.count()
  if (countRes.total > 0) {
    return {
      ok: true,
      inserted: 0,
      total: countRes.total,
      message: "gpus 集合已有数据，跳过导入"
    }
  }

  const data = seed()
  const addRes = await collection.add({ data })

  return {
    ok: true,
    inserted: addRes._ids ? addRes._ids.length : data.length,
    total: data.length,
    message: "已导入 gpus 种子数据"
  }
}

