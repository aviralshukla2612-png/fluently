"use client";

import { useState, useEffect, useCallback, useTransition, useMemo } from "react";
import {
  getItem,
  subscribeToStorage,
  STORAGE_KEYS,
} from "./storage.js";
import {
  recordActivity,
  calculateStreak,
  calculateModuleStats,
  getWeeklyActivity,
} from "./progressService.js";

const INITIAL_STREAK = {
  currentStreak: 0,
  longestStreak: 0,
  hasPracticedToday: false,
  activeDaysCount: 0,
};

/**
 * React hook to consume and reactively update learning progress
 */
export function useProgress() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [activities, setActivities] = useState([]);
  const [, startTransition] = useTransition();

  const loadData = useCallback(() => {
    const storedActivities = getItem(STORAGE_KEYS.ACTIVITIES, []);
    const safeActivities = Array.isArray(storedActivities) ? storedActivities : [];
    startTransition(() => {
      setActivities((prev) =>
        prev.length === 0 && safeActivities.length === 0 ? prev : safeActivities
      );
      setIsLoaded(true);
    });
  }, []);

  useEffect(() => {
    loadData();

    // Subscribe to storage changes across components and browser windows
    const unsubscribe = subscribeToStorage((key) => {
      if (!key || key === STORAGE_KEYS.ACTIVITIES) {
        loadData();
      }
    });

    return () => {
      unsubscribe();
    };
  }, [loadData]);

  const logActivity = useCallback(
    (activityInput) => {
      try {
        const record = recordActivity(activityInput);
        loadData();
        return record;
      } catch (err) {
        console.error("[useProgress] Failed to record activity:", err);
        return null;
      }
    },
    [loadData]
  );

  // Memoize derived objects so downstream hooks/effects keep stable references
  const streak = useMemo(
    () => (isLoaded ? calculateStreak(activities) : INITIAL_STREAK),
    [isLoaded, activities]
  );

  const stats = useMemo(() => calculateModuleStats(activities), [activities]);

  const weeklyActivity = useMemo(
    () => (isLoaded ? getWeeklyActivity(activities) : []),
    [isLoaded, activities]
  );

  return {
    isLoaded,
    activities,
    streak,
    stats,
    weeklyActivity,
    logActivity,
    refreshProgress: loadData,
  };
}
