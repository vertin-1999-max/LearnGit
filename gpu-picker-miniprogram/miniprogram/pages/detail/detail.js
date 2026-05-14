const { fetchGpuById } = require("../../utils/db")

Page({
  data: {
    id: "",
    gpu: null,
    error: ""
  },

  onLoad(query) {
    const id = query?.id || ""
    this.setData({ id }, () => this.load())
  },

  async load() {
    if (!this.data.id) return
    wx.showLoading({ title: "加载中" })
    try {
      const gpu = await fetchGpuById(this.data.id)
      this.setData({ gpu })
    } catch (e) {
      this.setData({ error: "加载失败" })
    } finally {
      wx.hideLoading()
    }
  },

  choose() {
    if (!this.data.gpu?._id) return
    wx.setStorageSync("selectedGpuId", this.data.gpu._id)
    wx.showToast({ title: "已选择", icon: "success" })
  },

  goRecommend() {
    wx.navigateTo({ url: "/pages/recommend/recommend" })
  }
})

