"use client";

import {
  collection,
  doc,
  setDoc,
  addDoc,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  runTransaction,
} from "firebase/firestore";
import { db, auth } from "@/firebase/firebase";

// CREATE POST
// export async function createPost({ title = "", body = "" }) {
//   const user = auth.currentUser;
//   if (!user) throw new Error("Not authenticated");

//   const postRef = doc(collection(db, "posts"));

//   await setDoc(postRef, {
//     title,
//     body,
//     authorId: user.uid,
//     authorEmail: user.email || "",
//     createdAt: serverTimestamp(),
//     likes: {},
//     dislikes: {},
//   });

//   return postRef.id;
// }

// export async function createPost({ title = "", body = "" }) {
//   const user = auth.currentUser;
//   if (!user) throw new Error("Not authenticated");

//   const postRef = doc(collection(db, "posts"));

//   // 🔹 Step 1: Call your FastAPI backend
//   let verification = null;

//   try {
//     const res = await fetch("http://127.0.0.1:8000/verify", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         text: `${title} ${body}`,
//       }),
//     });

//     verification = await res.json();
//   } catch (err) {
//     console.error("Verification API failed:", err);
//   }

//   // 🔹 Step 2: Store everything in Firebase
//   await setDoc(postRef, {
//     title,
//     body,
//     authorId: user.uid,
//     authorEmail: user.email || "",
//     createdAt: serverTimestamp(),

//     // 🔥 NEW FIELDS
//     verification: verification || null,
//     verdict: verification?.verdict || "Unknown",
//     confidence: verification?.top_score || 0,
//     supportingArticles: verification?.articles || [],

//     likes: {},
//     dislikes: {},
//   });

//   return postRef.id;
// }

export async function createPost({
  title = "",
  body = "",
  manualCategory = "",
}) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");

  const postRef = doc(collection(db, "posts"));

  // 🔹 Step 1: Create post immediately
  await setDoc(postRef, {
    title,
    body,
    authorId: user.uid,
    authorEmail: user.email || "",
    createdAt: serverTimestamp(),
    manualCategory: manualCategory || null,
    verdict: "Pending",
    confidence: 0,
    supportingArticles: [],
    verificationStatus: "pending",

    likes: {},
    dislikes: {},
  });

  // 🔹 Step 2: Verify in background
  verifyPost(postRef.id, title, body);

  return postRef.id;
}

async function verifyPost(postId, title, body) {
  try {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 8000);

    const res = await fetch("http://127.0.0.1:8000/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: `${title} ${body}`,
      }),
      signal: controller.signal,
    });

    const data = await res.json();

    const ref = doc(db, "posts", postId);

    await setDoc(
      ref,
      {
        verdict: data.verdict,
        confidence: data.top_score,
        supportingArticles: data.articles,
        verificationStatus: "done",
      },
      { merge: true },
    );
  } catch (err) {
    console.error("Verification failed:", err);

    const ref = doc(db, "posts", postId);
    await setDoc(ref, { verificationStatus: "failed" }, { merge: true });
  }
}

// exports.verifyOnLikeThreshold = onDocumentUpdated(
//   "posts/{postId}",
//   async (event) => {
//     const before = event.data.before.data();
//     const after = event.data.after.data();

//     const prevLikes = Object.keys(before.likes || {}).length;
//     const newLikes = Object.keys(after.likes || {}).length;

//     const THRESHOLD = 5;

//     // Trigger only when crossing threshold
//     if (prevLikes < THRESHOLD && newLikes >= THRESHOLD) {
//       // Avoid duplicate verification
//       if (after.verdict) return;

//       try {
//         const res = await fetch("http://your-fastapi-url/verify", {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             text: `${after.title} ${after.body}`,
//           }),
//         });

//         const data = await res.json();

//         await event.data.after.ref.update({
//           verdict: data.verdict,
//           confidence: data.top_score,
//           supportingArticles: data.articles,
//         });
//       } catch (err) {
//         console.error("Verification failed:", err);
//       }
//     }
//   },
// );

// REAL-TIME POSTS

export function listenLatestPosts(onUpdate) {
  const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));

  return onSnapshot(q, (snap) => {
    const posts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    onUpdate(posts);
  });
}

// LIKE
export async function toggleLike(postId) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");

  const ref = doc(db, "posts", postId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("Post not found");

    const data = snap.data();
    const likes = { ...(data.likes || {}) };
    const dislikes = { ...(data.dislikes || {}) };

    const liked = !!likes[user.uid];
    const disliked = !!dislikes[user.uid];

    if (liked) {
      delete likes[user.uid];
    } else {
      likes[user.uid] = true;
      if (disliked) delete dislikes[user.uid];
    }

    tx.update(ref, { likes, dislikes });
  });
}

// DISLIKE
export async function toggleDislike(postId) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");

  const ref = doc(db, "posts", postId);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("Post not found");

    const data = snap.data();
    const likes = { ...(data.likes || {}) };
    const dislikes = { ...(data.dislikes || {}) };

    const liked = !!likes[user.uid];
    const disliked = !!dislikes[user.uid];

    if (disliked) {
      delete dislikes[user.uid];
    } else {
      dislikes[user.uid] = true;
      if (liked) delete likes[user.uid];
    }

    tx.update(ref, { likes, dislikes });
  });
}

// ADD COMMENT (THIS IS THE PART YOU WERE MISSING)
export async function addComment(postId, text) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");

  const commentsRef = collection(db, "posts", postId, "comments");

  return await addDoc(commentsRef, {
    body: text,
    authorId: user.uid,
    authorEmail: user.email || "",
    createdAt: serverTimestamp(),
  });
}

// LISTEN COMMENTS
export function listenComments(postId, onUpdate) {
  const q = query(
    collection(db, "posts", postId, "comments"),
    orderBy("createdAt", "asc"),
  );

  return onSnapshot(q, (snap) => {
    const comments = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    onUpdate(comments);
  });
}
