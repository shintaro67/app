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
        # タイトルと著者の少なくとも一つが必須
        if not title and not author:
            raise HTTPException(status_code=400, detail="Title or author must be provided")
        
        # タイトルと著者をエンコード
        q = quote_plus(title) if title else ""
        a = quote_plus(author) if author else ""
        
        # 図書館ID FA003487（指定図書館）の蔵書のみに絞る
        # CiNii OpenSearch は title, creator, author をサポート
        # count=100で最大100件取得できるため、最初のリクエストですべてのデータを取得
        url = f"https://ci.nii.ac.jp/books/opensearch/search?libid=FA003487&format=json&count=100"
        
        # タイトルと著者の組み合わせに対応
        if title and author:
            # 両方がある場合：両方指定
            url += f"&title={q}&creator={a}&author={a}"
        elif title:
            # タイトルのみ
            url += f"&title={q}"
        elif author:
            # 著者のみ
            url += f"&creator={a}&author={a}"
        
        logger.info(f"Requesting upstream URL: {url}")
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        # CiNii API は最初の100件のみ返すため、複数ページのデータを取得する
        # ただし、ページングパラメータが機能しないため、全データ取得は制限される
        # 最大261件が見つかる場合でも、最初の100件のみ返される
        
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
