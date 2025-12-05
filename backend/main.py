from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import requests
from urllib.parse import quote_plus
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

# Next.js からのアクセスを許可
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/search")
def search_books(title: str = "", author: str = ""):
    try:
        # タイトルをエンコードして外部APIへリクエスト
        q = quote_plus(title)
        a = quote_plus(author)
        # 図書館ID FA003487（指定図書館）の蔵書のみに絞る
        # 一部のクエリパラメータは "creator" または "author" として渡される場合があるため
        # 両方を付与して互換性を確保する
        base = f"https://ci.nii.ac.jp/books/opensearch/search?title={q}&libid=FA003487&format=json"
        if a:
            url = f"{base}&creator={a}&author={a}"
        else:
            url = base
        logger.info(f"Requesting upstream URL: {url}")
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        data = response.json()
        return data
    except requests.exceptions.RequestException as e:
        # ネットワークやタイムアウト、HTTPエラーなど
        logger.exception("Error fetching data from CiNii")
        raise HTTPException(status_code=502, detail=f"Upstream request failed: {str(e)}")
    except ValueError as e:
        # JSON デコードエラーなど
        logger.exception("Invalid JSON received from CiNii")
        raise HTTPException(status_code=502, detail="Invalid JSON from upstream")
    except Exception as e:
        # 想定外のエラー
        logger.exception("Unexpected error in /search endpoint")
        # 開発時は詳細を返してデバッグしやすくする（公開環境では抑えること）
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")
