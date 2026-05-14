App({
  onLaunch() {
    if (wx.cloud) {
      wx.cloud.init({
        env: "YOUR_CLOUDBASE_ENV_ID",
        traceUser: true
      })
    }
  }
})

