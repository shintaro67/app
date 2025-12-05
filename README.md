# CiNii 本検索デモ

This repository contains a simple Next.js frontend and a FastAPI backend that proxies CiNii OpenSearch requests (development setup).

## 構成
- `backend/` — FastAPI (uvicorn)
- `frontend/` — Next.js (app router)

## ローカル実行 (Windows PowerShell)

### 1) Python 仮想環境をアクティベートしてバックエンド起動
```powershell
& C:/Users/cream/OneDrive/デスクトップ/app/venv/Scripts/Activate.ps1
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

### 2) フロントエンド起動
```powershell
cd "c:/Users/cream/OneDrive/デスクトップ/app/frontend"
npm install
npm run dev
```
ブラウザで `http://localhost:3000` を開いて操作してください。

## Git / GitHub への公開
1. ローカルで初期コミットを作成します（このリポジトリに対して実行済みであれば不要）。
```powershell
cd "c:/Users/cream/OneDrive/デスクトップ/app"
git init
git add .
git commit -m "Initial commit"
```
2. GitHub にリポジトリを作成してリモートを追加し、push します。
- GitHub CLI を使う場合:
```powershell
# リモートリポジトリを作成（private はオプション）
gh repo create <your-username>/<repo-name> --private --source=. --remote=origin
# または手動でリポジトリを作成し、次を実行
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

## 注意
- 本番では `allow_origins=["*"]` を外すなど CORS 設定を厳格化してください。
- シークレットや環境変数は `.env` に入れてコミットしないでください。

