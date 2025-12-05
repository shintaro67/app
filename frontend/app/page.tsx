"use client";
import { useState } from "react";

export default function Home() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const handleSearch = async () => {
    if (!title && !author) return;
    try {
      const encodedTitle = encodeURIComponent(title);
      const encodedAuthor = encodeURIComponent(author);
      const res = await fetch(`http://127.0.0.1:8000/search?title=${encodedTitle}&author=${encodedAuthor}`);
      if (!res.ok) {
        throw new Error(`API error: ${res.status} ${res.statusText}`);
      }
      const data = await res.json();
      // CiNiiのJSON構造: data["@graph"][0]["items"]
      const items = data["@graph"]?.[0]?.["items"] || [];
      setResults(items);
      setCurrentPage(1);
    } catch (err) {
      console.error("Search failed:", err);
      setResults([]);
    }
  };

  const totalPages = Math.ceil(results.length / itemsPerPage);
  const paginatedResults = results.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div style={{ padding: 20 }}>
      <h1>CiNii 本検索デモ</h1>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
        <div style={{ width: "100%", maxWidth: 720 }}>
          <div style={{
            background: "#fff",
            padding: 24,
            borderRadius: 10,
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            border: "1px solid #f0f0f0"
          }}>
            <h2 style={{ margin: 0, marginBottom: 12, fontSize: 18 }}>検索フォーム</h2>

            <label style={{ display: "block", fontSize: 13, color: "#555", marginBottom: 6 }}>本のタイトル</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例：吾輩は猫である"
              style={{
                width: "100%",
                padding: "12px 14px",
                fontSize: 16,
                borderRadius: 8,
                border: "1px solid #e0e0e0",
                boxShadow: "inset 0 1px 2px rgba(0,0,0,0.02)",
                marginBottom: 12
              }}
            />

            <label style={{ display: "block", fontSize: 13, color: "#555", marginBottom: 6 }}>著者</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="例：夏目漱石"
              style={{
                width: "100%",
                padding: "12px 14px",
                fontSize: 16,
                borderRadius: 8,
                border: "1px solid #e0e0e0",
                boxShadow: "inset 0 1px 2px rgba(0,0,0,0.02)",
                marginBottom: 16
              }}
            />

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={handleSearch}
                style={{
                  background: "#1a73e8",
                  color: "#fff",
                  padding: "10px 18px",
                  fontSize: 15,
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  boxShadow: "0 1px 3px rgba(26,115,232,0.3)"
                }}
              >
                検索
              </button>
            </div>
          </div>
        </div>
      </div>

      {results.length === 0 && (title !== "" || author !== "") && (
        <p style={{ color: "red", marginTop: 10 }}>本は見つかりませんでした</p>
      )}

      {results.length > 0 && (
        <div>
          <div style={{ marginBottom: 12, fontSize: 14, color: "#666" }}>
            全 {results.length} 件中 {(currentPage - 1) * itemsPerPage + 1} ～ {Math.min(currentPage * itemsPerPage, results.length)} 件を表示
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "left" }}>タイトル</th>
                <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "left" }}>著者</th>
                <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "left" }}>出版社</th>
                <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "left" }}>出版年</th>
                <th style={{ border: "1px solid #ddd", padding: 8, textAlign: "left" }}>蔵書数</th>
              </tr>
            </thead>
            <tbody>
              {paginatedResults.map((item, i) => (
                  <tr key={(currentPage - 1) * itemsPerPage + i}>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>{item["title"]}</td>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>{item["dc:creator"] || item["creator"] || item["author"] || item["dc:author"] || ""}</td>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>
                      {Array.isArray(item["dc:publisher"]) ? item["dc:publisher"].join(", ") : (item["dc:publisher"] || "")}
                    </td>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>{item["prism:publicationDate"] || item["dc:date"] || ""}</td>
                    <td style={{ border: "1px solid #ddd", padding: 8 }}>{item["cinii:ownerCount"] || ""}</td>
                  </tr>
                ))}
            </tbody>
          </table>

          <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
            <button 
              onClick={() => setCurrentPage(currentPage - 1)} 
              disabled={currentPage === 1}
              style={{
                padding: "8px 12px",
                fontSize: 14,
                borderRadius: 4,
                border: "1px solid #ddd",
                background: currentPage === 1 ? "#f5f5f5" : "#fff",
                cursor: currentPage === 1 ? "not-allowed" : "pointer",
                opacity: currentPage === 1 ? 0.5 : 1
              }}
            >
              前へ
            </button>
            <span style={{ fontSize: 14, minWidth: 200, textAlign: "center" }}>ページ {currentPage} / {totalPages}</span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              style={{
                padding: "8px 12px",
                fontSize: 14,
                borderRadius: 4,
                border: "1px solid #ddd",
                background: currentPage === totalPages ? "#f5f5f5" : "#fff",
                cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                opacity: currentPage === totalPages ? 0.5 : 1
              }}
            >
              次へ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
