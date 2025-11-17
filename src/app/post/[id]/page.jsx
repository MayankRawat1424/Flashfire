"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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

    setLoadingPost(true);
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

  const score =
    Object.keys(post.likes || {}).length -
    Object.keys(post.dislikes || {}).length;

  return (
    <div className="max-w-3xl mx-auto p-4">
      <div className="bg-white p-6 rounded shadow flex gap-6">
        {/* Vote Section */}
        <div className="flex flex-col items-center border-r pr-4">
          <button
            onClick={() => toggleLike(post.id)}
            className={`text-2xl ${liked ? "text-green-600" : ""}`}
          >
            ↑
          </button>
          <div>{score}</div>
          <button
            onClick={() => toggleDislike(post.id)}
            className={`text-2xl ${disliked ? "text-red-600" : ""}`}
          >
            ↓
          </button>
        </div>

        {/* Post Content */}
        <div className="flex-1">
          {post.title && (
            <h1 className="text-2xl font-bold mb-2">{post.title}</h1>
          )}
          <p className="text-gray-800">{post.body}</p>

          <div className="text-xs text-gray-500 mt-4">
            Posted by {post.authorEmail}
          </div>

          {/* Full Comments */}
          <div className="mt-6">
            <CommentSection postId={postId} initiallyOpen={true} />
          </div>
        </div>
      </div>
    </div>
  );
}
