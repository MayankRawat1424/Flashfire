"use client";
import { useRouter } from "next/navigation";

export default function RightSidebar({ posts = [] }) {
  // 🔥 Calculate score (likes - dislikes)
  const getScore = (post) =>
    Object.keys(post.likes || {}).length -
    Object.keys(post.dislikes || {}).length;

  // 🔥 Group by category
  const categoryMap = {};
  const router = useRouter();
  posts.forEach((post) => {
    const category = post.manualCategory || post.category || "Other";

    if (!categoryMap[category]) {
      categoryMap[category] = [];
    }

    categoryMap[category].push(post);
  });

  const topPosts = [...posts]
    .sort((a, b) => getScore(b) - getScore(a))
    .slice(0, 5);

  // 🔥 Get top post per category
  const trending = Object.entries(categoryMap)
    .map(([category, posts]) => {
      const topPost = posts.sort((a, b) => getScore(b) - getScore(a))[0];
      return { category, post: topPost };
    })
    .slice(0, 5); // limit

  return (
    <aside className="h-full">
      <div className="sticky top-20 h-[calc(100vh-5rem)] pl-4">
        <div className="border-l border-gray-200 pl-4">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">
            Trending Today
          </h3>

          <div className="space-y-4">
            {topPosts.map((post, index) => {
              const category = post.manualCategory || post.category || "Other";

              return (
                <div
                  key={post.id || index}
                  onClick={() => router.push(`/post/${post.id}`)}
                  className="group cursor-pointer p-2 rounded hover:bg-gray-100 transition"
                >
                  <div className="text-xs text-gray-400 mb-1">{category}</div>

                  <p className="text-sm font-medium text-gray-800 leading-snug group-hover:text-gray-900 transition">
                    {post.title || post.body.slice(0, 60)}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 text-xs text-gray-400">
            Real-time trends powered by user activity
          </div>
        </div>
      </div>
    </aside>
  );
}
