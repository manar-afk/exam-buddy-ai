/**
 * Progress Agent: Tracks student's topic coverage, quiz scores, strengths, and weaknesses.
 * Manages localStorage for persistent student progress without login.
 */

const STORAGE_KEY = "exam_buddy_progress";

const DEFAULT_STATE = {
  topicsLearned: {}, // e.g., { "photosynthesis": { title: "Photosynthesis", subject: "Science", completedAt: "..." } }
  quizzesAttempted: [], // e.g., [ { topicId: "photosynthesis", score: 3, maxScore: 4, date: "..." } ]
  badges: [], // e.g., ["first_steps"]
  strengths: [],
  weaknesses: []
};

const AVAILABLE_BADGES = [
  { id: "first_steps", title: "First Steps", desc: "Started your learning journey", icon: "🌱" },
  { id: "eager_reader", title: "Eager Reader", desc: "Read your first concept explanation", icon: "📚" },
  { id: "quiz_conqueror", title: "Quiz Conqueror", desc: "Attempted your first quiz", icon: "🏆" },
  { id: "perfect_score", title: "Perfect Score", desc: "Scored 100% on a quiz", icon: "⭐" },
  { id: "science_star", title: "Science Star", desc: "Completed a Science quiz", icon: "🧬" },
  { id: "math_genius", title: "Math Genius", desc: "Completed a Math quiz", icon: "📐" }
];

export const progressAgent = {
  /**
   * Loads progress state from localStorage.
   */
  loadProgress: () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        // Initialize state with first steps badge since onboarding must have happened
        const initialState = { ...DEFAULT_STATE, badges: ["first_steps"] };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialState));
        return initialState;
      }
      return JSON.parse(stored);
    } catch (e) {
      console.error("[Progress Agent] Error loading progress:", e);
      return DEFAULT_STATE;
    }
  },

  /**
   * Saves state.
   */
  saveProgress: (state) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error("[Progress Agent] Error saving progress:", e);
    }
  },

  /**
   * Records that a student read a topic.
   */
  recordTopicLearned: (topicId, title, subject, classLevel) => {
    console.log(`[Progress Agent] Recording topic learned: "${title}" (${subject})`);
    const state = progressAgent.loadProgress();

    if (!state.topicsLearned[topicId]) {
      state.topicsLearned[topicId] = {
        title,
        subject,
        classLevel,
        learnedAt: new Date().toISOString()
      };
    }

    // Award "eager_reader" badge
    if (!state.badges.includes("eager_reader")) {
      state.badges.push("eager_reader");
    }

    progressAgent.saveProgress(state);
    return progressAgent.analyzeProgress(state);
  },

  /**
   * Records a quiz attempt, calculates strengths/weaknesses, and checks badges.
   */
  recordQuizAttempt: (topicId, topicTitle, subject, score, maxScore) => {
    console.log(`[Progress Agent] Recording quiz: ${topicTitle}, score: ${score}/${maxScore}`);
    const state = progressAgent.loadProgress();

    state.quizzesAttempted.push({
      topicId,
      topicTitle,
      subject,
      score,
      maxScore,
      date: new Date().toISOString()
    });

    // Check badges
    if (!state.badges.includes("quiz_conqueror")) {
      state.badges.push("quiz_conqueror");
    }

    if (score === maxScore && !state.badges.includes("perfect_score")) {
      state.badges.push("perfect_score");
    }

    if (subject.toLowerCase() === "science" && !state.badges.includes("science_star")) {
      state.badges.push("science_star");
    }

    if ((subject.toLowerCase() === "mathematics" || subject.toLowerCase() === "maths") && !state.badges.includes("math_genius")) {
      state.badges.push("math_genius");
    }

    const updatedState = progressAgent.analyzeProgress(state);
    progressAgent.saveProgress(updatedState);
    return updatedState;
  },

  /**
   * Reset progress.
   */
  resetProgress: () => {
    const freshState = { ...DEFAULT_STATE, badges: ["first_steps"] };
    progressAgent.saveProgress(freshState);
    return progressAgent.analyzeProgress(freshState);
  },

  /**
   * Internal analyzer to determine strengths, weaknesses, and format dashboard stats.
   */
  analyzeProgress: (state) => {
    const subjectQuizzes = {}; // e.g., { Science: { score: X, max: Y, count: Z } }

    state.quizzesAttempted.forEach(q => {
      if (!subjectQuizzes[q.subject]) {
        subjectQuizzes[q.subject] = { score: 0, maxScore: 0, attempts: 0 };
      }
      subjectQuizzes[q.subject].score += q.score;
      subjectQuizzes[q.subject].maxScore += q.maxScore;
      subjectQuizzes[q.subject].attempts += 1;
    });

    const strengths = [];
    const weaknesses = [];

    Object.keys(subjectQuizzes).forEach(subj => {
      const record = subjectQuizzes[subj];
      const percentage = record.maxScore > 0 ? (record.score / record.maxScore) * 100 : 0;
      
      if (percentage >= 75) {
        strengths.push(`${subj} (${Math.round(percentage)}% accuracy)`);
      } else if (percentage < 50) {
        weaknesses.push(`${subj} (${Math.round(percentage)}% accuracy - needs revision)`);
      }
    });

    // Fallback default message if list is empty
    state.strengths = strengths.length > 0 ? strengths : ["Learning Active - Keep attempting quizzes!"];
    state.weaknesses = weaknesses.length > 0 ? weaknesses : ["No critical areas. Great job!"];

    return {
      ...state,
      dashboardStats: {
        totalLearned: Object.keys(state.topicsLearned).length,
        totalQuizzes: state.quizzesAttempted.length,
        averageAccuracy: state.quizzesAttempted.length > 0
          ? Math.round((state.quizzesAttempted.reduce((sum, q) => sum + (q.score / q.maxScore), 0) / state.quizzesAttempted.length) * 100)
          : 0,
        badgeCount: state.badges.length,
        badgesDetails: AVAILABLE_BADGES.map(b => ({
          ...b,
          unlocked: state.badges.includes(b.id)
        }))
      }
    };
  }
};
