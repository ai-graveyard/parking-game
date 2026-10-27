# 小货车货箱顶透明修复 — 2026-10-26

橙色 `seam-van.png` 的货箱顶中心 alpha 最低为 20/255，紫色 `seam-van-lavender.png` 的货箱顶中心最低为 178/255，同时存在灰色污迹。使用内置 ImageGen 修复屋顶表面，再裁取生成图中的象牙白车顶内面，缩放并柔和衔接到原图内部区域 `(32, 34, 280, 168)`。该区域 alpha 统一为 255。

最终素材：

- `src/assets/vehicles/seam-van.png`，512×235。
- `src/assets/vehicles/seam-van-lavender.png`，512×234。

原图中修复区域外的 RGBA 像素逐一保持一致，包括驾驶室、车灯、后视镜、轮胎、轮廓、接缝和外部透明背景；原尺寸、运行路径和定位框保持不变。蓝色与绿色厢式货车、大卡车无需更换。

验证：两张素材各 47,040 个车顶内部像素均完全不透明；逐像素核对修复区域外无变化；`npm run check` 通过。Chrome 320×568、390×844 中素材正常加载，车顶像素在黑色、白色、黄色背景上相同，无 JavaScript 错误。预览保存在 `dist/qa/cargo-roofs-game-320.png`、`dist/qa/cargo-roofs-game-390.png` 和 `dist/qa/cargo-roofs-road-check.png`。

已按用户要求原位替换两张运行素材，删除旧确认图 `van-seam-review.png` 和本次修复前的临时备份；原有两张 `van-seams-van-*.png` 验收截图已覆盖为修复后的游戏画面。仓库内当前素材预览为 [opaque-roofs-preview.png](opaque-roofs-preview.png)，不再保留有透明缺陷的确认图。

## 内置 ImageGen 提示词

### 橙色货车

```text
Use case: precise-object-edit. Asset type: existing production top-down parking-game truck sprite, alpha defect repair ONLY. Image 1 is the ORANGE CAB edit target. Image 2 is a healthy BLUE CAB same-geometry reference for how the cargo roof should look, NOT a paint or silhouette change request. Fix Image 1's warm ivory cargo box roof (left rectangular box): currently its center contains an accidental transparent smudge/hole. Make ALL the roof surface solid, fully opaque warm ivory, smooth and very subtly shaded like Image 2. No semitransparent gray central smudge, no hole, no speckled texture. Preserve the exact original Image 1 orange cab, mint windshield, wiper, cream reflection and headlights, red taillights, black outlines, dark narrow cab/cargo connector, wheel/mirror positions, orientation, proportions, complete silhouette, and framing. One whole vehicle, strict top-down, front RIGHT. Keep the SAME 512 by 235 image size and geometry if possible. Genuine transparent alpha background OUTSIDE the vehicle only; the entire interior roof and body must be fully opaque alpha 255. No ground shadow, text, watermark, new details or changes.
```

### 紫色货车

```text
Use case: precise-object-edit. Asset type: existing top-down parking-game truck sprite. Image 1 is the LAVENDER CAB edit target. Image 2 is the repaired ORANGE CAB roof reference ONLY. Fix Image 1's warm ivory cargo box roof (left rectangular box): remove its accidental semitransparent gray smudge/hole at the center and make the entire roof solid fully OPAQUE warm ivory with smooth very subtle shading like Image 2. Preserve EXACTLY Image 1's lavender cab color, tiny mirrors, mint windshield with cream reflection/wiper, headlights, red taillights, black outlines, narrow dark connector, wheel positions, full geometry and proportions, silhouette and framing. DO NOT change cab paint to orange. One whole vehicle, front RIGHT, strict top-down. Keep Image 1's same aspect ratio and geometry, ideally 512x234. Genuine transparent alpha ONLY OUTSIDE the vehicle; ALL cargo roof interior must be opaque alpha 255. No center smudge or speckled texture, no ground shadow, new detail, text or watermark.
```

