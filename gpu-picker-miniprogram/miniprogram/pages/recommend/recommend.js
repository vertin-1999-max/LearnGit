const { fetchGpuById } = require("../../utils/db")

Page({
  data: {
    budget: 5000,
    cpuTier: "mid",
    cpuTierLabel: "主流（i5/R5）",
    cpuTierOptions: [
      { label: "入门（i3/R3/老平台）", value: "entry" },
      { label: "主流（i5/R5）", value: "mid" },
      { label: "高端（i7+/R7+）", value: "high" }
    ],
    psuWatt: 650,
    resolution: "2k",
    resolutionLabel: "2K",
    resolutionOptions: [
      { label: "1080P", value: "1080p" },
      { label: "2K", value: "2k" },
      { label: "4K", value: "4k" }
    ],
    preferBrand: "all",
    preferBrandLabel: "不限制",
    brandOptions: [
      { label: "不限制", value: "all" },
      { label: "NVIDIA", value: "NVIDIA" },
      { label: "AMD", value: "AMD" },
      { label: "Intel", value: "Intel" }
    ],
    selectedGpu: null
  },

  onShow() {
    this.loadSelectedGpu()
  },

  async loadSelectedGpu() {
    const id = wx.getStorageSync("selectedGpuId")
    if (!id) {
      this.setData({ selectedGpu: null })
      return
    }
    try {
      const gpu = await fetchGpuById(id)
      this.setData({ selectedGpu: gpu })
    } catch (e) {
      this.setData({ selectedGpu: null })
    }
  },

  onBudgetInput(e) {
    const v = Number(e.detail.value)
    this.setData({ budget: Number.isFinite(v) ? v : 0 })
  },

  onPsuInput(e) {
    const v = Number(e.detail.value)
    this.setData({ psuWatt: Number.isFinite(v) ? v : 0 })
  },

  onCpuTierChange(e) {
    const idx = Number(e.detail.value || 0)
    const item = this.data.cpuTierOptions[idx] || this.data.cpuTierOptions[1]
    this.setData({ cpuTier: item.value, cpuTierLabel: item.label })
  },

  onResolutionChange(e) {
    const idx = Number(e.detail.value || 0)
    const item = this.data.resolutionOptions[idx] || this.data.resolutionOptions[1]
    this.setData({ resolution: item.value, resolutionLabel: item.label })
  },

  onBrandChange(e) {
    const idx = Number(e.detail.value || 0)
    const item = this.data.brandOptions[idx] || this.data.brandOptions[0]
    this.setData({ preferBrand: item.value, preferBrandLabel: item.label })
  },

  submit() {
    const payload = {
      budget: Math.max(0, Number(this.data.budget || 0)),
      cpuTier: this.data.cpuTier,
      psuWatt: Math.max(0, Number(this.data.psuWatt || 0)),
      resolution: this.data.resolution,
      preferBrand: this.data.preferBrand
    }
    wx.setStorageSync("recommendInput", payload)
    wx.navigateTo({ url: "/pages/result/result" })
  },

  clearSelectedGpu() {
    wx.removeStorageSync("selectedGpuId")
    this.setData({ selectedGpu: null })
  }
})
