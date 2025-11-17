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
    <nav className="mb-2 pt-2 sticky top-0 z-50 w-full  backdrop-blur-md border-b ">
      <div className=" mx-auto px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-purple-400 text-transparent bg-clip-text hover:opacity-90 transition"
        >
          Flashfire
        </Link>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Not logged in */}
          {!user && (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition font-medium shadow-sm hover:shadow-blue-500/30"
              >
                Login
              </Link>

              <Link
                href="/signup"
                className="px-4 py-2 rounded-lg border border-blue-400 text-blue-300 hover:bg-blue-500 hover:text-white transition font-medium shadow-sm hover:shadow-blue-400/40"
              >
                Sign Up
              </Link>
            </>
          )}

          {/* Logged in */}
          {user && (
            <div className="flex items-center gap-3">
              {/* Optional profile badge */}
              {/* 
              <div className="hidden sm:flex px-3 py-1 rounded-full bg-gray-800/70 border border-gray-700 text-gray-300 text-sm">
                {user.email}
              </div>
              */}

              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-md bg-red-600 hover:bg-red-700 transition font-medium shadow-sm hover:shadow-red-500/30"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
