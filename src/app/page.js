"use client";

import { useEffect, useState } from "react";
import { listenLatestPosts } from "@/lib/postService";
import { useAuth } from "@/app/context/AuthContext";
import Navbar from "../components/Navbar";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";

export default function HomePage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Real-time listener for the posts feed
  useEffect(() => {
    const unsubscribe = listenLatestPosts((posts) => {
      setPosts(posts);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <>
      {" "}
      <Navbar />
      <div className="max-w-3xl mx-auto p-4">
        {/* Header */}

        <h1 className="text-2xl font-bold mb-4">Home Feed</h1>

        {/* Create Post Box */}
        {user ? (
          <div className="mb-6">
            <CreatePost />
          </div>
        ) : (
          <div className="mb-6 p-4 bg-yellow-50 border rounded text-sm">
            Please{" "}
            <a href="/signin" className="text-blue-600 underline">
              sign in
            </a>{" "}
            to create posts and interact.
          </div>
        )}

        {/* Posts */}
        {loading ? (
          <div className="text-center text-gray-500">Loading posts…</div>
        ) : posts.length === 0 ? (
          <div className="text-center text-gray-500">
            No posts yet. Be the first!
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
