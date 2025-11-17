"use client";

import { useState } from "react";
import { createPost } from "@/lib/postService";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";

export default function CreatePost({ redirectAfter = null }) {
  const { user } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Basic client-side validation
  const validate = () => {
    if (!body.trim()) return "Post body cannot be empty.";
    if (body.length > 2000) return "Post body must be 2000 characters or less.";
    if (title.length > 300) return "Title must be 300 characters or less.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    if (!user) {
      setError("You must be signed in to post.");
      return;
    }

    setLoading(true);
    try {
      await createPost({ title: title.trim(), body: body.trim() });

      // Clear inputs (optimistic)
      setTitle("");
      setBody("");

      // Optionally redirect to a page (e.g., / or /dashboard or single post if your createPost returns id)
      if (redirectAfter) {
        router.push(redirectAfter);
      } else {
        // refresh current route so feed shows new post (Next 13+)
        router.refresh();
      }
    } catch (err) {
      console.error("Create post error:", err);
      setError(err?.message || "Failed to create post.");
    } finally {
      setLoading(false);
    }
  };

  // Simple UI shown when user isn't signed in
  if (!user) {
    return (
      <div className="bg-white p-4 rounded shadow">
        <h3 className="font-semibold mb-2">Create a post</h3>
        <p className="text-sm text-gray-600 mb-3">
          Please{" "}
          <a href="/signin" className="text-blue-600 underline">
            sign in
          </a>{" "}
          to create a post.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-3">Create a post</h3>

      {error && (
        <div role="alert" className="text-sm text-red-600 mb-3">
          {error}
        </div>
      )}

      <label className="block mb-2">
        <span className="text-sm text-gray-700">Title (optional)</span>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Short, descriptive title"
          className="mt-1 block w-full rounded border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          maxLength={300}
          aria-label="Post title"
        />
      </label>

      <label className="block mb-3">
        <span className="text-sm text-gray-700">Body</span>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your post here..."
          className="mt-1 block w-full rounded border px-3 py-2 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-400"
          required
          maxLength={2000}
          aria-label="Post body"
        />
      </label>

      <div className="flex items-center justify-between gap-4">
        <div className="text-sm text-gray-500">{body.length}/2000</div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={loading}
            className={`px-4 py-2 rounded text-white ${
              loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
            }`}
            aria-disabled={loading}
          >
            {loading ? "Posting…" : "Post"}
          </button>

          <button
            type="button"
            onClick={() => {
              setTitle("");
              setBody("");
              setError("");
            }}
            className="px-3 py-2 rounded border hover:bg-gray-50"
          >
            Reset
          </button>
        </div>
      </div>
    </form>
  );
}
