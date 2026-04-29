"use client";

import { useEffect, useState } from "react";
import { listenLatestPosts } from "@/lib/postService";
import { useAuth } from "@/app/context/AuthContext";
import Navbar from "../components/Navbar";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";
import Home from "@/components/Home";
import Topics from "@/components/Topics";
import Trending from "@/components/Trending";

export default function HomePage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = listenLatestPosts((posts) => {
      setPosts(posts);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* <Home /> */}

      <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-5 gap-6">
        <div className="hidden lg:block col-span-1 border-r border-gray-200 pr-2">
          <Topics />
        </div>

        <div className="col-span-5 lg:col-span-3">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">Home Feed</h1>
            <p className="text-sm text-gray-500">
              Explore discussions and help identify misinformation.
            </p>
          </div>

          {user ? (
            <div className="mb-8">
              <CreatePost />
            </div>
          ) : (
            <div className="mb-8 p-4 bg-yellow-50 border border-yellow-200 rounded-md text-sm text-yellow-800">
              Please{" "}
              <a href="/login" className="font-medium underline">
                sign in
              </a>{" "}
              to create posts and interact.
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-10">
              <div className="text-sm text-gray-500 animate-pulse">
                Loading posts...
              </div>
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12 bg-white border border-gray-200 rounded-xl">
              <p className="text-gray-600 mb-2">No posts yet.</p>
              <p className="text-sm text-gray-400">
                Be the first to start a discussion.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>

        <div className="hidden lg:block col-span-1 border-l border-gray-200 pl-2">
          <Trending />
        </div>
      </div>
    </div>
  );
}
