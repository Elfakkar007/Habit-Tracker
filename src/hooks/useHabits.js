// src/hooks/useHabits.js
/**
 * FIRESTORE SCHEMA:
 *
 * users/{userId}/months/{YYYY-MM}/habits/{habitId}
 *   - id: string
 *   - name: string
 *   - color: string (hex)
 *   - order: number
 *   - createdAt: timestamp
 *   - completions: { [dayNumber: string]: boolean }
 *     e.g. { "1": true, "5": true, "12": false }
 *
 * This keeps each month's data isolated. Navigating months = different doc path.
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

export function useHabits(userId, currentDate) {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);

  // Monthly document key: "2026-04"
  const monthKey = format(currentDate, "yyyy-MM");
  const habitsPath = `users/${userId}/months/${monthKey}/habits`;

  // Real-time listener
  useEffect(() => {
    if (!userId) return;
    setLoading(true);

    const q = query(collection(db, habitsPath), orderBy("order", "asc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          completions: d.data().completions || {},
        }));
        setHabits(data);
        setLoading(false);
      },
      (err) => {
        console.error("Firestore error:", err);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [userId, monthKey]);

  /** Add a new habit */
  const addHabit = useCallback(
    async (name, color = "#22c55e") => {
      if (!name.trim()) return;
      const newId = `habit_${Date.now()}`;
      await setDoc(doc(db, habitsPath, newId), {
        id: newId,
        name: name.trim(),
        color,
        order: habits.length,
        completions: {},
        createdAt: serverTimestamp(),
      });
    },
    [habitsPath, habits.length]
  );

  /** Delete a habit */
  const deleteHabit = useCallback(
    async (habitId) => {
      await deleteDoc(doc(db, habitsPath, habitId));
    },
    [habitsPath]
  );

  /** Toggle a single day for a habit */
  const toggleDay = useCallback(
    async (habitId, day) => {
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return;
      const currentValue = habit.completions[String(day)] || false;
      await updateDoc(doc(db, habitsPath, habitId), {
        [`completions.${day}`]: !currentValue,
      });
    },
    [habitsPath, habits]
  );

  /** Rename a habit */
  const renameHabit = useCallback(
    async (habitId, newName) => {
      if (!newName.trim()) return;
      await updateDoc(doc(db, habitsPath, habitId), { name: newName.trim() });
    },
    [habitsPath]
  );

  return { habits, loading, addHabit, deleteHabit, toggleDay, renameHabit };
}