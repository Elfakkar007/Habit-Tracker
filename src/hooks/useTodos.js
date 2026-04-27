// src/hooks/useTodos.js
/**
 * FIRESTORE SCHEMA:
 *
 * Daily todos (per tanggal):
 * users/{userId}/todos/{YYYY-MM-DD}/tasks/{taskId}
 *   - text: string
 *   - done: boolean
 *   - priority: "high" | "medium" | "low"
 *   - createdAt: timestamp
 *
 * Global todos (lintas hari, muncul terus sampai selesai):
 * users/{userId}/global-todos/{taskId}
 *   - text: string
 *   - done: boolean
 *   - priority: "high" | "medium" | "low"
 *   - createdAt: timestamp
 *   - completedAt: timestamp | null
 */

import { useState, useEffect, useCallback } from "react";
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { format } from "date-fns";

export function useTodos(userId, selectedDate) {
  const [dailyTodos, setDailyTodos] = useState([]);
  const [globalTodos, setGlobalTodos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Path key untuk tanggal yang dipilih, e.g. "2026-04-27"
  const dateKey = format(selectedDate, "yyyy-MM-dd");
  const dailyPath = `users/${userId}/todos/${dateKey}/tasks`;
  const globalPath = `users/${userId}/global-todos`;

  // ── Listener daily todos ──────────────────────────────────────────────────
  useEffect(() => {
    if (!userId) return;
    setLoading(true);

    const q = query(collection(db, dailyPath), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setDailyTodos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      (err) => {
        console.error("Daily todos error:", err);
        setLoading(false);
      }
    );
    return unsub;
  }, [userId, dateKey]);

  // ── Listener global todos ─────────────────────────────────────────────────
  useEffect(() => {
    if (!userId) return;

    const q = query(collection(db, globalPath), orderBy("createdAt", "asc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setGlobalTodos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error("Global todos error:", err)
    );
    return unsub;
  }, [userId]);

  // ── Add daily todo ────────────────────────────────────────────────────────
  const addDailyTodo = useCallback(
    async (text, priority = "medium") => {
      if (!text.trim()) return;
      const newId = `todo_${Date.now()}`;
      await setDoc(doc(db, dailyPath, newId), {
        text: text.trim(),
        done: false,
        priority,
        createdAt: serverTimestamp(),
      });
    },
    [dailyPath]
  );

  // ── Add global todo ───────────────────────────────────────────────────────
  const addGlobalTodo = useCallback(
    async (text, priority = "medium") => {
      if (!text.trim()) return;
      const newId = `gtodo_${Date.now()}`;
      await setDoc(doc(db, globalPath, newId), {
        text: text.trim(),
        done: false,
        priority,
        createdAt: serverTimestamp(),
        completedAt: null,
      });
    },
    [globalPath]
  );

  // ── Toggle daily todo ─────────────────────────────────────────────────────
  const toggleDailyTodo = useCallback(
    async (taskId, currentDone) => {
      await updateDoc(doc(db, dailyPath, taskId), { done: !currentDone });
    },
    [dailyPath]
  );

  // ── Toggle global todo ────────────────────────────────────────────────────
  // Global todo yang di-done akan hilang dari hari berikutnya
  const toggleGlobalTodo = useCallback(
    async (taskId, currentDone) => {
      await updateDoc(doc(db, globalPath, taskId), {
        done: !currentDone,
        completedAt: !currentDone ? serverTimestamp() : null,
      });
    },
    [globalPath]
  );

  // ── Delete daily todo ─────────────────────────────────────────────────────
  const deleteDailyTodo = useCallback(
    async (taskId) => {
      await deleteDoc(doc(db, dailyPath, taskId));
    },
    [dailyPath]
  );

  // ── Delete global todo ────────────────────────────────────────────────────
  const deleteGlobalTodo = useCallback(
    async (taskId) => {
      await deleteDoc(doc(db, globalPath, taskId));
    },
    [globalPath]
  );

  // Global todos yang ditampilkan:
  // - Semua yang belum done
  // - Yang sudah done HANYA jika completedAt-nya di tanggal yang sama dengan selectedDate
  const visibleGlobalTodos = globalTodos.filter((t) => {
    if (!t.done) return true;
    if (!t.completedAt) return false;
    const completedDate = format(t.completedAt.toDate(), "yyyy-MM-dd");
    return completedDate === dateKey;
  });

  return {
    dailyTodos,
    globalTodos: visibleGlobalTodos,
    loading,
    addDailyTodo,
    addGlobalTodo,
    toggleDailyTodo,
    toggleGlobalTodo,
    deleteDailyTodo,
    deleteGlobalTodo,
  };
}