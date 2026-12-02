# 当前车辆素材

游戏使用 15 张正俯视轻 2.5D 车辆贴图，包括 7 款小轿车、4 款小货车和 4 款大卡车。关卡停放车辆与街道来车共用各车型的配色贴图。奶油熊猫和黑金冠军的车库预览与实车使用同一张图，见[皮肤说明](skins/README.md)。

## 运行素材

- [mirror-car-blue.png](../../src/assets/vehicles/mirror-car-blue.png)
- [mirror-car-cream.png](../../src/assets/vehicles/mirror-car-cream.png)
- [mirror-car-lavender.png](../../src/assets/vehicles/mirror-car-lavender.png)
- [mirror-car-sage.png](../../src/assets/vehicles/mirror-car-sage.png)
- [mirror-car.png](../../src/assets/vehicles/mirror-car.png)
- [champion-car-black-gold.webp](../../src/assets/vehicles/champion-car-black-gold.webp)
- [panda-car-cream.png](../../src/assets/vehicles/panda-car-cream.png)
- [mirror-truck-coral.png](../../src/assets/vehicles/mirror-truck-coral.png)
- [mirror-truck-ochre.png](../../src/assets/vehicles/mirror-truck-ochre.png)
- [mirror-truck-sage.png](../../src/assets/vehicles/mirror-truck-sage.png)
- [mirror-truck.png](../../src/critical/mirror-truck.png)
- [seam-van-blue.png](../../src/assets/vehicles/seam-van-blue.png)
- [seam-van-lavender.png](../../src/assets/vehicles/seam-van-lavender.png)
- [seam-van-sage.png](../../src/assets/vehicles/seam-van-sage.png)
- [seam-van.png](../../src/critical/seam-van.png)

## 当前素材预览与验收截图

- [货箱顶修复后的素材预览](opaque-roofs-preview.png)
- [小货车 390×844](van-seams-van-390.png)
- [小货车 320×568](van-seams-van-320.png)
- [原版大卡车 390×844](van-seams-truck-390.png)
- [原版大卡车 320×568](van-seams-truck-320.png)
- [当前小轿车素材截图](mirrors-car-in-game.png)
- [小货车素材、生成提示词与验证记录](van-seams.md)
- [货箱顶透明修复记录](opaque-roofs.md)

## 历史图片清理

2026-10-25 按用户要求删除12张旧运行素材及67张已淘汰车辆方案/对比截图，合计79张、14026876字节。当前13张车辆素材、教程手势素材、确认稿和最新车辆验收截图保留；其他功能的图片不在本次清理范围。

历史Markdown与JSON继续保留生成提示词、尺寸和变更来源；其中已删除图片的旧路径仅为历史记录，不作为现有资源链接。逐项删除清单见 [image-cleanup.json](image-cleanup.json)。历史脚本重新运行时可能重新生成旧验收截图；运行包只应引用上面的当前素材。

本次只清理项目图片并修正资源引用，未重新打包或发布。

## 发布前素材整理（2026-10-26）

当前运行车辆、上面六张确认稿与截图继续保留。其他历史截图与录屏已完整归档后清理；提示词和 JSON 来源记录保留，旧图片路径仅作历史记录。本次清理详情与完整备份位置见[素材清理记录](../ASSET_CLEANUP.md)。

货箱顶修复后，橙色和紫色小货车已原位替换为不透明车顶素材；两张小货车手机验收截图同步替换为修复后的画面。旧的 `van-seam-review.png` 已删除，当前使用 `opaque-roofs-preview.png` 展示修复效果。历史说明中的原图路径仅用于记录来源。
