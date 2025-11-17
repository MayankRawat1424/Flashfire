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
export async function createPost({ title = "", body = "" }) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");

  const postRef = doc(collection(db, "posts"));

  await setDoc(postRef, {
    title,
    body,
    authorId: user.uid,
    authorEmail: user.email || "",
    createdAt: serverTimestamp(),
    likes: {},
    dislikes: {},
  });

  return postRef.id;
}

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
    orderBy("createdAt", "asc")
  );

  return onSnapshot(q, (snap) => {
    const comments = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    onUpdate(comments);
  });
}
