"use client";

const categories = [
  "All",
  "Politics",
  "Technology",
  "Health",
  "World",
  "Science",
  "Finance",
];

export default function Sidebar({ selected, onSelect }) {
  return (
    <aside className="h-full">
      <div className="sticky top-20 h-[calc(100vh-5rem)] flex flex-col justify-between pr-4">
        {/* Top Section */}
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4 px-2">
            Categories
          </h3>

          <nav className="space-y-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => onSelect?.(cat)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition ${
                  selected === cat
                    ? "bg-gray-900 text-white"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                {cat}
              </button>
            ))}
          </nav>
        </div>

        {/* Bottom Section (future area) */}
        {/* <div className="text-xs text-gray-400 px-2">
          <p>More features coming soon</p>
        </div> */}
      </div>
    </aside>
  );
}
