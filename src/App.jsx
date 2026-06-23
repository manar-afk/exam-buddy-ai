import React, { useState, useEffect } from 'react';
import { BookOpen, BarChart2, Settings as SettingsIcon, Search, AlertCircle, ArrowLeft } from 'lucide-react';
import Onboarding from './components/Onboarding';
import TutorPanel from './components/TutorPanel';
import QuizPanel from './components/QuizPanel';
import Dashboard from './components/Dashboard';
import SettingsPanel from './components/SettingsPanel';

// Agents
import { searchAgent } from './agents/searchAgent';
import { tutorAgent } from './agents/tutorAgent';
import { quizAgent } from './agents/quizAgent';
import { progressAgent } from './agents/progressAgent';

// Pre-defined suggestions based on class & subject for interactive guided learning
const SUGGESTIONS = {
  'Science': {
    '5': ['Water Cycle', 'Plants Life', 'Human Body'],
    '6': ['Photosynthesis', 'Components of Food', 'Sorting Materials'],
    '8': ['Force and Pressure', 'Cell Structure', 'Microorganisms'],
    '9': ["Newton's Laws", 'Matter in our Surroundings', 'Atoms and Molecules'],
    '10': ['Chemical Reactions', 'Life Processes', 'Light Reflection']
  },
  'Mathematics': {
    '5': ['Fractions', 'Decimals', 'Area and Perimeter'],
    '6': ['Integers', 'Ratio and Proportion', 'Basic Geometry'],
    '8': ['Linear Equations', 'Understanding Quadrilaterals', 'Squares and Square Roots'],
    '10': ['Trigonometry', 'Quadratic Equations', 'Arithmetic Progressions']
  },
  'English': {
    '4': ['Parts of Speech', 'Nouns and Verbs', 'Singular and Plural'],
    '6': ['Tenses', 'Active and Passive Voice', 'Direct and Indirect Speech']
  },
  'Social Studies': {
    '6': ['Ancient Civilizations', 'The Earth in the Solar System', 'Maps'],
    '8': ['Climate Change', 'The Indian Constitution', 'Resources and Development'],
    '10': ['Nationalism in India', 'Resources and Development', 'Federalism']
  }
};

