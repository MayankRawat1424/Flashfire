"use client";

const trendingNews = [
  {
    title: "AI-generated news spreading rapidly on social media",
    tag: "Technology",
  },
  {
    title: "Global markets react to unexpected policy shift",
    tag: "Finance",
  },
  {
    title: "New health misinformation trends emerging online",
    tag: "Health",
  },
  {
    title: "Debate grows over regulation of AI content",
    tag: "Politics",
  },
  {
    title: "Scientists warn about viral false claims",
    tag: "Science",
  },
];

export default function RightSidebar() {
  return (
    <aside className="h-full">
      <div className="sticky top-20 h-[calc(100vh-5rem)] pl-4">
        <div className="border-l border-gray-200 pl-4">
          {/* Header */}
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">
            Trending Today
          </h3>

          {/* News List */}
          <div className="space-y-4">
            {trendingNews.map((item, index) => (
              <div key={index} className="group cursor-pointer">
                {/* Tag */}
                <div className="text-xs text-gray-400 mb-1">{item.tag}</div>

                {/* Title */}
                <p className="text-sm font-medium text-gray-800 leading-snug group-hover:text-gray-900 transition">
                  {item.title}
                </p>
              </div>
            ))}
          </div>

          {/* Footer hint */}
          <div className="mt-6 text-xs text-gray-400">
            Real-time trends coming soon
          </div>
        </div>
      </div>
    </aside>
  );
}
