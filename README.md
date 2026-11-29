# 元書輸入法・大易四碼重製版

以原專案的大易四碼字典、標點配置與聯想字資料庫重建的 iOS 元書 Rime 方案。三種模式共用 18,637 筆舊字碼與新版的自造詞資料庫。

| 方案 | 怎麼用 |
| --- | --- |
| 大易四碼・基本 | 逐字輸入。點選候選字，或按空白鍵選第一候選。 |
| 大易四碼・連續輸入 | 可直接連打多組字根，也可用 `'` 明確分碼。例如 `antlbg` 或 `ant'lbg`，按空白送出第一候選「你好」。 |
| 大易四碼・聯想字 | 送出文字後顯示一輪聯想候選。點選候選字可送出，退格可收起聯想列。此模式使用元書的 Rime 聯想功能及舊版 `predict.db`。 |

## 安裝到元書

1. 從 [GitHub Releases](https://github.com/Hans52088/Dayi-Plan-iOS-Rebuild/releases) 下載 `Dayi-Plan-iOS-Rebuild.zip`，存到 iPhone 的「檔案」App。私人儲存庫請先在 GitHub 登入後下載。
2. 開啟元書的「輸入方案」，從右上角 `⋯` 選「匯入方案」，選擇 ZIP。
3. 回到「輸入方案」的 `⋯` 選「方案目錄切換」，選 `Dayi-Plan-iOS-Rebuild`，再啟用你要使用的「大易四碼」方案。
4. 在備忘錄試打 `ant` 和 `lbg`。測試完可透過「方案目錄切換」回到舊方案。

大易字根包含 `0–9` 與 `, . / ;`。如果元書目前使用的皮膚沒有送出某個字根鍵，請換到能送出該鍵的配置，或用外接鍵盤測試。外接鍵盤可用 `A–H` 選擇當頁候選，`Tab` 和 `Shift+Tab` 換頁。`<` 和 `>` 可輸入 `，` 和 `。`。

如果匯入後看不到方案，先確認選取的目錄直層有 `default.custom.yaml` 和 `*.schema.yaml`，再重新部署。選了聯想模式卻沒有候選時，可先改用基本模式確認字根輸入。 [元書官方方案匯入說明](https://ihsiao.com/apps/hamster/v3/docs/guides/schema/) · [元書更新日誌](https://ihsiao.com/apps/hamster/v3/docs/logs/)

## 和舊版的差異

- 新版使用獨立目錄與方案 ID，可在元書的方案目錄選單切回原版。新版的自造詞從空白資料庫開始。
- 安裝包只含大易所需的 YAML 與聯想字資料庫。舊版注音反查、拼音反查、嘸蝦米 Lua 功能、舊自造詞與使用者設定未移植。
- 聯想列沿用 Rime 聯想外掛的按鍵行為，請用退格收起。舊版以空白鍵攔截並收起聯想列的 Lua 邏輯已移除。

## 建置與驗證

執行 `python3 package.py` 產生 `dist/Dayi-Plan-iOS-Rebuild.zip`。

三種方案已在 Linux librime 1.13.1 部署並試打，聯想模式使用以 Darts-clone 建置的 `librime-predict`。已驗證基本選字、數字與符號字根、連續組字、聯想選字與退格收起。iPhone 上的匯入、候選欄和皮膚按鍵仍待實機確認。

字典、標點設定與 `predict.db` 取自原專案快照 `76b4f0853f0367c33b0d73a318f4bec67395ee4d`。 [原專案快照](https://github.com/Hans52088/Dayi-Plan-iOS/tree/76b4f0853f0367c33b0d73a318f4bec67395ee4d) · [librime-predict](https://github.com/rime/librime-predict)
