import React, { useEffect, useState } from 'react';
import { v3Api } from '../services/v3Api';
import { Review } from '../types/v3';
import { NotebookPen, Smile, Frown, Award, Flame, Calendar, CheckCircle2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const ReviewPage: React.FC = () => {
  const { showToast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [reviewType, setReviewType] = useState<'DAILY' | 'WEEKLY'>('DAILY');
  const [moodRating, setMoodRating] = useState(4);
  const [productivityRating, setProductivityRating] = useState(4);
  const [wins, setWins] = useState('');
  const [challenges, setChallenges] = useState('');
  const [lessonLearned, setLessonLearned] = useState('');
  const [focusForTomorrow, setFocusForTomorrow] = useState('');

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const data = await v3Api.getReviews();
      setReviews(data || []);
    } catch (err) {
      console.error('Failed to load reviews', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await v3Api.createReview({
        reviewType,
        reviewDate: new Date().toISOString().split('T')[0],
        moodRating,
        productivityRating,
        wins,
        challenges,
        lessonLearned,
        focusForTomorrow,
      });
      showToast('Reflection saved!', 'success');
      setWins('');
      setChallenges('');
      setLessonLearned('');
      setFocusForTomorrow('');
      fetchReviews();
    } catch (err) {
      showToast('Failed to submit review', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-amber-950 via-stone-900 to-stone-950 p-6 md:p-8 rounded-3xl text-white shadow-xl">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold">
            <NotebookPen className="w-3.5 h-3.5" />
            <span>Structured Reflection Prompts</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight">Daily & Weekly Reviews</h1>
          <p className="text-stone-300 text-xs md:text-sm max-w-xl">
            Reflect on key wins, identify friction points, capture lessons learned, and set intentions for tomorrow.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Review Form */}
        <div className="bg-white dark:bg-stone-900 p-6 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-4">
          <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">New Reflection Entry</h3>

          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReviewType('DAILY')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  reviewType === 'DAILY' ? 'bg-amber-600 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                }`}
              >
                Daily Review
              </button>
              <button
                type="button"
                onClick={() => setReviewType('WEEKLY')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  reviewType === 'WEEKLY' ? 'bg-amber-600 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                }`}
              >
                Weekly Review
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Mood Rating (1-5)</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={moodRating}
                  onChange={(e) => setMoodRating(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
                <span className="text-xs font-bold text-amber-600">{moodRating} / 5</span>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Productivity (1-5)</label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={productivityRating}
                  onChange={(e) => setProductivityRating(Number(e.target.value))}
                  className="w-full accent-amber-600"
                />
                <span className="text-xs font-bold text-amber-600">{productivityRating} / 5</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Key Wins</label>
              <textarea
                rows={2}
                value={wins}
                onChange={(e) => setWins(e.target.value)}
                placeholder="What went exceptionally well?"
                className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Challenges & Friction Points</label>
              <textarea
                rows={2}
                value={challenges}
                onChange={(e) => setChallenges(e.target.value)}
                placeholder="Where did you get stuck or lose focus?"
                className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Focus for Tomorrow / Next Week</label>
              <textarea
                rows={2}
                value={focusForTomorrow}
                onChange={(e) => setFocusForTomorrow(e.target.value)}
                placeholder="Top priority intention..."
                className="w-full px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-sm resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm shadow-md transition-all"
            >
              Save Reflection
            </button>
          </form>
        </div>

        {/* Previous Reviews History */}
        <div className="bg-white dark:bg-stone-900 p-6 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-4">
          <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">Reflection History</h3>

          {reviews.length > 0 ? (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {reviews.map((r) => (
                <div key={r.id} className="p-4 rounded-2xl border border-stone-200/60 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/40 space-y-2">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">{r.reviewType}</span>
                    <span className="text-stone-400">{r.reviewDate}</span>
                  </div>
                  {r.wins && <p className="text-xs text-stone-700 dark:text-stone-300 font-medium"><strong>Wins:</strong> {r.wins}</p>}
                  {r.focusForTomorrow && <p className="text-xs text-stone-700 dark:text-stone-300"><strong>Focus:</strong> {r.focusForTomorrow}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-stone-400 text-xs">
              No reflections logged yet. Complete your first daily review above!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
