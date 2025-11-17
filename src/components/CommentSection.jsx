"use client";

import { useEffect, useState } from "react";
import { listenComments, addComment } from "@/lib/postService";
import { auth } from "@/firebase/firebase";

/**
 * Props:
 *  - postId: string (required)
 *  - initiallyOpen: boolean (optional) — should comments be visible initially
 */
export default function CommentSection({ postId, initiallyOpen = true }) {
  const [comments, setComments] = useState([]);
  const [visible, setVisible] = useState(initiallyOpen);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!visible) return;
    const unsub = listenComments(postId, (newComments) => {
      // comments come sorted asc by createdAt as implemented in postService
      setComments(newComments);
    });

    return () => unsub && unsub();
  }, [visible, postId]);

  const handleAdd = async (e) => {
    e?.preventDefault();
    setError("");
    if (!text.trim()) {
      setError("Comment cannot be empty.");
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      setError("Sign in to comment.");
      return;
    }

    setSubmitting(true);

    // optimistic UI: push temporary comment while waiting
    const tempId = `tmp-${Date.now()}`;
    const tempComment = {
      id: tempId,
      body: text,
      authorEmail: user.email || "you",
      createdAt: null, // will be replaced by server timestamp later
      _optimistic: true,
    };
    setComments((c) => [...c, tempComment]);
    const textToSend = text;
    setText("");

    try {
      await addComment(postId, textToSend);
      // real listener will replace/append comment with real id -> so we don't need to patch
    } catch (err) {
      // revert optimistic
      setComments((c) => c.filter((x) => x.id !== tempId));
      setError(err?.message || "Failed to post comment.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteLocalOptimistic = (tmpId) => {
    setComments((c) => c.filter((x) => x.id !== tmpId));
  };

  // simple little comment display (you can extend with delete/edit later)
  return (
    <div className="mt-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-medium">Comments</h4>
        <button
          onClick={() => setVisible((v) => !v)}
          className="text-sm text-blue-600 hover:underline"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>

      {!visible && null}

      {visible && (
        <div className="space-y-3">
          {/* Add comment form */}
          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              className="flex-1 p-2 border rounded"
              placeholder={
                auth.currentUser ? "Add a comment..." : "Sign in to comment"
              }
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={!auth.currentUser || submitting}
              aria-label="Comment input"
            />
            <button
              type="submit"
              disabled={!auth.currentUser || submitting}
              className={`px-3 py-1 rounded text-white ${
                submitting ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {submitting ? "Posting…" : "Comment"}
            </button>
          </form>

          {error && <div className="text-sm text-red-600">{error}</div>}

          {/* Comments list */}
          <div className="space-y-2">
            {comments.length === 0 && (
              <div className="text-sm text-gray-500">No comments yet.</div>
            )}

            {comments.map((c) => (
              <div
                key={c.id}
                className={`p-2 rounded border bg-white ${
                  c._optimistic ? "opacity-80" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="text-xs text-gray-500">{c.authorEmail}</div>
                  <div className="text-xs text-gray-400">
                    {c.createdAt && c.createdAt?.toDate
                      ? formatRelativeTime(c.createdAt.toDate())
                      : c._optimistic
                      ? "just now"
                      : ""}
                  </div>
                </div>
                <div className="mt-1 text-sm">{c.body}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// helper to format relative time (minutes/hours/days)
function formatRelativeTime(dt) {
  const diff = Date.now() - dt.getTime();
  const sec = Math.round(diff / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h`;
  const days = Math.round(hr / 24);
  return `${days}d`;
}
