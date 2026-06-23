import React, { useState } from 'react';
import { Settings, Key, AlertTriangle, RefreshCw, Trash2, Check } from 'lucide-react';

const CLASSES = Array.from({ length: 12 }, (_, i) => `${i + 1}`);
const SUBJECTS = ['Science', 'Mathematics', 'English', 'Social Studies'];
const LANGUAGES = [
  { id: 'en', name: 'English' },
  { id: 'hi', name: 'Hindi (हिन्दी)' },
  { id: 'hinglish', name: 'Hinglish' }
];

export default function SettingsPanel({ config, onUpdateConfig, onResetProgress }) {
  const [apiKey, setApiKey] = useState(config.apiKey || '');
  const [isDemo, setIsDemo] = useState(config.isDemo);
  const [selectedClass, setSelectedClass] = useState(config.class || '6');
  const [selectedSubject, setSelectedSubject] = useState(config.subject || 'Science');
  const [selectedLanguage, setSelectedLanguage] = useState(config.language || 'en');
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateConfig({
      isDemo: isDemo,
      apiKey: isDemo ? '' : apiKey,
      class: selectedClass,
      subject: selectedSubject,
      language: selectedLanguage
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to clear your learning history? This will delete all session scores and badges.")) {
      onResetProgress();
    }
  };

  return (
    <div className="settings-panel fade-in">
      <div className="section-header-row">
        <Settings className="text-primary" size={24} />
        <h2>Settings & Preferences / सेटिंग्स</h2>
      </div>

      <form onSubmit={handleSave} className="settings-form">
        {/* Toggle Mode */}
        <div className="settings-section">
          <h3>Platform Mode</h3>
          <div className="mode-toggle-container">
            <button
              type="button"
              className={`mode-btn ${isDemo ? 'active' : ''}`}
              onClick={() => setIsDemo(true)}
            >
              <strong>Demo Mode (Free)</strong>
              <span>Preloaded school topics. No API key needed.</span>
            </button>
            <button
              type="button"
              className={`mode-btn ${!isDemo ? 'active' : ''}`}
              onClick={() => setIsDemo(false)}
            >
              <strong>Gemini API Mode</strong>
              <span>Use AI to learn ANY educational topic.</span>
            </button>
          </div>
        </div>

        {/* API Key Input */}
        {!isDemo && (
          <div className="settings-section apiKey-section fade-in">
            <label className="flex items-center gap-2">
              <Key size={18} className="text-secondary" />
              <span>Enter Gemini API Key</span>
            </label>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="api-key-input"
              required={!isDemo}
            />
            <div className="alert-box warning-alert mt-2">
              <AlertTriangle size={18} className="alert-icon" />
              <p>
                <strong>Security note:</strong> Your API key is stored only in your local browser storage and is sent directly to Google's Gemini API. It is never uploaded to any third-party server.
              </p>
            </div>
            <div className="api-key-help text-xs text-muted-foreground mt-1">
              Don't have an API key? You can get a free key from the <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="link">Google AI Studio</a>.
            </div>
          </div>
        )}

        {/* Live Subject Preferences */}
        <div className="settings-section">
          <h3>Learning Details</h3>
          <div className="details-grid">
            <div className="form-group">
              <label>Class Level</label>
              <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
                {CLASSES.map(cls => (
                  <option key={cls} value={cls}>Class {cls}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Subject</label>
              <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
                {SUBJECTS.map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Preferred Language</label>
              <select value={selectedLanguage} onChange={(e) => setSelectedLanguage(e.target.value)}>
                {LANGUAGES.map(lang => (
                  <option key={lang.id} value={lang.id}>{lang.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="settings-actions">
          <button type="submit" className="btn-primary flex items-center justify-center gap-2">
            {saved ? (
              <>
                <Check size={18} /> Settings Saved!
              </>
            ) : (
              <>
                <RefreshCw size={18} /> Save Changes
              </>
            )}
          </button>
          
          <button
            type="button"
            className="btn-danger flex items-center justify-center gap-2"
            onClick={handleReset}
          >
            <Trash2 size={18} /> Reset Learning Progress
          </button>
        </div>
      </form>
    </div>
  );
}
