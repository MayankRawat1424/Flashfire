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

  // Keep UI in sync with Firestore real-time updates
  useEffect(() => {
    setLocalPost(post);
  }, [post]);

  // Score = likes - dislikes
  const likeCount = Object.keys(localPost.likes || {}).length;
  const dislikeCount = Object.keys(localPost.dislikes || {}).length;
  const score = likeCount - dislikeCount;

  // Like handler (optimistic)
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

  // Dislike handler (optimistic)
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
    <div className="bg-white p-4 rounded shadow mb-4 border">
      <div className="flex gap-4">
        {/* Left Column: Upvote / Downvote */}
        <div className="flex flex-col items-center pr-4 border-r">
          <button
            disabled={likeLoading}
            onClick={handleLike}
            className={`text-2xl transition ${
              liked ? "text-green-600" : "text-gray-500 hover:text-green-600"
            }`}
          >
            ↑
          </button>

          <span className="font-semibold text-sm">{score}</span>

          <button
            disabled={dislikeLoading}
            onClick={handleDislike}
            className={`text-2xl transition ${
              disliked ? "text-red-600" : "text-gray-500 hover:text-red-600"
            }`}
          >
            ↓
          </button>
        </div>

        {/* Right side: Content */}
        <div className="flex-1">
          {/* Title (clickable) */}
          {localPost.title && (
            <h3
              onClick={() => router.push(`/post/${post.id}`)}
              className="text-lg font-bold cursor-pointer hover:underline"
            >
              {localPost.title}
            </h3>
          )}

          {/* Body */}
          <p
            onClick={() => router.push(`/post/${post.id}`)}
            className="text-gray-800 cursor-pointer"
          >
            {localPost.body}
          </p>

          {/* Metadata */}
          <div className="text-xs text-gray-500 mt-2">
            Posted by{" "}
            <span className="font-medium">{localPost.authorEmail}</span>
          </div>

          {/* Comments Toggle */}
          <button
            onClick={() => setCommentsVisible(!commentsVisible)}
            className="text-sm text-blue-600 hover:underline mt-3"
          >
            {commentsVisible ? "Hide Comments" : "Show Comments"}
          </button>

          {/* Comment Section */}
          {commentsVisible && (
            <div className="mt-3">
              <CommentSection postId={post.id} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
