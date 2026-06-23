import React from 'react';
import { BookOpen, Lightbulb, CheckSquare, Link, ChevronRight, Award } from 'lucide-react';

/**
 * Parses basic Markdown (headings, bold, lists) into React elements.
 */
const renderContent = (text) => {
  if (!text) return null;
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('###')) {
      return <h4 key={idx} className="tutor-h4">{trimmed.replace(/^###\s*/, '')}</h4>;
    }
    if (trimmed.startsWith('##')) {
      return <h3 key={idx} className="tutor-h3">{trimmed.replace(/^##\s*/, '')}</h3>;
    }
    if (trimmed.startsWith('#')) {
      return <h2 key={idx} className="tutor-h2">{trimmed.replace(/^#\s*/, '')}</h2>;
    }

    // Bold text matching
    const parts = line.split('**');
    const content = parts.map((part, pIdx) => {
      if (pIdx % 2 === 1) {
        return <strong key={pIdx} className="highlight-text">{part}</strong>;
      }
      return part;
    });

    if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
      const bulletContent = line.replace(/^[\*\-]\s*/, '');
      const partsBullet = bulletContent.split('**');
      const formattedBullet = partsBullet.map((part, pIdx) => {
        if (pIdx % 2 === 1) {
          return <strong key={pIdx} className="highlight-text">{part}</strong>;
        }
        return part;
      });
      return <li key={idx} className="tutor-li">{formattedBullet}</li>;
    }

    if (trimmed === '') {
      return <div key={idx} className="tutor-space" />;
    }

    return <p key={idx} className="tutor-p">{content}</p>;
  });
};

export default function TutorPanel({ topicData, onStartQuiz }) {
  const { title, explanation, examples, takeaways, resources } = topicData;

  return (
    <div className="tutor-panel fade-in">
      {/* Lesson Header */}
      <div className="lesson-header-card">
        <div className="lesson-badge">Reading Material / अध्ययन सामग्री</div>
        <h1 className="lesson-title">{title}</h1>
      </div>

      {/* Main explanation */}
      <div className="explanation-section card">
        <div className="section-title-row">
          <BookOpen className="icon text-primary" size={22} />
          <h2>Concept Explanation / अवधारणा स्पष्टीकरण</h2>
        </div>
        <div className="explanation-content">
          {renderContent(explanation)}
        </div>
      </div>

      {/* Real-world analogies / Examples */}
      {examples && examples.length > 0 && (
        <div className="examples-section">
          <div className="section-title-row">
            <Lightbulb className="icon text-secondary" size={22} />
            <h2>Real-World Examples / दैनिक जीवन के उदाहरण</h2>
          </div>
          <div className="examples-grid">
            {examples.map((example, index) => (
              <div key={index} className="example-card card">
                <div className="example-number">{index + 1}</div>
                <div className="example-text">{renderContent(example)}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Takeaways */}
      {takeaways && takeaways.length > 0 && (
        <div className="takeaways-section card">
          <div className="section-title-row">
            <CheckSquare className="icon text-success" size={22} />
            <h2>Key Takeaways / मुख्य बातें</h2>
          </div>
          <ul className="takeaways-list">
            {takeaways.map((takeaway, index) => (
              <li key={index} className="takeaway-item">
                <span className="bullet-checked">✓</span>
                <span className="takeaway-text">{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommended Learning Resources */}
      {resources && resources.length > 0 && (
        <div className="resources-section card">
          <div className="section-title-row">
            <Link className="icon text-info" size={22} />
            <h2>Recommended Resources / सहायक लिंक्स</h2>
          </div>
          <div className="resources-grid">
            {resources.map((res, index) => (
              <a
                key={index}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="resource-link-card"
              >
                <div className="resource-icon">🌐</div>
                <div className="resource-info">
                  <span className="resource-title">{res.title}</span>
                  <span className="resource-domain">Trusted Educational Link</span>
                </div>
                <ChevronRight className="arrow" size={18} />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Call to Action */}
      <div className="tutor-footer-actions text-center mt-6">
        <button onClick={onStartQuiz} className="btn-success quiz-cta-btn flex items-center gap-2">
          <Award size={20} /> Attempt Practice Quiz / अभ्यास क्विज हल करें
        </button>
      </div>
    </div>
  );
}
