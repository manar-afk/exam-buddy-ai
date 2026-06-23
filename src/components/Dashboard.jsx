import React from 'react';
import { Award, BookOpen, BarChart2, CheckCircle2, ChevronRight, Activity, ShieldCheck, ShieldAlert } from 'lucide-react';

export default function Dashboard({ progressData, onSelectTopic }) {
  const { topicsLearned, quizzesAttempted, strengths, weaknesses, dashboardStats } = progressData;
  const { totalLearned, totalQuizzes, averageAccuracy, badgeCount, badgesDetails } = dashboardStats;

  const topicsList = Object.values(topicsLearned);

  return (
    <div className="dashboard-view fade-in">
      <div className="section-header-row mb-4">
        <BarChart2 className="text-primary" size={24} />
        <h2>Your Progress Dashboard / प्रगति डैशबोर्ड</h2>
      </div>

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card card">
          <div className="metric-icon bg-primary-light text-primary">📚</div>
          <div className="metric-details">
            <span className="metric-val">{totalLearned}</span>
            <span className="metric-label">Topics Learned</span>
          </div>
        </div>

        <div className="metric-card card">
          <div className="metric-icon bg-secondary-light text-secondary">📝</div>
          <div className="metric-details">
            <span className="metric-val">{totalQuizzes}</span>
            <span className="metric-label">Quizzes Taken</span>
          </div>
        </div>

        <div className="metric-card card">
          <div className="metric-icon bg-success-light text-success">🎯</div>
          <div className="metric-details">
            <span className="metric-val">{averageAccuracy}%</span>
            <span className="metric-label">Average Score</span>
          </div>
        </div>

        <div className="metric-card card">
          <div className="metric-icon bg-warning-light text-warning">🏆</div>
          <div className="metric-details">
            <span className="metric-val">{badgeCount} / 6</span>
            <span className="metric-label">Badges Unlocked</span>
          </div>
        </div>
      </div>

      {/* Strengths & Weaknesses / Quiz Performance Analysis */}
      <div className="analysis-grid mt-4">
        <div className="analysis-card card strengths-card">
          <h3 className="flex items-center gap-2">
            <ShieldCheck className="text-success" size={20} />
            Strengths / मजबूत विषय
          </h3>
          <div className="analysis-tags mt-2">
            {strengths.map((str, idx) => (
              <span key={idx} className="analysis-tag strength-tag">{str}</span>
            ))}
          </div>
        </div>

        <div className="analysis-card card weaknesses-card">
          <h3 className="flex items-center gap-2">
            <ShieldAlert className="text-warning" size={20} />
            Areas of Improvement / सुधार की आवश्यकता
          </h3>
          <div className="analysis-tags mt-2">
            {weaknesses.map((weak, idx) => (
              <span key={idx} className="analysis-tag weakness-tag">{weak}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="badges-section card mt-4">
        <h3 className="flex items-center gap-2 mb-3">
          <Award className="text-warning" size={20} />
          Learning Badges / उपलब्धियां
        </h3>
        <div className="badges-grid">
          {badgesDetails.map(badge => (
            <div
              key={badge.id}
              className={`badge-item-card ${badge.unlocked ? 'unlocked' : 'locked'}`}
            >
              <span className="badge-emoji">{badge.emoji || badge.icon}</span>
              <div className="badge-info">
                <span className="badge-name">{badge.title}</span>
                <span className="badge-desc">{badge.desc}</span>
              </div>
              {badge.unlocked && <span className="badge-unlocked-tick">✓</span>}
            </div>
          ))}
        </div>
      </div>

      {/* History log */}
      <div className="history-section card mt-4">
        <h3 className="flex items-center gap-2 mb-3">
          <BookOpen className="text-info" size={20} />
          Session History / पढ़ाए गए पाठों का विवरण
        </h3>

        {topicsList.length === 0 ? (
          <p className="empty-history text-muted-foreground text-center py-6">
            You haven't studied any topics yet. Search for a topic above or try a suggestion!
          </p>
        ) : (
          <div className="history-list">
            {topicsList.map((topic, index) => (
              <div key={index} className="history-row">
                <div className="history-details">
                  <strong>{topic.title}</strong>
                  <span className="text-muted-foreground text-xs block">
                    Class {topic.classLevel} • {topic.subject} • Read on {new Date(topic.learnedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <button
                  onClick={() => onSelectTopic(topic.title)}
                  className="btn-text-action flex items-center gap-1"
                >
                  Revise Lesson <ChevronRight size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