export default function App() {
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [config, setConfig] = useState({
    isDemo: true,
    apiKey: '',
    class: '6',
    subject: 'Science',
    language: 'en'
  });
  const [activeTab, setActiveTab] = useState('learn'); // 'learn' | 'dashboard' | 'settings'

  // Learning Hub States
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTopic, setCurrentTopic] = useState(null);
  const [topicData, setTopicData] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [isQuizActive, setIsQuizActive] = useState(false);

  // Agent Flow States
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [error, setError] = useState(null);

  // Progress States
  const [progress, setProgress] = useState({
    topicsLearned: {},
    quizzesAttempted: [],
    badges: [],
    strengths: [],
    weaknesses: [],
    dashboardStats: { totalLearned: 0, totalQuizzes: 0, averageAccuracy: 0, badgeCount: 0, badgesDetails: [] }
  });

  // Load configuration and progress on mount
  useEffect(() => {
    const savedConfig = localStorage.getItem('exam_buddy_config');
    if (savedConfig) {
      const parsed = JSON.parse(savedConfig);
      setConfig(parsed);
      setIsOnboarded(true);
    }
    
    // Load initial progress
    const loadedProgress = progressAgent.loadProgress();
    setProgress(loadedProgress);
  }, []);

  const handleOnboardingComplete = (details) => {
    const newConfig = {
      ...config,
      class: details.class,
      subject: details.subject,
      language: details.language
    };
    setConfig(newConfig);
    localStorage.setItem('exam_buddy_config', JSON.stringify(newConfig));
    setIsOnboarded(true);

    // Initialise progress load to unlock first steps badge
    const loadedProgress = progressAgent.loadProgress();
    setProgress(loadedProgress);
  };

  const handleUpdateConfig = (newConfig) => {
    setConfig(newConfig);
    localStorage.setItem('exam_buddy_config', JSON.stringify(newConfig));
  };

  const handleResetProgress = () => {
    const cleared = progressAgent.resetProgress();
    setProgress(cleared);
    setCurrentTopic(null);
    setTopicData(null);
    setQuizQuestions([]);
    setIsQuizActive(false);
    setActiveTab('learn');
  };

  const triggerSearch = async (queryText) => {
    if (!queryText.trim()) return;
    setError(null);
    setLoading(true);
    setCurrentTopic(null);
    setTopicData(null);
    setQuizQuestions([]);
    setIsQuizActive(false);

    try {
      // 1. Run Search Agent
      setLoadingStatus('Search Agent: Finding trusted educational resources...');
      const searchResult = await searchAgent.search(
        queryText,
        config.class,
        config.subject,
        config.language,
        config.apiKey
      );

      // 2. Run Tutor Agent
      setLoadingStatus('Tutor Agent: Simplifying concepts and creating explanations...');
      const tutorResult = await tutorAgent.explain(
        searchResult,
        config.class,
        config.subject,
        config.language,
        config.apiKey
      );

      // 3. Run Quiz Agent
      setLoadingStatus('Quiz Agent: Generating practice questions...');
      const generatedQuiz = await quizAgent.generateQuiz(
        searchResult.topic,
        tutorResult.explanation,
        config.class,
        config.subject,
        config.language,
        config.apiKey,
        searchResult.isDemo ? searchResult.data : null
      );

      // Save states
      setTopicData(tutorResult);
      setQuizQuestions(generatedQuiz);
      setCurrentTopic(searchResult.topic);

      // 4. Update Progress Agent (Reading completed)
      const updatedProgress = progressAgent.recordTopicLearned(
        searchResult.topic,
        tutorResult.title,
        config.subject,
        config.class
      );
      setProgress(updatedProgress);

    } catch (err) {
      console.error(err);
      setError(err.message || 'Something went wrong. Please check your network.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    triggerSearch(searchQuery);
  };

  const handleQuizComplete = (score, maxScore) => {
    // Record quiz attempt via progress agent
    const updatedProgress = progressAgent.recordQuizAttempt(
      currentTopic,
      topicData.title,
      config.subject,
      score,
      maxScore
    );
    setProgress(updatedProgress);
  };

  const handleBackToLesson = () => {
    setIsQuizActive(false);
  };

  const getSuggestionsList = () => {
    const subjectSuggestions = SUGGESTIONS[config.subject];
    if (!subjectSuggestions) return ['Photosynthesis', 'Fractions', 'Newton\'s Laws'];
    
    // Check specific class suggestions
    if (subjectSuggestions[config.class]) {
      return subjectSuggestions[config.class];
    }

    // Default class list fallback
    const classesAvailable = Object.keys(subjectSuggestions);
    const closestClass = classesAvailable.reduce((prev, curr) => 
      Math.abs(curr - config.class) < Math.abs(prev - config.class) ? curr : prev
    );
    return subjectSuggestions[closestClass];
  };

  if (!isOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="app-container">
      {/* Sticky Header */}
      <header className="main-header">
        <div className="app-branding" onClick={() => {
          setCurrentTopic(null);
          setIsQuizActive(false);
          setActiveTab('learn');
        }}>
          <span className="app-logo">🎓</span>
          <h1 className="app-title">Exam Buddy AI</h1>
        </div>
        <div className="header-meta-tags">
          <span className="meta-badge">Class {config.class}</span>
          <span className="meta-badge lang-badge capitalize">{config.language}</span>
          {config.isDemo && <span className="meta-badge demo-badge">Demo</span>}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        {activeTab === 'learn' && (
          <div className="learn-tab-view">
            {/* Search/Query panel if not viewing a lesson or taking a quiz */}
            {!currentTopic && !loading && (
              <div className="learn-hub-welcome fade-in">
                <h2>Hello Friend! What do you want to learn today?</h2>
                <p className="subtitle">Type a topic or question, and your AI Exam Buddy will explain it to you!</p>

                <form onSubmit={handleSearchSubmit} className="search-section mt-4">
                  <div className="search-box-row">
                    <input
                      type="text"
                      className="search-input"
                      placeholder={`Enter any topic (e.g. ${getSuggestionsList()[0] || 'gravity'})...`}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button type="submit" className="search-btn" aria-label="Search">
                      <Search size={20} />
                    </button>
                  </div>
                </form>

                {error && (
                  <div className="alert-box warning-alert mt-4 flex items-center">
                    <AlertCircle className="alert-icon" size={18} />
                    <p>{error}</p>
                  </div>
                )}

                <div className="suggestions-box mt-4">
                  <h3 className="suggestions-title">Suggested Topics for you:</h3>
                  <div className="suggestions-list">
                    {getSuggestionsList().map((sug, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSearchQuery(sug);
                          triggerSearch(sug);
                        }}
                        className="suggestion-pill"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>

                {config.isDemo && (
                  <div className="alert-box warning-alert mt-6">
                    <AlertCircle size={20} className="alert-icon" />
                    <div>
                      <strong>Demo Mode Active:</strong> Try clicking one of the preloaded topics above (like <strong>Photosynthesis</strong> or <strong>Newton's Laws</strong>) to test the app instantly! To search and learn any custom topic, toggle to <strong>API Mode</strong> in the Settings tab.
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Loading Panel */}
            {loading && (
              <div className="loading-panel card fade-in">
                <div className="spinner"></div>
                <div className="loading-agent-status">{loadingStatus}</div>
                <div className="loading-desc">Fetching details, formatting language, and tailoring for Class {config.class}...</div>
              </div>
            )}

            {/* Lesson Display Panel */}
            {currentTopic && !isQuizActive && !loading && (
              <div className="lesson-container">
                <button
                  onClick={() => {
                    setCurrentTopic(null);
                    setSearchQuery('');
                  }}
                  className="btn-secondary mb-4 flex items-center gap-2"
                >
                  <ArrowLeft size={16} /> Back to Search / वापस जाएं
                </button>
                <TutorPanel
                  topicData={topicData}
                  onStartQuiz={() => setIsQuizActive(true)}
                />
              </div>
            )}

            {/* Quiz Display Panel */}
            {currentTopic && isQuizActive && !loading && (
              <div className="quiz-container">
                <button
                  onClick={() => setIsQuizActive(false)}
                  className="btn-secondary mb-4 flex items-center gap-2"
                >
                  <ArrowLeft size={16} /> Back to Lesson / पाठ देखें
                </button>
                <QuizPanel
                  quizQuestions={quizQuestions}
                  topicTitle={topicData.title}
                  subject={config.subject}
                  config={config}
                  onQuizComplete={handleQuizComplete}
                  onBackToLesson={handleBackToLesson}
                />
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <Dashboard
            progressData={progress}
            onSelectTopic={(title) => {
              setActiveTab('learn');
              triggerSearch(title);
            }}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPanel
            config={config}
            onUpdateConfig={handleUpdateConfig}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* Navigation Footer */}
      <footer className="footer-nav">
        <button
          onClick={() => {
            setActiveTab('learn');
            setIsQuizActive(false);
          }}
          className={`nav-tab ${activeTab === 'learn' ? 'active' : ''}`}
        >
          <BookOpen className="nav-tab-icon" size={20} />
          <span>Learn / सीखें</span>
        </button>
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
        >
          <BarChart2 className="nav-tab-icon" size={20} />
          <span>Dashboard / प्रगति</span>
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`nav-tab ${activeTab === 'settings' ? 'active' : ''}`}
        >
          <SettingsIcon className="nav-tab-icon" size={20} />
          <span>Settings / सेटिंग्स</span>
        </button>
      </footer>
    </div>
  );
}
