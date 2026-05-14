const getDb = () => wx.cloud.database()

const fetchGpus = async ({ keyword = "", brand = "all", maxPrice = null } = {}) => {
  const db = getDb()
  const _ = db.command
  const cond = {}

  if (brand !== "all") {
    cond.brand = brand
  }

  if (keyword) {
    cond.keywords = db.RegExp({
      regexp: keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      options: "i"
    })
  }

  if (typeof maxPrice === "number") {
    cond.price = _.lte(maxPrice)
  }

  const res = await db.collection("gpus").where(cond).orderBy("price", "asc").get()
  return res.data || []
}

const fetchGpuById = async (id) => {
  const db = getDb()
  const res = await db.collection("gpus").doc(id).get()
  return res.data
}

module.exports = {
  fetchGpus,
  fetchGpuById
}
