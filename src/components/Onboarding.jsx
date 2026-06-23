import React, { useState } from 'react';
import { BookOpen, GraduationCap, Globe, Check } from 'lucide-react';

const CLASSES = Array.from({ length: 12 }, (_, i) => `${i + 1}`);
const SUBJECTS = [
  { id: 'Science', name: 'Science', nameHi: 'विज्ञान', icon: '🧬' },
  { id: 'Mathematics', name: 'Mathematics', nameHi: 'गणित', icon: '📐' },
  { id: 'English', name: 'English', nameHi: 'अंग्रेजी', icon: '📝' },
  { id: 'Social Studies', name: 'Social Studies', nameHi: 'सामाजिक विज्ञान', icon: '🌍' }
];
const LANGUAGES = [
  { id: 'en', name: 'English', native: 'English' },
  { id: 'hi', name: 'Hindi', native: 'हिन्दी' },
  { id: 'hinglish', name: 'Hinglish', native: 'Hinglish' }
];

export default function Onboarding({ onComplete }) {
  const [selectedClass, setSelectedClass] = useState('6');
  const [selectedSubject, setSelectedSubject] = useState('Science');
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  const handleSubmit = (e) => {
    e.preventDefault();
    onComplete({
      class: selectedClass,
      subject: selectedSubject,
      language: selectedLanguage
    });
  };

  return (
    <div className="onboarding-container fade-in">
      <div className="onboarding-card">
        <div className="onboarding-header text-center">
          <div className="logo-badge">🤖</div>
          <h1>Exam Buddy AI</h1>
          <p className="subtitle">Your friendly AI study partner. Clear your doubts & prepare for exams!</p>
        </div>

        <form onSubmit={handleSubmit} className="onboarding-form">
          {/* Language Selection */}
          <div className="form-section">
            <h2 className="section-title">
              <Globe className="section-icon" /> 1. Select Language / भाषा चुनें
            </h2>
            <div className="language-grid">
              {LANGUAGES.map((lang) => (
                <button
                  type="button"
                  key={lang.id}
                  onClick={() => setSelectedLanguage(lang.id)}
                  className={`choice-card lang-card ${selectedLanguage === lang.id ? 'active' : ''}`}
                >
                  <span className="lang-name">{lang.native}</span>
                  {selectedLanguage === lang.id && <span className="check-indicator"><Check size={16} /></span>}
                </button>
              ))}
            </div>
          </div>

          {/* Class Selection */}
          <div className="form-section">
            <h2 className="section-title">
              <GraduationCap className="section-icon" /> 2. Select Class / कक्षा चुनें
            </h2>
            <div className="class-grid">
              {CLASSES.map((cls) => (
                <button
                  type="button"
                  key={cls}
                  onClick={() => setSelectedClass(cls)}
                  className={`choice-card class-card ${selectedClass === cls ? 'active' : ''}`}
                >
                  <span className="class-num">{cls}</span>
                  <span className="class-label">Class</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subject Selection */}
          <div className="form-section">
            <h2 className="section-title">
              <BookOpen className="section-icon" /> 3. Select Subject / विषय चुनें
            </h2>
            <div className="subject-grid">
              {SUBJECTS.map((sub) => (
                <button
                  type="button"
                  key={sub.id}
                  onClick={() => setSelectedSubject(sub.id)}
                  className={`choice-card subject-card ${selectedSubject === sub.id ? 'active' : ''}`}
                >
                  <span className="subject-icon">{sub.icon}</span>
                  <div className="subject-details">
                    <span className="subject-name">{sub.name}</span>
                    <span className="subject-hindi">{sub.nameHi}</span>
                  </div>
                  {selectedSubject === sub.id && <span className="check-indicator"><Check size={16} /></span>}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-primary w-full start-btn">
            Let's Start Learning! / पढ़ाई शुरू करें!
          </button>
        </form>
      </div>
    </div>
  );
}
