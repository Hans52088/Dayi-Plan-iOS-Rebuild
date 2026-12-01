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

## 選定、同音字、簡繁

先更新輸入方案 ZIP，再用工作室重新匯出正在使用的皮膚。匯入原有 .cskin 後，工作室會為一般換行鍵加上組字時的「選定」，也會為中文的 123 鍵加上組字時的「同音」。皮膚需在元書匯入並選用。 [鍵盤配置工作室](https://dayi-keyboard-studio.hans-1492.chatgpt.site/) · [匯入操作說明](https://dayi-keyboard-studio.hans-1492.chatgpt.site/guide/)

| 要做什麼 | 試打方式 |
| --- | --- |
| 送出原碼 | 打 `what`，按右下「選定」送出 `what`。打 `ant` 後按空白，仍會送出「你」。 |
| 切換簡繁 | 在工具列點「簡／繁」，再打 `7eo5` 試「國／国」。新版已內建，早期額外安裝的簡繁補丁可以移除，避免選項重複。 |
| 查同音字 | 打 `ant`，保留「你」在候選欄，按左下「同音」，可選「妳」、「擬」等同音字。按退格可返回原候選。外接鍵盤可用 `Control+apostrophe`。 |

同音字資料沿用舊方案的 `liu_phonetic.txt`。查詢以目前反白的單字為準，尚未上屏時使用。

## 離線中譯英

「基本」、「連續輸入」和「聯想字」都支援中譯英，預設關閉。更新方案並重新部署後，切到大易，開啟鍵盤的 **Rime 選項選單**，把「關閉中譯英」切換成「中譯英」。如果皮膚沒有選項入口，可在工作室加自訂工具，將動作類型設為「切換 Rime 選項」，內容填 `zh_to_en`。這個按鈕可直接開關中譯英。 [元書按鍵動作說明](https://ihsiao.com/apps/hamster/v3/docs/guides/skins/action/)

在連續輸入模式打 `antlbg`，可以選到「你好」旁的 `hello` 或 `hi`。中文第一候選保留原位置，點英文候選即可送出英文。切換回「關閉中譯英」就恢復一般候選列。

詞表收錄常用單字和詞組。可在方案目錄編輯 [`dayi_zh_to_en.tsv`](Dayi-Plan-iOS-Rebuild/dayi_zh_to_en.tsv)，每行以 Tab 分隔中文和一至三個英文譯法，儲存後重新部署。查詞依賴大易實際組出的中文候選及詞表收錄範圍。

已使用重製版且想保留自造詞與個人設定時，可以更新原目錄的 `dayi_rebuild.yaml`、`dayi_zh_to_en.tsv` 和 `lua/dayi_zh_to_en.lua`，再重新部署。

## 大易鍵盤配置工作室

經典版可在「編輯皮膚資訊」設定名稱與作者，匯入既有皮膚時會先帶入原值。每次匯出會在 `config.yaml` 旁建立 996 × 770 的 `demo.png`，上方列出名稱與作者，下方拼接中文豎屏鍵盤的日間左半部與夜間右半部。工具列的「新增工具」提供常用功能、編輯功能與其他設定三組圖示。選擇、儲存後按「套用工具列」再匯出。

偏好原本三個分頁的使用者可開啟經典版，匯入舊版大易 `.cskin`，在「佈局與配色」設定字級、間距、圓角、邊框粗細及顏色。也可以直接按「＋ 新增一排按鍵」從空白設計，設定每排鍵數、輸出和標示。在「工具列編輯」先選中文或英文，該語言的豎屏與橫屏共用一份工具列。再選「新增工具」，選擇功能和內建圖示，也可直接輸入符號或文字。用「空白佔位」和左右箭頭排列，最多 10 格。按「套用工具列」才會更新鍵盤預覽與匯出內容。確認鍵盤預覽後按「匯出 .cskin」，到元書的「鍵盤皮膚」匯入並選取。若看到元書自己的工具列，可在「工具欄設定」關閉「啟用自定義工具欄」。 [開啟經典版鍵盤配置工作室](https://dayi-keyboard-studio.hans-1492.chatgpt.site/classic/)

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

四種方案已在 Linux librime 1.13.1 部署並試打，聯想模式使用以 Darts-clone 建置的 `librime-predict`，中譯英及 Easy English 使用 `librime-lua`。已驗證大易基本選字、數字與符號字根、連續組字、原碼送出、簡繁切換、同音字、聯想選字與退格收起、中譯英選字，以及英文單字補全和選字加空格。iPhone 上的匯入、候選欄和皮膚按鍵仍待實機確認。

大易與 Easy English 字典、標點設定與 `predict.db` 取自原專案快照 `76b4f0853f0367c33b0d73a318f4bec67395ee4d`。 [原專案快照](https://github.com/Hans52088/Dayi-Plan-iOS/tree/76b4f0853f0367c33b0d73a318f4bec67395ee4d) · [librime-predict](https://github.com/rime/librime-predict)
