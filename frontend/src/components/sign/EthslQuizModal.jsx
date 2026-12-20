import React, { useState, useMemo, useCallback } from 'react';
import { X, Trophy, Sparkles, CheckCircle2, XCircle, RotateCcw, ArrowRight } from 'lucide-react';

function buildQuestion(signs, previousId = null) {
  if (!signs || signs.length < 4) return null;
  const pool = previousId && signs.length > 4
    ? signs.filter((s) => (s._id || s.id || s.gloss) !== previousId)
    : signs;
  const target = pool[Math.floor(Math.random() * pool.length)];
  const targetKey = target._id || target.id || target.gloss;

  const distractors = signs
    .filter((s) => (s._id || s.id || s.gloss) !== targetKey)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  const options = [target, ...distractors].sort(() => Math.random() - 0.5);
  return { target, options };
}

export default function EthslQuizModal({ signs, onClose, onAnswerRecorded }) {
  const [question, setQuestion] = useState(() => buildQuestion(signs));
  const [selectedKey, setSelectedKey] = useState(null);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);

  const targetKey = useMemo(() => {
    if (!question) return null;
    return question.target._id || question.target.id || question.target.gloss;
  }, [question]);

  const handleSelect = (option) => {
    if (selectedKey !== null) return;
    const key = option._id || option.id || option.gloss;
    setSelectedKey(key);
    setAttempts((a) => a + 1);
    const correct = key === targetKey;
    const nextStreak = correct ? streak + 1 : 0;
    if (correct) {
      setScore((s) => s + 1);
      setStreak(nextStreak);
    } else {
      setStreak(0);
    }
    if (onAnswerRecorded) {
      onAnswerRecorded(question.target, correct, nextStreak);
    }
  };

  const handleNext = useCallback(() => {
    setSelectedKey(null);
    setQuestion(buildQuestion(signs, targetKey));
  }, [signs, targetKey]);

  const handleReset = () => {
    setSelectedKey(null);
    setScore(0);
    setAttempts(0);
    setStreak(0);
    setQuestion(buildQuestion(signs));
  };

  if (!question) return null;

  const { target, options } = question;
  const isCorrect = selectedKey === targetKey;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">EthSL Practice Quiz</h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
              <Trophy className="w-3.5 h-3.5" />
              <span>{score}/{attempts}</span>
            </span>
            {streak >= 2 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">
                {streak}x Streak
              </span>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors"
              aria-label="Close Quiz"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Prompt */}
        <div className="p-6 space-y-5">
          {target.videoUrl && (
            <div className="rounded-2xl overflow-hidden bg-slate-950 aspect-video border border-slate-200">
              <video
                src={target.videoUrl}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              Which EthSL sign matches this gesture?
            </span>
            <p className="text-sm text-slate-800 font-medium leading-relaxed">
              {target.description || target.meaning || target.signKeypointsDescription || 'Identify the sign.'}
            </p>
            <span className="inline-block text-[11px] font-semibold text-slate-500 capitalize">
              Category: {target.category}
            </span>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {options.map((opt) => {
              const key = opt._id || opt.id || opt.gloss;
              const isSelected = selectedKey === key;
              const isAnswer = key === targetKey;

              let btnStyle = 'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-slate-800';
              if (selectedKey !== null) {
                if (isAnswer) {
                  btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                } else if (isSelected) {
                  btnStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                } else {
                  btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-70';
                }
              }

              return (
                <button
                  key={key}
                  onClick={() => handleSelect(opt)}
                  disabled={selectedKey !== null}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                >
                  <div>
                    <div className="text-base font-bold font-ethiopic">{opt.gloss}</div>
                    <div className="text-xs font-medium opacity-80">{opt.english}</div>
                  </div>
                  {selectedKey !== null && isAnswer && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {selectedKey !== null && isSelected && !isAnswer && (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Score</span>
            </button>

            {selectedKey !== null && (
              <div className="flex items-center gap-3">
                <span className={`text-xs font-bold ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {isCorrect ? 'Correct!' : `Answer: ${target.gloss} (${target.english})`}
                </span>
                <button
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  <span>Next Sign</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
