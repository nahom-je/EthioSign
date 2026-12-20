import React, { useState, useEffect } from 'react';
import { X, Hand, Play, Pause, RotateCcw } from 'lucide-react';
import { LATIN_FINGERSPELLING, FIDEL_BASE_SIGNS } from '../../data/ethslFingerspelling';

export default function FingerspellingModal({ onClose }) {
  const [tab, setTab] = useState('latin'); // 'latin' | 'fidel'
  const [word, setWord] = useState('NAHOM');
  const [selectedChar, setSelectedChar] = useState(LATIN_FINGERSPELLING[0]);
  const [playIndex, setPlayIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);

  const spellChars = word
    .toUpperCase()
    .split('')
    .filter((ch) => /[A-Z]/.test(ch));

  useEffect(() => {
    if (!isPlaying || spellChars.length === 0) return;
    const timer = setTimeout(() => {
      if (playIndex + 1 < spellChars.length) {
        const next = playIndex + 1;
        setPlayIndex(next);
        const found = LATIN_FINGERSPELLING.find((item) => item.char === spellChars[next]);
        if (found) setSelectedChar(found);
      } else {
        setIsPlaying(false);
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [isPlaying, playIndex, spellChars]);

  const handleTogglePlay = () => {
    if (spellChars.length === 0) return;
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    const startIdx = playIndex >= spellChars.length - 1 || playIndex < 0 ? 0 : playIndex;
    setPlayIndex(startIdx);
    const found = LATIN_FINGERSPELLING.find((item) => item.char === spellChars[startIdx]);
    if (found) setSelectedChar(found);
    setIsPlaying(true);
  };

  const items = tab === 'latin' ? LATIN_FINGERSPELLING : FIDEL_BASE_SIGNS;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <Hand className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                EthSL Fingerspelling &amp; Fidel Guide
              </h2>
              <p className="text-xs text-slate-500">
                Spell names, places, and words not in the dictionary
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200 text-slate-500"
            aria-label="Close fingerspelling guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Interactive Name / Word Speller */}
          <div className="bg-indigo-50/70 border border-indigo-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <input
                type="text"
                value={word}
                onChange={(e) => {
                  setIsPlaying(false);
                  setPlayIndex(-1);
                  setWord(e.target.value);
                }}
                placeholder="Type a name or word to spell (A-Z)..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-indigo-200 text-sm font-semibold text-slate-900 focus:outline-hidden focus:border-indigo-500"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  disabled={spellChars.length === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Step Spell'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setPlayIndex(-1);
                  }}
                  className="p-2 rounded-xl bg-white border border-indigo-200 text-slate-600 hover:bg-slate-50"
                  aria-label="Reset playback"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {spellChars.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {spellChars.map((ch, idx) => {
                  const active = idx === playIndex;
                  return (
                    <button
                      key={`${ch}-${idx}`}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setPlayIndex(idx);
                        const found = LATIN_FINGERSPELLING.find((item) => item.char === ch);
                        if (found) setSelectedChar(found);
                      }}
                      className={`w-9 h-9 rounded-lg text-sm font-extrabold transition-all ${
                        active
                          ? 'bg-indigo-600 text-white scale-110 shadow-sm'
                          : 'bg-white text-indigo-700 border border-indigo-200 hover:border-indigo-400'
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected Handshape Cue */}
          {selectedChar && (
            <div className="bg-slate-900 text-white rounded-2xl p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center text-2xl font-extrabold shrink-0">
                {selectedChar.char}
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                  Handshape Guide {selectedChar.roman ? `(${selectedChar.roman})` : ''}
                </div>
                <p className="text-sm text-slate-100 mt-0.5">{selectedChar.cue}</p>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => {
                setTab('latin');
                setSelectedChar(LATIN_FINGERSPELLING[0]);
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                tab === 'latin'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              A–Z Alphabet (26)
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('fidel');
                setSelectedChar(FIDEL_BASE_SIGNS[0]);
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                tab === 'fidel'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Ethiopic Fidel Core ({FIDEL_BASE_SIGNS.length})
            </button>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 gap-2.5">
            {items.map((item) => {
              const isSelected = selectedChar?.char === item.char;
              return (
                <button
                  key={item.char}
                  type="button"
                  onClick={() => setSelectedChar(item)}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 hover:bg-indigo-50 text-slate-800 border-slate-200'
                  }`}
                >
                  <div className="text-lg font-extrabold">{item.char}</div>
                  {item.roman && (
                    <div
                      className={`text-[10px] font-semibold ${
                        isSelected ? 'text-indigo-100' : 'text-slate-400'
                      }`}
                    >
                      {item.roman}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
