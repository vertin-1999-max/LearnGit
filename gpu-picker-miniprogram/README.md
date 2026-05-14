# 显卡优选（微信小程序）

## 目录结构

- miniprogram：小程序前端代码
- cloudfunctions：云函数

## 使用方式（微信开发者工具）

1. 打开微信开发者工具 → 导入项目
   - 项目目录选择：`gpu-picker-miniprogram`
   - AppID：可先用测试号或保持默认
2. 开通并启用云开发（CloudBase）
   - 在云开发控制台创建环境，复制环境 ID
   - 修改 [app.js](file:///workspace/gpu-picker-miniprogram/miniprogram/app.js) 中的 `YOUR_CLOUDBASE_ENV_ID`
3. 初始化数据库集合
   - 云开发控制台 → 数据库 → 新建集合：`gpus`
4. 导入种子数据
   - 云开发控制台 → 云函数 → 新建云函数：`seedGpus`
   - 选择目录：`cloudfunctions/seedGpus`
   - 上传并部署（含依赖）
   - 运行一次 `seedGpus`，会自动向 `gpus` 集合写入示例显卡数据
5. 运行小程序
   - 首页进入“显卡列表”，可搜索/筛选
   - 点击“推荐”，输入预算与配置，查看推荐结果

## 数据字段（gpus 集合）

- name：型号展示名
- brand：NVIDIA / AMD / Intel
- publisher：发行商/品牌（华硕、微星等）
- price：价格（元）
- vramGB：显存（GB）
- powerW：整卡功耗（W）
- recommendedPsuW：建议电源（W）
- lengthMM：长度（mm）
- features：功能数组（rayTracing/dlss/fsr/xeSS/av1/hdmi21）
- featuresText：功能展示文本
- perfScore：性能分（用于推荐排序）
- tier：档位（数字越大越高端，用于 CPU/分辨率匹配）
- keywords：搜索关键词聚合字段

