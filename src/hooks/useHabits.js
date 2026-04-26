// src/hooks/useHabits.js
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

// Cache di memori — bertahan selama session, reset kalau refresh
const habitCache = {};

export function useHabits(userId, currentDate) {
  const monthKey = format(currentDate, "yyyy-MM");
  const habitsPath = `users/${userId}/months/${monthKey}/habits`;

  // Kalau bulan ini sudah pernah dibuka, pakai cache → tidak loading
  const [habits, setHabits] = useState(habitCache[monthKey] || []);
  const [loading, setLoading] = useState(!habitCache[monthKey]);

  useEffect(() => {
    if (!userId) return;

    // Hanya tampilkan loading kalau belum ada cache untuk bulan ini
    if (!habitCache[monthKey]) setLoading(true);

    const q = query(collection(db, habitsPath), orderBy("order", "asc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          completions: d.data().completions || {},
        }));

        // Simpan ke cache supaya bulan ini instan kalau dikunjungi lagi
        habitCache[monthKey] = data;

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

  const deleteHabit = useCallback(
    async (habitId) => {
      await deleteDoc(doc(db, habitsPath, habitId));
    },
    [habitsPath]
  );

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

  const renameHabit = useCallback(
    async (habitId, newName) => {
      if (!newName.trim()) return;
      await updateDoc(doc(db, habitsPath, habitId), { name: newName.trim() });
    },
    [habitsPath]
  );

  return { habits, loading, addHabit, deleteHabit, toggleDay, renameHabit };
}