import React, { useState, useMemo } from 'react';
import {
  Zap,
  Volume2,
  Maximize2,
  X,
  AlertTriangle,
  HeartPulse,
  Bus,
  ShoppingBag,
  MessageCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { useSettings } from '../context/SettingsContext';

const CUSTOM_PHRASES_KEY = 'ethiosign_custom_quick_phrases';

const QUICK_CATEGORIES = [
  { id: 'all', label: 'All Cards', icon: Zap },
  { id: 'emergency', label: 'Emergency & Medical', icon: HeartPulse },
  { id: 'everyday', label: 'Everyday & Greetings', icon: MessageCircle },
  { id: 'transport', label: 'Transport & Directions', icon: Bus },
  { id: 'shopping', label: 'Shopping & Services', icon: ShoppingBag },
];

const DEFAULT_PHRASES = [
  {
    id: 'qp-1',
    category: 'emergency',
    amharic: 'እርዳታ እፈልጋለሁ',
    english: 'I need help',
    urgent: true,
  },
  {
    id: 'qp-2',
    category: 'emergency',
    amharic: 'እባክዎ ዶክተር ይጥሩ',
    english: 'Please call a doctor',
    urgent: true,
  },
  {
    id: 'qp-3',
    category: 'emergency',
    amharic: 'መስማት የተሳነኝ ነኝ — እባክዎ ይጻፉልኝ',
    english: 'I am Deaf — please write it down for me',
    urgent: true,
  },
  {
    id: 'qp-4',
    category: 'everyday',
    amharic: 'ሰላም! እንደምን አሉ?',
    english: 'Hello! How are you?',
  },
  {
    id: 'qp-5',
    category: 'everyday',
    amharic: 'አመሰግናለሁ',
    english: 'Thank you very much',
  },
  {
    id: 'qp-6',
    category: 'everyday',
    amharic: 'እባክዎ ቀስ ብለው ይናገሩ',
    english: 'Please speak slowly',
  },
  {
    id: 'qp-7',
    category: 'transport',
    amharic: 'ይህ አውቶቡስ ወዴት ይሄዳል?',
    english: 'Where does this bus go?',
  },
  {
    id: 'qp-8',
    category: 'transport',
    amharic: 'እዚህ መውረድ እፈልጋለሁ',
    english: 'I want to get off here',
  },
  {
    id: 'qp-9',
    category: 'shopping',
    amharic: 'ዋጋው ስንት ነው?',
    english: 'How much does this cost?',
  },
  {
    id: 'qp-10',
    category: 'shopping',
    amharic: 'ደረሰኝ እፈልጋለሁ',
    english: 'I would like a receipt',
  },
];

function loadCustomPhrases() {
  try {
    const raw = localStorage.getItem(CUSTOM_PHRASES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function QuickPhrasesPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [fullscreenCard, setFullscreenCard] = useState(null);
  const [customPhrases, setCustomPhrases] = useState(loadCustomPhrases);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAmharic, setNewAmharic] = useState('');
  const [newEnglish, setNewEnglish] = useState('');
  const [newCategory, setNewCategory] = useState('everyday');

  const { speak } = useSpeechSynthesis();
  const { speechRate } = useSettings();

  const allPhrases = useMemo(
    () => [...customPhrases, ...DEFAULT_PHRASES],
    [customPhrases]
  );

  const visiblePhrases = useMemo(() => {
    if (selectedCategory === 'all') return allPhrases;
    return allPhrases.filter((p) => p.category === selectedCategory);
  }, [allPhrases, selectedCategory]);

  const handleAddPhrase = (e) => {
    e.preventDefault();
    if (!newAmharic.trim() && !newEnglish.trim()) return;
    const item = {
      id: `custom-${Date.now()}`,
      category: newCategory,
      amharic: newAmharic.trim() || newEnglish.trim(),
      english: newEnglish.trim() || newAmharic.trim(),
      custom: true,
    };
    const updated = [item, ...customPhrases];
    setCustomPhrases(updated);
    try {
      localStorage.setItem(CUSTOM_PHRASES_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
    setNewAmharic('');
    setNewEnglish('');
    setShowAddForm(false);
  };

  const handleDeleteCustom = (id) => {
    const updated = customPhrases.filter((p) => p.id !== id);
    setCustomPhrases(updated);
    try {
      localStorage.setItem(CUSTOM_PHRASES_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Instant Communication
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Quick Phraseboard &amp; Emergency Cards
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Tap any card to display it full-screen for someone nearby or play it aloud with speech synthesis.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Card</span>
        </button>
      </div>

      {/* Add Custom Phrase Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddPhrase}
          className="bg-white rounded-2xl border border-blue-200 p-5 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Amharic Text
            </label>
            <input
              type="text"
              value={newAmharic}
              onChange={(e) => setNewAmharic(e.target.value)}
              placeholder="e.g. ውሃ እፈልጋለሁ"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-hidden"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              English Meaning
            </label>
            <input
              type="text"
              value={newEnglish}
              onChange={(e) => setNewEnglish(e.target.value)}
              placeholder="e.g. I need water"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-blue-500 focus:outline-hidden"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Category
            </label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:border-blue-500 focus:outline-hidden"
            >
              {QUICK_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white"
            >
              Save Card
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {QUICK_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                active
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Phrase Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visiblePhrases.map((phrase) => (
          <div
            key={phrase.id}
            onClick={() => setFullscreenCard(phrase)}
            className={`rounded-2xl border p-5 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4 ${
              phrase.urgent
                ? 'bg-rose-50/70 border-rose-200 hover:border-rose-400'
                : 'bg-white border-slate-200 hover:border-blue-400'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    phrase.urgent
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {phrase.urgent && <AlertTriangle className="w-3 h-3" />}
                  {phrase.category}
                </span>
                {phrase.custom && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCustom(phrase.id);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    aria-label="Delete custom card"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <h3
                className="text-xl font-bold text-slate-900 leading-snug"
                style={{ fontFamily: "'Noto Sans Ethiopic', serif" }}
              >
                {phrase.amharic}
              </h3>
              <p className="text-sm font-medium text-slate-600">{phrase.english}</p>
            </div>

            <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speak(phrase.english, { rate: speechRate });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Speak</span>
              </button>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Show Fullscreen</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen Display Modal */}
      {fullscreenCard && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setFullscreenCard(null)}
        >
          <div
            className={`max-w-2xl w-full rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-2xl border-4 ${
              fullscreenCard.urgent
                ? 'bg-rose-50 border-rose-500'
                : 'bg-white border-blue-600'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setFullscreenCard(null)}
                className="p-2 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700"
                aria-label="Close fullscreen card"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p
              className="text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight"
              style={{ fontFamily: "'Noto Sans Ethiopic', serif" }}
            >
              {fullscreenCard.amharic}
            </p>
            <p className="text-xl sm:text-2xl font-semibold text-slate-600">
              {fullscreenCard.english}
            </p>

            <div className="pt-4 flex justify-center">
              <button
                type="button"
                onClick={() => speak(fullscreenCard.english, { rate: speechRate })}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md"
              >
                <Volume2 className="w-5 h-5" />
                <span>Speak Aloud</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
