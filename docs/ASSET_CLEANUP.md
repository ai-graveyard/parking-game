# 发布前素材清理记录

## 2026-11-28 · v1.4.2

621 个文件（161,950,566 字节）已移至本机 `local-archive/pre-v1.4.2/`，保留原相对路径，移动前后逐文件核对了 SHA-256。该目录由 Git 忽略，清理或重新生成 `dist/` 时不会影响归档。

- `dist/` 下的三份旧游戏包、旧品牌素材包和本次回归之前的 QA 截图与输出。
- 已替换的 Logo、v3–v8 封面、标题与封面候选稿及历史生成记录、未采用的车身概念稿及本机目录元数据。

本版发布使用熊猫 Logo 和 v9 封面。黑金冠军 1 号原稿继续保存在车辆文档目录。31 个运行文件均有用途。

## 2026-11-23 发布前复查

移出未引用的旧标题图 `parking-title-art.jpg`、已被最终 Logo 替换的旧文档图标 `app-icon.png`，以及 10 月 28 日的榜单测试包 `parking-game-leaderboard-test-20261028.zip`。同时删除打包脚本里专门过滤旧标题图的逻辑。三个文件的 SHA-256 在移动前后核对一致。临时备份位于 `/private/tmp/parking-game-retired-assets.RCVwhrV6/`。

## 2026-10-26 历史素材整理

2026-10-26 已将历史设计截图、录屏及独立压扁预览归档后移出项目；运行素材未改动。

- 删除 182 个历史文件（其中 180 个图片/视频），释放 40,590,590 字节。
- 压扁效果[已选参考图](assets/assessment-selected-reference.png)从 `docs/crush-preview/assets/selected-reference.png` 搬入 `docs/assets/`，保留生成来源。
- 保留 README 的四张图片、[当前车辆索引](vehicle-art/README.md)列出的六张确认稿/截图、全部运行素材。
- 历史 Markdown / JSON 的提示词、尺寸、生成路径与验证记录继续保留；其中旧图片路径不代表当前文件存在。
- 完整清理清单、大小和 SHA-256 见 [manifest](material-cleanup-20261026.json)。

本机完整归档：`/private/tmp/parking-game-materials-backup-20261026.zip`。归档包含清理前全部 `docs/` 与完整 `design-qa.md`，共 237 个文件；写入后已逐个核验 SHA-256 和 ZIP 完整性。该路径位于系统临时目录，需要长期保存时应另存。

归档 SHA-256：`48da1b9159a18b59e1e50b48e70104768aa6e7491c1e34822600fac019bb3603`。

历史浏览器截图仅用于开发检查，不能代替创服平台模拟器及 Android / iOS 真机验收。

## 1.3.0 发布整理 · 2026-10-27

清理旧版本 ZIP、dist/qa 临时检查输出、未采用的 Logo/封面方案与旧预览页；保留最终品牌素材包、最终 Logo 与封面、当前文档和测试证据。19 张运行图片均有实际引用，全部保留。

- 清理 344 个文件，释放 166035242 字节。
- 删除前已备份，并逐文件验证 SHA-256 与 ZIP CRC。临时备份：`/private/tmp/parking-game-cleanup-130-20261027-064147.zip`。
- 逐项清单和备份校验值见 [清理清单](material-cleanup-20261027.json)。临时目录备份如需长期保存应另存。
- 历史 JSON 中的旧素材路径仅作来源记录，不表示项目内仍有该文件。
