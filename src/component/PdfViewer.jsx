import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

export default function PdfViewer({ url }) {
  const [params] = useSearchParams();
  const pdf = params.get("pdf");
  const userId = params.get("userId") || "anonymous";

  const [commentBox, setCommentBox] = useState(null);
  const [currentHighlights, setCurrentHighlights] = useState([]);

  if (pdf) url = pdf;

  const viewerUrl = `/pdfjs/web/viewer.html?file=${encodeURIComponent(
    url
  )}&annotationEditorMode=1`;

  /*

  =============== Vijay Chaurasiya Java Developer =============== 
  -------------------------
  LOAD SAVED HIGHLIGHTS 
  -------------------------
  */

 useEffect(() => {
  const loadHighlights = async () => {
    try {
      const response = await fetch(
        `http://localhost:8085/dms/dms/high-light/list?userId=${userId}&pdfUrl=${encodeURIComponent(url)}`
      );

      const data = await response.json();

      console.log("Loaded highlights:", data);

      const iframe = document.querySelector("iframe");

      iframe.onload = () => {
        console.log("Viewer iframe ready",data);

        iframe.contentWindow.postMessage(
          {
            type: "LOAD_HIGHLIGHTS",
            highlights: data,
          },
          "*"
        );
      };

    } catch (err) {
      console.error("Failed to load highlights", err);
    }
  };

  loadHighlights();
}, [url, userId]);
  /*
  -------------------------  Vijay Chaurasiya Java Developer ==========================
  RECEIVE HIGHLIGHT EVENT
  -------------------------
  */

  useEffect(() => {
    const receiveHighlight = (event) => {
      console.log("event:", event);
      if (event.data.type !== "SAVE_HIGHLIGHT") return;

      const highlights = event.data.highlights;

      console.log("Received highlights:", highlights);

      setCurrentHighlights(highlights);

      // show comment popup
      setCommentBox({
        x: window.innerWidth / 2 - 120,
        y: 120,
      });
    };

    window.addEventListener("message", receiveHighlight);

    return () => window.removeEventListener("message", receiveHighlight);
  }, []);

  /*
  ------------------------- Vijay Chaurasiya Java Developer -------------------------
  SAVE HIGHLIGHT + COMMENT
  -------------------------
  */

  const saveHighlight = async () => {
    const comment =
      document.getElementById("pdfCommentInput")?.value || "";

      console.log("Highlight details:",currentHighlights)

    for (const h of currentHighlights) {
      console.log("Saving highlight:", h.text);

      try {
        const response = await fetch(
          "http://localhost:8085/dms/dms/high-light/save",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              userId: userId,
              pdfUrl: url,
              pageNumber: Number(h.page),
              highlightedText: h.text || "",
              color: JSON.stringify(h.color),
              rects: JSON.stringify(h.rects),
              comment: comment,
            }),
          }
        );

        if (!response.ok) {
          const text = await response.text();
          console.error("Server error:", text);
          continue;
        }

        const result = await response.json();

        console.log("Saved highlight:", result);
      } catch (error) {
        console.error("Save failed:", error);
      }
    }

    alert("Highlight + comment saved");

    setCommentBox(null);
    setCurrentHighlights([]);
  };

  /*
  ------------------------- Vijay Chaurasiya Java Developer ===================================================
  UI
  -------------------------
  */

  return (
    <div style={{ position: "relative" }}>
      <iframe
        src={viewerUrl}
        width="100%"
        height="800px"
        style={{ border: "none" }}
        title="PDF Viewer"
      />

      {commentBox && (
        <div
          style={{
            position: "absolute",
            top: commentBox.y,
            left: commentBox.x,
            background: "#fff",
            padding: "12px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            zIndex: 9999,
            width: "240px",
          }}
        >
          <div
            style={{
              fontSize: "14px",
              fontWeight: "bold",
              marginBottom: "6px",
            }}
          >
            Add Remark
          </div>

          <textarea
            id="pdfCommentInput"
            placeholder="Write your comment..."
            style={{
              width: "100%",
              height: "70px",
              marginBottom: "8px",
              padding: "6px",
            }}
          />

          <div style={{ display: "flex", gap: "6px" }}>
            <button
              onClick={saveHighlight}
              style={{
                background: "#1976d2",
                color: "white",
                border: "none",
                padding: "6px 10px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Save
            </button>

            <button
              onClick={() => setCommentBox(null)}
              style={{
                background: "#eee",
                border: "none",
                padding: "6px 10px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}