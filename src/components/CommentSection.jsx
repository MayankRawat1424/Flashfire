"use client";

import { useEffect, useState } from "react";
import { listenComments, addComment } from "@/lib/postService";
import { auth } from "@/firebase/firebase";

export default function CommentSection({ postId, initiallyOpen = true }) {
  const [comments, setComments] = useState([]);
  const [visible, setVisible] = useState(initiallyOpen);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!visible) return;
    const unsub = listenComments(postId, (newComments) => {
      setComments(newComments);
    });
    return () => unsub && unsub();
  }, [visible, postId]);

  const handleAdd = async (e) => {
    e?.preventDefault();
    setError("");

    if (!text.trim()) return setError("Comment cannot be empty.");

    const user = auth.currentUser;
    if (!user) return setError("Sign in to comment.");

    setSubmitting(true);

    const tempId = `tmp-${Date.now()}`;
    const tempComment = {
      id: tempId,
      body: text,
      authorEmail: user.email || "you",
      createdAt: null,
      _optimistic: true,
    };

    setComments((c) => [...c, tempComment]);
    const textToSend = text;
    setText("");

    try {
      await addComment(postId, textToSend);
    } catch (err) {
      setComments((c) => c.filter((x) => x.id !== tempId));
      setError(err?.message || "Failed to post comment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-6 border-t border-gray-200 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-gray-900">
          Comments ({comments.length})
        </h4>
        <button
          onClick={() => setVisible((v) => !v)}
          className="text-xs text-gray-500 hover:text-gray-800 transition"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>

      {!visible && null}

      {visible && (
        <div className="space-y-4">
          {/* Input */}
          <form onSubmit={handleAdd} className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-200 shrink-0" />

            <div className="flex-1">
              <textarea
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition resize-none"
                placeholder={
                  auth.currentUser ? "Write a comment..." : "Sign in to comment"
                }
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={!auth.currentUser || submitting}
                rows={2}
              />

              <div className="flex justify-between items-center mt-2">
                {error && <span className="text-xs text-red-600">{error}</span>}

                <button
                  type="submit"
                  disabled={!auth.currentUser || submitting}
                  className={`px-4 py-1.5 text-xs font-medium rounded-md transition ${
                    submitting
                      ? "bg-gray-300 text-gray-500"
                      : "bg-gray-900 text-white hover:bg-black"
                  }`}
                >
                  {submitting ? "Posting..." : "Comment"}
                </button>
              </div>
            </div>
          </form>

          {/* Comment List */}
          <div className="space-y-4">
            {comments.length === 0 && (
              <div className="text-sm text-gray-500">No comments yet.</div>
            )}

            {comments.map((c) => (
              <div
                key={c.id}
                className={`flex gap-3 ${c._optimistic ? "opacity-70" : ""}`}
              >
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-gray-200 shrink-0" />

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="font-medium text-gray-800">
                      {c.authorEmail}
                    </span>
                    <span>•</span>
                    <span>
                      {c.createdAt && c.createdAt?.toDate
                        ? formatRelativeTime(c.createdAt.toDate())
                        : c._optimistic
                          ? "just now"
                          : ""}
                    </span>
                  </div>

                  <p className="text-sm text-gray-800 mt-1 leading-relaxed">
                    {c.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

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
