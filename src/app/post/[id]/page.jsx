"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db, auth } from "@/firebase/firebase";
import { toggleLike, toggleDislike } from "@/lib/postService";
import CommentSection from "../../../components/CommentSection";
import { useParams } from "next/navigation";

export default function PostPage() {
  const { id: postId } = useParams();

  const [post, setPost] = useState(null);
  const [loadingPost, setLoadingPost] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!postId) return;

    const ref = doc(db, "posts", postId);

    const unsub = onSnapshot(ref, (snap) => {
      if (!snap.exists()) {
        setErr("Post not found");
        setLoadingPost(false);
        return;
      }

      setPost({ id: snap.id, ...snap.data() });
      setErr("");
      setLoadingPost(false);
    });

    return () => unsub();
  }, [postId]);

  if (loadingPost) return <div className="p-6">Loading...</div>;
  if (err) return <div className="p-6 text-red-600">{err}</div>;
  if (!post) return <div className="p-6 text-gray-500">No post</div>;

  const uid = auth.currentUser?.uid;
  const liked = !!post.likes?.[uid];
  const disliked = !!post.dislikes?.[uid];

  const likeCount = Object.keys(post.likes || {}).length;
  const dislikeCount = Object.keys(post.dislikes || {}).length;
  const score = likeCount - dislikeCount;

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm">
        <div className="flex">
          {/* 🔼 Vote Column */}
          <div className="flex flex-col items-center px-4 py-6 border-r bg-gray-50 rounded-l-xl">
            <button
              onClick={() => toggleLike(post.id)}
              className={`text-xl transition ${
                liked ? "text-green-600" : "text-gray-400 hover:text-green-600"
              }`}
            >
              ▲
            </button>

            <span className="text-sm font-semibold text-gray-800 my-2">
              {score}
            </span>

            <button
              onClick={() => toggleDislike(post.id)}
              className={`text-xl transition ${
                disliked ? "text-red-600" : "text-gray-400 hover:text-red-600"
              }`}
            >
              ▼
            </button>
          </div>

          {/* 📄 Content */}
          <div className="flex-1 p-6">
            {/* Metadata */}
            <div className="text-xs text-gray-500 mb-2">
              Posted by{" "}
              <span className="font-medium text-gray-700">
                {post.authorEmail}
              </span>
            </div>

            {/* Title */}
            {post.title && (
              <h1 className="text-2xl font-bold text-gray-900">{post.title}</h1>
            )}

            {/* Body */}
            <p className="text-gray-700 mt-3 leading-relaxed">{post.body}</p>

            {/* 🔍 Verification Section */}
            {post.verdict && post.verdict !== "Unknown" && (
              <div className="mt-5 p-4 rounded-lg border bg-gray-50">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    Verification Result
                  </span>

                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded ${
                      post.verdict === "Likely True"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {post.verdict}
                  </span>
                </div>

                <p className="text-xs text-gray-500 mt-1">
                  Confidence: {(post.confidence || 0).toFixed(2)}
                </p>

                {post.supportingArticles?.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-gray-600 mb-1">
                      Supporting Sources:
                    </p>

                    <ul className="space-y-1">
                      {post.supportingArticles.slice(0, 5).map((a, i) => (
                        <li key={i}>
                          <a
                            href={a.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-blue-600 hover:underline"
                          >
                            {a.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* 💬 Comments */}
            <div className="mt-6 border-t pt-4">
              <CommentSection postId={postId} initiallyOpen={true} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
