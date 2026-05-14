const { fetchGpus } = require("../../utils/db")

Page({
  data: {
    keyword: "",
    brand: "all",
    brandLabel: "全部",
    brandOptions: [
      { label: "全部", value: "all" },
      { label: "NVIDIA", value: "NVIDIA" },
      { label: "AMD", value: "AMD" },
      { label: "Intel", value: "Intel" }
    ],
    maxPrice: null,
    maxPriceSliderValue: 0,
    maxPriceDisplay: "",
    list: [],
    loading: false,
    error: ""
  },

  onLoad() {
    this.refresh()
  },

  async refresh() {
    if (!wx.cloud) {
      this.setData({ error: "未启用云开发，请在 app.js 配置 env 并在开发者工具打开云开发" })
      return
    }

    this.setData({ loading: true, error: "" })
    wx.showLoading({ title: "加载中" })
    try {
      const list = await fetchGpus({
        keyword: this.data.keyword.trim(),
        brand: this.data.brand,
        maxPrice: typeof this.data.maxPrice === "number" ? this.data.maxPrice : null
      })
      this.setData({ list })
    } catch (e) {
      this.setData({ error: "加载失败，请检查云开发环境与 gpus 集合" })
    } finally {
      wx.hideLoading()
      this.setData({ loading: false })
      wx.stopPullDownRefresh()
    }
  },

  onPullDownRefresh() {
    this.refresh()
  },

  onKeywordInput(e) {
    this.setData({ keyword: e.detail.value })
  },

  onKeywordConfirm() {
    this.refresh()
  },

  onBrandChange(e) {
    const idx = Number(e.detail.value || 0)
    const item = this.data.brandOptions[idx] || this.data.brandOptions[0]
    this.setData({ brand: item.value, brandLabel: item.label }, () => this.refresh())
  },

  onMaxPriceInput(e) {
    const v = Number(e.detail.value)
    if (Number.isFinite(v) && v > 0) {
      this.setData({ maxPrice: v, maxPriceSliderValue: v, maxPriceDisplay: `≤ ¥${v}` })
    } else {
      this.setData({ maxPrice: null, maxPriceSliderValue: 0, maxPriceDisplay: "" })
    }
  },

  onClearFilter() {
    this.setData(
      {
        keyword: "",
        brand: "all",
        brandLabel: "全部",
        maxPrice: null,
        maxPriceSliderValue: 0,
        maxPriceDisplay: ""
      },
      () => this.refresh()
    )
  },

  goRecommend() {
    wx.navigateTo({ url: "/pages/recommend/recommend" })
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` })
  }
})
