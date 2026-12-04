# HillBestie 雙人閨蜜療癒互動沙盒 PWA

## 快速發佈上線步驟（GitHub + Vercel）

1. 在 GitHub 建立一個新的公開或私人儲存庫（例如 `hillbestie`）。
2. 將本資料夾內的所有檔案上傳至該 GitHub 儲存庫。
3. 前往 [Vercel](https://vercel.com/) 匯入該 GitHub 專案，在 **Environment Variables** 加入：
   - `VITE_SUPABASE_URL` = `https://rwhjgsadzsyjisbspigf.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = 你的 `sb_publishable_...` 金鑰
4. 點擊 **Deploy**，完成後即可取得專屬公開網址，並透過 App 內「邀請閨蜜」產生 `?room=HILL-XXXX` 連結分享給好友！
