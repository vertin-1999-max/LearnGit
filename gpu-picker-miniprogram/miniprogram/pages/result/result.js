const { fetchGpus } = require("../../utils/db")
const { recommendGpus } = require("../../utils/recommend")

const featuresText = (features) => {
  if (!Array.isArray(features) || features.length === 0) return "—"
  const map = {
    rayTracing: "光追",
    dlss: "DLSS",
    fsr: "FSR",
    xeSS: "XeSS",
    av1: "AV1 编码",
    hdmi21: "HDMI 2.1"
  }
  return features.map((f) => map[f] || f).join(" / ")
}

Page({
  data: {
    input: null,
    inputDisplay: null,
    list: [],
    error: "",
    loading: false
  },

  onLoad() {
    const input = wx.getStorageSync("recommendInput") || null
    this.setData({ input, inputDisplay: this.buildInputDisplay(input) }, () => this.run())
  },

  buildInputDisplay(input) {
    if (!input) return null
    const cpuMap = { entry: "入门", mid: "主流", high: "高端" }
    const resMap = { "1080p": "1080P", "2k": "2K", "4k": "4K" }
    const brandMap = { all: "不限制" }
    return {
      ...input,
      cpuTierText: cpuMap[input.cpuTier] || input.cpuTier,
      resolutionText: resMap[input.resolution] || input.resolution,
      preferBrandText: brandMap[input.preferBrand] || input.preferBrand
    }
  },

  async run() {
    if (!this.data.input) {
      this.setData({ error: "未找到预算与配置，请返回重新填写" })
      return
    }
    this.setData({ loading: true, error: "" })
    wx.showLoading({ title: "计算推荐中" })
    try {
      const gpus = await fetchGpus({ maxPrice: this.data.input.budget })
      const list = recommendGpus(gpus, this.data.input).map((g) => ({
        ...g,
        featuresText: g.featuresText || featuresText(g.features),
        scoreText: (g._recommend?.score || 0).toFixed(3),
        notes: Array.isArray(g._recommend?.notes) ? g._recommend.notes : [],
        hasNotes: Array.isArray(g._recommend?.notes) && g._recommend.notes.length > 0
      }))
      this.setData({ list })
    } catch (e) {
      this.setData({ error: "计算失败，请检查云开发与数据" })
    } finally {
      wx.hideLoading()
      this.setData({ loading: false })
    }
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` })
  },

  back() {
    wx.navigateBack()
  },

  restart() {
    wx.navigateTo({ url: "/pages/recommend/recommend" })
  }
})
