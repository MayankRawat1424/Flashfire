"use client";

import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import { auth } from "@/firebase/firebase";
import { signOut } from "firebase/auth";

export default function Navbar() {
  const { user } = useAuth();

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <nav className="w-full px-6 py-4 bg-gray-900 text-white flex justify-between items-center">
      {/* Left Logo */}
      <Link href="/" className="text-2xl font-bold">
        Flashfire
      </Link>

      {/* Right Navigation */}
      <div className="flex items-center gap-6">
        {/* When NO user is logged in */}
        {!user && (
          <>
            <Link
              href="/login"
              className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-700 transition"
            >
              Login
            </Link>

            <Link
              href="/signup"
              className="border border-blue-500 px-4 py-2 rounded hover:bg-blue-500 hover:text-black transition"
            >
              Sign Up
            </Link>
          </>
        )}

        {/* When user IS logged in */}
        {user && (
          <div className="flex items-center gap-4">
            <p className="text-gray-300">{user.email}</p>

            <button
              onClick={handleLogout}
              className="bg-red-600 px-4 py-2 rounded hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
