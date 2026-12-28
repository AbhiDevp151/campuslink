import { useEffect, useState } from "react";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import Avatar from "../../components/Avatar";
import { Heart, MessageCircle, Send } from "lucide-react";

const CATEGORIES = ["All", "Interview Experience", "Prep Tip", "Announcement", "General"];

const isLikedByUser = (likes, userId) =>
  Array.isArray(likes) &&
  likes.some((entry) => String(entry?._id || entry) === String(userId));

const CampusFeed = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState("All");
  const [content, setContent] = useState("");
  const [postCategory, setPostCategory] = useState("Interview Experience");
  const [commentMap, setCommentMap] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const userId = user?._id || user?.id;

  const fetchPosts = async () => {
    try {
      const { data } = await api.get("/posts");
      setPosts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post("/posts", { content, category: postCategory });
      const created = data?.post || data;
      const hydrated = {
        ...created,
        author:
          created?.author && typeof created.author === "object" && created.author.name
            ? created.author
            : { _id: userId, name: user?.name, avatar: user?.avatar },
        likes: Array.isArray(created?.likes) ? created.likes : [],
        comments: Array.isArray(created?.comments) ? created.comments : [],
      };
      setPosts((prev) => [hydrated, ...prev]);
      setContent("");
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (postId) => {
    const targetPost = posts.find((p) => p._id === postId);
    if (!targetPost || !userId) return;

    const previousLikes = Array.isArray(targetPost.likes) ? targetPost.likes : [];
    const alreadyLiked = isLikedByUser(previousLikes, userId);
    const optimisticLikes = alreadyLiked
      ? previousLikes.filter((entry) => String(entry?._id || entry) !== String(userId))
      : [...previousLikes, userId];

    setPosts((prev) =>
      prev.map((p) => (p._id === postId ? { ...p, likes: optimisticLikes } : p))
    );

    try {
      const { data } = await api.patch(`/posts/${postId}/like`);
      const payload = data?.post || data;
      if (Array.isArray(payload?.likes)) {
        setPosts((prev) =>
          prev.map((p) => (p._id === postId ? { ...p, likes: payload.likes } : p))
        );
      }
    } catch (err) {
      console.error(err);
      setPosts((prev) =>
        prev.map((p) => (p._id === postId ? { ...p, likes: previousLikes } : p))
      );
    }
  };

  const handleComment = async (e, postId) => {
    e.preventDefault();
    const text = commentMap[postId]?.trim();
    if (!text) return;

    try {
      const { data } = await api.post(`/posts/${postId}/comment`, { text });
      const payload = data?.post || data;

      setPosts((prev) =>
        prev.map((p) => {
          if (p._id !== postId) return p;

          if (Array.isArray(payload?.comments)) {
            const mergedComments = payload.comments.map((c, idx) => {
              const existing = p.comments?.[idx];
              if (c?.user && typeof c.user === "object" && c.user.name) return c;
              if (existing?.user && typeof existing.user === "object") {
                return { ...c, user: existing.user };
              }
              if (String(c?.user?._id || c?.user) === String(userId)) {
                return { ...c, user: { _id: userId, name: user?.name, avatar: user?.avatar } };
              }
              return c;
            });
            return { ...p, comments: mergedComments };
          }

          if (Array.isArray(payload)) {
            return { ...p, comments: payload };
          }

          const newComment = {
            _id: payload?._id || `${Date.now()}`,
            text: payload?.text || text,
            user:
              payload?.user && typeof payload.user === "object" && payload.user.name
                ? payload.user
                : { _id: userId, name: user?.name, avatar: user?.avatar },
          };

          return { ...p, comments: [...(p.comments || []), newComment] };
        })
      );

      setCommentMap((prev) => ({ ...prev, [postId]: "" }));
    } catch (err) {
      console.error(err);
    }
  };

  const filtered =
    category === "All" ? posts : posts.filter((p) => p.category === category);

  return (
    <main className="max-w-4xl mx-auto px-4 py-7 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Campus Feed
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Share interview experiences, DSA prep tips, and placement updates with your batch.
        </p>
      </div>

      <form onSubmit={handleCreatePost} className="glass-shell rounded-2xl p-5 space-y-3">
        <div className="flex items-start gap-3">
          <Avatar name={user?.name} src={user?.avatar} size="md" />
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share an interview round, OA question, or prep tip..."
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-teal-600"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <select
            value={postCategory}
            onChange={(e) => setPostCategory(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 outline-none"
          >
            {CATEGORIES.filter((c) => c !== "All").map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={submitting || !content.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            {submitting ? "Posting..." : "Post"}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
              category === c
                ? "bg-teal-700 text-white"
                : "bg-white/75 dark:bg-slate-800/75 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-center text-sm text-slate-500 dark:text-slate-400 py-8">
          Loading campus feed...
        </p>
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No posts yet. Be the first to share!
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((post) => {
            const liked = isLikedByUser(post.likes, userId);
            return (
              <div key={post._id} className="glass-card rounded-2xl p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={post.author?.name || "Student"} src={post.author?.avatar} size="md" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {post.author?.name || "Student"}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/70 text-teal-700 dark:text-teal-300 shrink-0">
                    {post.category || "General"}
                  </span>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line">
                  {post.content}
                </p>

                <div className="flex items-center gap-4 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                  <button
                    type="button"
                    onClick={() => handleLike(post._id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition ${
                      liked
                        ? "text-rose-500"
                        : "text-slate-500 dark:text-slate-400 hover:text-rose-500"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${liked ? "fill-rose-500" : ""}`} />
                    {post.likes?.length || 0}
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <MessageCircle className="w-4 h-4" />
                    {post.comments?.length || 0} Comments
                  </span>
                </div>

                {post.comments?.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {post.comments.map((c, idx) => (
                      <div
                        key={c._id || idx}
                        className="px-3 py-2 rounded-xl bg-white/70 dark:bg-slate-800/70 text-xs flex items-start gap-2.5"
                      >
                        <Avatar name={c.user?.name || "Peer"} src={c.user?.avatar} size="xs" />
                        <div className="pt-0.5">
                          <span className="font-semibold text-slate-900 dark:text-white mr-1.5">
                            {c.user?.name || "Peer"}:
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">{c.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={(e) => handleComment(e, post._id)} className="flex gap-2">
                  <input
                    type="text"
                    value={commentMap[post._id] || ""}
                    onChange={(e) =>
                      setCommentMap((prev) => ({ ...prev, [post._id]: e.target.value }))
                    }
                    placeholder="Write a comment..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-white/85 dark:bg-slate-800/85 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white outline-none focus:border-teal-600"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    Reply
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default CampusFeed;