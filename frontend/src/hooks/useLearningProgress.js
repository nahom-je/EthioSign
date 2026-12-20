import { useState, useCallback, useEffect } from 'react';
import { getSignKey } from './useFavorites';

const STORAGE_KEY = 'ethiosign_learning_progress';

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

const DEFAULT_PROGRESS = {
  learnedKeys: [],
  bestQuizStreak: 0,
  totalCorrect: 0,
  totalAttempts: 0,
  dailyStreak: 0,
  lastPracticeDate: null,
};

function readProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      learnedKeys: Array.isArray(parsed?.learnedKeys) ? parsed.learnedKeys : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function computeNextStreak(prevDate, prevStreak) {
  const today = getTodayKey();
  if (prevDate === today) return Math.max(prevStreak, 1);
  if (prevDate === getYesterdayKey()) return prevStreak + 1;
  return 1;
}

export function useLearningProgress() {
  const [progress, setProgress] = useState(readProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  const isLearned = useCallback(
    (sign) => progress.learnedKeys.includes(getSignKey(sign)),
    [progress.learnedKeys]
  );

  const toggleLearned = useCallback((sign) => {
    const key = getSignKey(sign);
    if (!key) return;
    setProgress((prev) => {
      const exists = prev.learnedKeys.includes(key);
      const learnedKeys = exists
        ? prev.learnedKeys.filter((k) => k !== key)
        : [...prev.learnedKeys, key];
      return {
        ...prev,
        learnedKeys,
        dailyStreak: exists ? prev.dailyStreak : computeNextStreak(prev.lastPracticeDate, prev.dailyStreak),
        lastPracticeDate: exists ? prev.lastPracticeDate : getTodayKey(),
      };
    });
  }, []);

  const recordQuizAnswer = useCallback((sign, isCorrect, currentStreak = 0) => {
    const key = getSignKey(sign);
    setProgress((prev) => {
      const learnedKeys =
        isCorrect && key && !prev.learnedKeys.includes(key)
          ? [...prev.learnedKeys, key]
          : prev.learnedKeys;
      return {
        ...prev,
        learnedKeys,
        totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        totalAttempts: prev.totalAttempts + 1,
        bestQuizStreak: Math.max(prev.bestQuizStreak, currentStreak),
        dailyStreak: computeNextStreak(prev.lastPracticeDate, prev.dailyStreak),
        lastPracticeDate: getTodayKey(),
      };
    });
  }, []);

  return {
    learnedCount: progress.learnedKeys.length,
    bestQuizStreak: progress.bestQuizStreak,
    totalCorrect: progress.totalCorrect,
    totalAttempts: progress.totalAttempts,
    dailyStreak: progress.dailyStreak,
    isLearned,
    toggleLearned,
    recordQuizAnswer,
  };
}
