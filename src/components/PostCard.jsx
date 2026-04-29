"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/firebase/firebase";
import { toggleLike, toggleDislike } from "@/lib/postService";
import CommentSection from "../components/CommentSection";

export default function PostCard({ post }) {
  const router = useRouter();

  const [localPost, setLocalPost] = useState(post);
  const [commentsVisible, setCommentsVisible] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);
  const [dislikeLoading, setDislikeLoading] = useState(false);

  const uid = auth.currentUser?.uid;
  const liked = !!localPost.likes?.[uid];
  const disliked = !!localPost.dislikes?.[uid];

  useEffect(() => {
    setLocalPost(post);
  }, [post]);

  const likeCount = Object.keys(localPost.likes || {}).length;
  const dislikeCount = Object.keys(localPost.dislikes || {}).length;
  const score = likeCount - dislikeCount;

  const handleLike = async () => {
    if (!auth.currentUser) return alert("Sign in to like posts.");
    setLikeLoading(true);
    try {
      await toggleLike(post.id);
    } catch (err) {
      console.error(err);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleDislike = async () => {
    if (!auth.currentUser) return alert("Sign in to dislike posts.");
    setDislikeLoading(true);
    try {
      await toggleDislike(post.id);
    } catch (err) {
      console.error(err);
    } finally {
      setDislikeLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition mb-5">
      <div className="flex">
        {/* Vote Column */}
        <div className="flex flex-col items-center px-3 py-4 border-r bg-gray-50 rounded-l-xl">
          <button
            disabled={likeLoading}
            onClick={handleLike}
            className={`text-lg transition ${
              liked ? "text-green-600" : "text-gray-400 hover:text-green-600"
            }`}
          >
            ▲
          </button>

          <span className="text-sm font-semibold text-gray-800 my-1">
            {score}
          </span>

          <button
            disabled={dislikeLoading}
            onClick={handleDislike}
            className={`text-lg transition ${
              disliked ? "text-red-600" : "text-gray-400 hover:text-red-600"
            }`}
          >
            ▼
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-5">
          {/* Metadata */}
          <div className="text-xs text-gray-500 mb-2">
            Posted by{" "}
            <span className="font-medium text-gray-700">
              {localPost.authorEmail}
            </span>
          </div>

          {/* Title */}
          {localPost.title && (
            <h3
              onClick={() => router.push(`/post/${post.id}`)}
              className="text-lg font-semibold text-gray-900 cursor-pointer hover:underline"
            >
              {localPost.title}
            </h3>
          )}

          {(localPost.category || localPost.manualCategory) && (
            <div className="mt-2">
              <span
                className={`inline-block text-xs font-medium px-2 py-1 rounded ${
                  localPost.manualCategory
                    ? "bg-purple-100 text-purple-700" // user-selected
                    : "bg-blue-100 text-blue-700" // auto-detected
                }`}
              >
                {localPost.manualCategory || localPost.category}
              </span>
            </div>
          )}

          {/* Body */}
          <p
            onClick={() => router.push(`/post/${post.id}`)}
            className="text-sm text-gray-700 mt-2 leading-relaxed cursor-pointer"
          >
            {localPost.body}
          </p>

          {/* 🔍 Verification Section */}
          {localPost.verdict && localPost.verdict !== "Unknown" && (
            <div className="mt-4 p-3 rounded-lg border bg-gray-50">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Verification Result
                </span>

                <span
                  className={`text-xs font-semibold px-2 py-1 rounded ${
                    localPost.verdict === "Likely True"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {localPost.verdict}
                </span>
              </div>

              {/* Confidence */}
              <p className="text-xs text-gray-500 mt-1">
                Confidence: {(localPost.confidence || 0).toFixed(2)}
              </p>

              {/* Supporting Articles */}
              {localPost.supportingArticles?.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs font-medium text-gray-600 mb-1">
                    Supporting Sources:
                  </p>

                  <ul className="space-y-1">
                    {localPost.supportingArticles.slice(0, 3).map((a, i) => (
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

          {/* Actions */}
          <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
            <button
              onClick={() => setCommentsVisible(!commentsVisible)}
              className="hover:text-gray-900 transition"
            >
              {commentsVisible ? "Hide Comments" : "View Comments"}
            </button>

            <span>•</span>
            <span>{likeCount} likes</span>
            <span>•</span>
            <span>{dislikeCount} dislikes</span>
          </div>

          {/* Comments */}
          {commentsVisible && (
            <div className="mt-4">
              <CommentSection postId={post.id} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
