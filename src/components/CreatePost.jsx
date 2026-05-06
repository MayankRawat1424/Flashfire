"use client";

import { useState } from "react";
import { createPost } from "@/lib/postService";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";

export default function CreatePost({ redirectAfter = null, onPostCreated }) {
  const { user } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [manualCategory, setManualCategory] = useState("");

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
    if (v) return setError(v);

    if (!user) return setError("You must be signed in to post.");

    setLoading(true);
    try {
      await createPost({
        title: title.trim(),
        body: body.trim(),
        manualCategory,
      });

      setTitle("");
      setBody("");
      setManualCategory("");

      if (onPostCreated) {
        onPostCreated();
      }

      redirectAfter ? router.push(redirectAfter) : router.refresh();
    } catch (err) {
      setError(err?.message || "Failed to create post.");
    } finally {
      setLoading(false);
    }
  };

  // Not logged in
  if (!user) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-2">Create a post</h3>
        <p className="text-sm text-gray-600">
          Please{" "}
          <a href="/login" className="text-gray-900 font-medium underline">
            sign in
          </a>{" "}
          to create a post.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-5"
    >
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Create a post</h3>
        <p className="text-sm text-gray-500">
          Share information, ask questions, or flag suspicious content.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-md">
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label className="text-sm font-medium text-gray-700">
          Title (optional)
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Short, descriptive title"
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition"
          maxLength={300}
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700">
          Category (optional)
        </label>

        <select
          value={manualCategory}
          onChange={(e) => setManualCategory(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition"
        >
          <option value="">Auto-detect</option>
          <option value="Politics">Politics</option>
          <option value="Technology">Technology</option>
          <option value="Health">Health</option>
          <option value="World">World</option>
          <option value="Science">Science</option>
          <option value="Finance">Finance</option>
        </select>
      </div>

      {/* Body */}
      <div>
        <label className="text-sm font-medium text-gray-700">Body</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write your post here..."
          className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm min-h-[140px] focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-gray-900 transition resize-none"
          required
          maxLength={2000}
        />
        <div className="text-xs text-gray-500 mt-1 text-right">
          {body.length}/2000
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            setTitle("");
            setBody("");
            setError("");
          }}
          className="text-sm text-gray-500 hover:text-gray-700 transition"
        >
          Reset
        </button>

        <button
          type="submit"
          disabled={loading}
          className={`px-5 py-2 text-sm font-medium rounded-md transition ${
            loading
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-gray-900 text-white hover:bg-black"
          }`}
        >
          {loading ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
}
