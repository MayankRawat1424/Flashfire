import React from "react";

export default function HomePage() {
  return (
    <div className="bg-gray-50 text-gray-900">
      {/* Hero Section */}
      <section className="min-h-[80vh] flex flex-col justify-center items-center text-center px-6">
        <h1 className="text-4xl md:text-6xl font-bold mb-6">
          Fight Fake News with Community Intelligence
        </h1>
        <p className="text-lg md:text-xl max-w-2xl mb-8 text-gray-600">
          A Reddit-style platform where users collaborate to detect, analyze,
          and expose misinformation in real time.
        </p>

        <div className="flex gap-4">
          <button className="px-6 py-3 bg-black text-white rounded-2xl hover:bg-gray-800 transition">
            Get Started
          </button>
          <button className="px-6 py-3 border border-gray-300 rounded-2xl hover:bg-gray-100 transition">
            Learn More
          </button>
        </div>
      </section>

      {/* Vision Section */}
      <section className="py-20 px-6 bg-white text-center">
        <h2 className="text-3xl font-semibold mb-6">Our Vision</h2>
        <p className="max-w-3xl mx-auto text-gray-600 text-lg">
          We aim to build a transparent and community-driven ecosystem where
          misinformation is challenged through evidence, discussion, and
          collaborative verification.
        </p>
      </section>

      {/* Features / Get Started */}
      <section className="py-20 px-6 bg-gray-100">
        <h2 className="text-3xl font-semibold text-center mb-12">
          Get Started
        </h2>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {[
            {
              title: "Post Content",
              desc: "Share news or suspicious information for community review.",
            },
            {
              title: "Analyze & Discuss",
              desc: "Engage in discussions, provide sources, and fact-check claims.",
            },
            {
              title: "Vote & Verify",
              desc: "Upvote credible insights and help surface the truth.",
            },
          ].map((item, index) => (
            <div
              key={index}
              className="p-6 bg-white rounded-2xl shadow hover:shadow-lg transition"
            >
              <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
              <p className="text-gray-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Auth Section */}
      <section className="py-20 px-6 bg-white text-center">
        <h2 className="text-3xl font-semibold mb-6">Join the Platform</h2>
        <p className="text-gray-600 mb-8">
          Start contributing to a more informed world today.
        </p>

        <div className="flex justify-center gap-4">
          <button className="px-6 py-3 bg-black text-white rounded-2xl hover:bg-gray-800 transition">
            Log In
          </button>
          <button className="px-6 py-3 border border-gray-300 rounded-2xl hover:bg-gray-100 transition">
            Sign Up
          </button>
        </div>
      </section>

      {/* About Us */}
      <section className="py-20 px-6 bg-gray-100 text-center">
        <h2 className="text-3xl font-semibold mb-6">About Us</h2>
        <p className="max-w-3xl mx-auto text-gray-600 text-lg">
          We are building a platform inspired by Reddit but focused on truth and
          accountability. By combining crowd-sourced analysis with structured
          discussions, we aim to make information more reliable and transparent.
        </p>
      </section>

      {/* Footer */}
      <footer className="py-6 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()} TruthNet. All rights reserved.
      </footer>
    </div>
  );
}
