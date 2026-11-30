# 元書輸入法・大易四碼重製版

以原專案的大易四碼字典、標點配置與聯想字資料庫重建的 iOS 元書 Rime 方案。三種大易模式共用 18,637 筆舊字碼與新版的自造詞資料庫，另提供獨立的 Easy English 方案。

| 方案 | 怎麼用 |
| --- | --- |
| 大易四碼・基本 | 逐字輸入。點選候選字，或按空白鍵選第一候選。 |
| 大易四碼・連續輸入 | 可直接連打多組字根，也可用 `'` 明確分碼。例如 `antlbg` 或 `ant'lbg`，按空白送出第一候選「你好」。 |
| 大易四碼・聯想字 | 送出文字後顯示一輪聯想候選。點選候選字可送出，退格可收起聯想列。此模式使用元書的 Rime 聯想功能及舊版 `predict.db`。 |
| Easy English | 英文單字候選與補全。例如輸入 `worl` 可選 `world`，選字後會自動加空格。 |

## 安裝到元書

1. 登入 GitHub，開啟 [Dayi-Plan-iOS-Rebuild.zip](install/Dayi-Plan-iOS-Rebuild.zip)，按下載圖示將 ZIP 存到 iPhone 的「檔案」App。
2. 開啟元書的「輸入方案」，從右上角 `⋯` 選「匯入方案」，選擇 ZIP。
3. 回到「輸入方案」的 `⋯` 選「方案目錄切換」，選 `Dayi-Plan-iOS-Rebuild`，再啟用你要使用的「大易四碼」方案或「Easy English」。
4. 在備忘錄試打 `ant` 和 `lbg`，或切換到 Easy English 試打 `worl`。測試完可透過「方案目錄切換」回到舊方案。

如果已安裝重製版並想保留自造詞，更新前先備份目前的方案目錄。也可以將 ZIP 中的 `easy_en.schema.yaml`、`easy_en.dict.yaml` 和 `lua/easy_en_spacing.lua` 複製到現有方案目錄的相同位置，在 `default.custom.yaml` 的 `schema_list` 加入 `- schema: easy_en`，再重新部署。

大易字根包含 `0–9` 與 `, . / ;`。如果元書目前使用的皮膚沒有送出某個字根鍵，請換到能送出該鍵的配置，或用外接鍵盤測試。外接鍵盤可用 `A–H` 選擇當頁候選，`Tab` 和 `Shift+Tab` 換頁。`<` 和 `>` 可輸入 `，` 和 `。`。

如果匯入後看不到方案，先確認選取的目錄直層有 `default.custom.yaml` 和 `*.schema.yaml`，再重新部署。選了聯想模式卻沒有候選時，可先改用基本模式確認字根輸入。 [元書官方方案匯入說明](https://ihsiao.com/apps/hamster/v3/docs/guides/schema/) · [元書更新日誌](https://ihsiao.com/apps/hamster/v3/docs/logs/)

## 離線中譯英

「基本」、「連續輸入」和「聯想字」都支援中譯英，預設關閉。更新方案並重新部署後，切到大易，開啟鍵盤的 **Rime 選項選單**，把「關閉中譯英」切換成「中譯英」。如果皮膚沒有選項入口，可在工作室加自訂工具，將動作類型設為「切換 Rime 選項」，內容填 `zh_to_en`。這個按鈕可直接開關中譯英。 [元書按鍵動作說明](https://ihsiao.com/apps/hamster/v3/docs/guides/skins/action/)

在連續輸入模式打 `antlbg`，可以選到「你好」旁的 `hello` 或 `hi`。中文第一候選保留原位置，點英文候選即可送出英文。切換回「關閉中譯英」就恢復一般候選列。

詞表收錄常用單字和詞組。可在方案目錄編輯 [`dayi_zh_to_en.tsv`](Dayi-Plan-iOS-Rebuild/dayi_zh_to_en.tsv)，每行以 Tab 分隔中文和一至三個英文譯法，儲存後重新部署。查詞依賴大易實際組出的中文候選及詞表收錄範圍。

已使用重製版且想保留自造詞與個人設定時，可以更新原目錄的 `dayi_rebuild.yaml`、`dayi_zh_to_en.tsv` 和 `lua/dayi_zh_to_en.lua`，再重新部署。

## 大易鍵盤配置工作室

- [開啟線上鍵盤配置工作室](https://dayi-keyboard-studio.hans-1492.chatgpt.site/)
- [閱讀操作與匯入說明](https://dayi-keyboard-studio.hans-1492.chatgpt.site/guide/)

工作室和操作說明可公開使用，無需登入。每位使用者可在自己的瀏覽器編輯鍵盤配置，再匯出元書皮膚。

## 和舊版的差異

- 新版使用獨立目錄與方案 ID，可在元書的方案目錄選單切回原版。新版的自造詞從空白資料庫開始。
- Easy English 沿用舊版英文詞庫。選字後加空格由包內的 Lua 模組處理，舊版的 WordNinja 自動斷詞未移植。
- 舊版注音反查、拼音反查、嘸蝦米 Lua 功能、舊自造詞與使用者設定未移植。
- 聯想列沿用 Rime 聯想外掛的按鍵行為，請用退格收起。舊版以空白鍵攔截並收起聯想列的 Lua 邏輯已移除。

## 建置與驗證

執行 `python3 package.py` 產生 `dist/Dayi-Plan-iOS-Rebuild.zip`。

四種方案已在 Linux librime 1.13.1 部署並試打，聯想模式使用以 Darts-clone 建置的 `librime-predict`，中譯英及 Easy English 使用 `librime-lua`。已驗證大易基本選字、數字與符號字根、連續組字、聯想選字與退格收起、中譯英選字，以及英文單字補全和選字加空格。iPhone 上的匯入、候選欄和皮膚按鍵仍待實機確認。

大易與 Easy English 字典、標點設定與 `predict.db` 取自原專案快照 `76b4f0853f0367c33b0d73a318f4bec67395ee4d`。 [原專案快照](https://github.com/Hans52088/Dayi-Plan-iOS/tree/76b4f0853f0367c33b0d73a318f4bec67395ee4d) · [librime-predict](https://github.com/rime/librime-predict)
