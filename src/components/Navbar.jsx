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
    <nav className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/80 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="text-xl font-semibold tracking-tight text-gray-900 hover:opacity-80 transition"
        >
          Flashfire
        </Link>

        {/* Center Nav (optional but adds “corporate” feel) */}
        {/* <div className="hidden md:flex items-center gap-8 text-sm text-gray-600">
          <Link href="/#vision" className="hover:text-gray-900 transition">
            Vision
          </Link>
          <Link href="/#get-started" className="hover:text-gray-900 transition">
            Get Started
          </Link>
          <Link href="/#about" className="hover:text-gray-900 transition">
            About
          </Link>
        </div> */}

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Not logged in */}
          {!user && (
            <>
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-black transition"
              >
                Login
              </Link>

              <Link
                href="/signup"
                className="px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded-md hover:bg-black transition"
              >
                Sign Up
              </Link>
            </>
          )}

          {/* Logged in */}
          {user && (
            <div className="flex items-center gap-3">
              {/* Email badge */}
              <div className="hidden sm:flex px-3 py-1.5 rounded-md bg-gray-100 text-gray-700 text-xs border">
                {user.email}
              </div>

              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 transition"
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
