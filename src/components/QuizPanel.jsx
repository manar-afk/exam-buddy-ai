import React, { useState } from 'react';
import { HelpCircle, ChevronRight, Award, CornerDownRight, Check, X, AlertCircle } from 'lucide-react';
import { quizAgent } from '../agents/quizAgent';

export default function QuizPanel({ quizQuestions, topicTitle, subject, config, onQuizComplete, onBackToLesson }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { qId: selectedOptionIndex or text }
  const [gradedShort, setGradedShort] = useState(null); // { status, feedback, score }
  const [loadingGrade, setLoadingGrade] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [shortText, setShortText] = useState('');

  const currentQuestion = quizQuestions[currentIdx];
  const isMcq = currentQuestion?.type === 'mcq';

  // Handle MCQ selection
  const handleMcqSelect = (optionIdx) => {
    if (answers[currentQuestion.id] !== undefined) return; // Already answered

    const isCorrect = optionIdx === currentQuestion.answerIndex;
    setAnswers({ ...answers, [currentQuestion.id]: optionIdx });
    setShowExplanation(true);

    if (isCorrect) {
      setFinalScore(prev => prev + 1);
    }
  };

  // Handle Short Answer Submission
  const handleShortSubmit = async (e) => {
    e.preventDefault();
    if (!shortText.trim()) return;

    setLoadingGrade(true);
    try {
      const evaluation = await quizAgent.gradeShortAnswer(
        currentQuestion.question,
        shortText,
        currentQuestion.explanation,
        currentQuestion.keywords,
        config.language,
        config.apiKey
      );

      setAnswers({ ...answers, [currentQuestion.id]: shortText });
      setGradedShort(evaluation);
      setFinalScore(prev => prev + evaluation.score);
      setShowExplanation(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingGrade(false);
    }
  };

  // Handle Next button
  const handleNext = () => {
    setShowExplanation(false);
    setGradedShort(null);
    setShortText('');

    if (currentIdx < quizQuestions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      // Calculate max possible score (2 MCQs = 2pts, 1 Short = 2pts, Total = 4pts)
      const maxScore = 4;
      onQuizComplete(finalScore, maxScore);
      setShowResults(true);
    }
  };

  if (showResults) {
    const pct = (finalScore / 4) * 100;
    let feedbackTitle = 'Keep Practicing! / अभ्यास जारी रखें!';
    let feedbackMsg = 'You are learning well. Review the study materials and try again to score higher!';
    let emoji = '💪';

    if (pct === 100) {
      feedbackTitle = 'Perfect Score! / शत-प्रतिशत अंक!';
      feedbackMsg = 'Outstanding! You have mastered this concept completely. Keep up the amazing work!';
      emoji = '🏆';
    } else if (pct >= 75) {
      feedbackTitle = 'Excellent Work! / बहुत बढ़िया!';
      feedbackMsg = 'Great job! You have understood the key parts of this lesson.';
      emoji = '⭐';
    } else if (pct >= 50) {
      feedbackTitle = 'Good Effort! / अच्छा प्रयास!';
      feedbackMsg = 'Nice attempt. Reviewing the topic one more time will help you master it.';
      emoji = '👍';
    }

    return (
      <div className="quiz-results-card card text-center fade-in">
        <div className="results-emoji">{emoji}</div>
        <h2>{feedbackTitle}</h2>
        <p className="results-msg">{feedbackMsg}</p>

        <div className="score-ring-container">
          <div className="score-ring">
            <span className="score-num">{finalScore}</span>
            <span className="score-max">/ 4</span>
          </div>
          <span className="score-label">Total Points Earned</span>
        </div>

        <div className="results-breakdown text-left">
          <h3>Question Review</h3>
          {quizQuestions.map((q, idx) => {
            const isQMcq = q.type === 'mcq';
            const studentAns = answers[q.id];
            const wasCorrect = isQMcq 
              ? studentAns === q.answerIndex
              : (idx === 2 && finalScore - (answers[quizQuestions[0].id] === quizQuestions[0].answerIndex ? 1 : 0) - (answers[quizQuestions[1].id] === quizQuestions[1].answerIndex ? 1 : 0) >= 1);

            return (
              <div key={q.id} className={`review-item ${wasCorrect ? 'review-correct' : 'review-incorrect'}`}>
                <div className="flex items-center gap-2 font-medium mb-1">
                  {wasCorrect ? <Check size={18} className="text-success" /> : <X size={18} className="text-danger" />}
                  <span>Question {idx + 1}: {q.question}</span>
                </div>
                <div className="review-answer-text pl-6 text-sm text-muted-foreground">
                  {isQMcq ? (
                    <>Your answer: <strong>{q.options[studentAns] || 'Unanswered'}</strong></>
                  ) : (
                    <>Your answer: <em>"{studentAns}"</em></>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="results-actions">
          <button onClick={onBackToLesson} className="btn-primary">
            Back to Lesson / पाठ पर वापस जाएं
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-panel fade-in">
      {/* Quiz Header */}
      <div className="quiz-header-row card">
        <div>
          <span className="subject-tag">{subject}</span>
          <h2 className="topic-title">{topicTitle}</h2>
        </div>
        <div className="question-tracker">
          Question <strong>{currentIdx + 1}</strong> of {quizQuestions.length}
        </div>
      </div>

      {/* Main Question Card */}
      <div className="question-card card mt-4">
        <div className="question-text-row">
          <HelpCircle className="text-secondary" size={24} />
          <h3 className="question-text">{currentQuestion.question}</h3>
        </div>

        {/* MCQ Mode */}
        {isMcq ? (
          <div className="options-grid mt-4">
            {currentQuestion.options.map((option, idx) => {
              const studentAnswer = answers[currentQuestion.id];
              const hasAnswered = studentAnswer !== undefined;
              const isCorrect = idx === currentQuestion.answerIndex;
              const isSelected = idx === studentAnswer;

              let btnClass = '';
              if (hasAnswered) {
                if (isCorrect) btnClass = 'correct';
                else if (isSelected) btnClass = 'incorrect';
                else btnClass = 'disabled';
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleMcqSelect(idx)}
                  disabled={hasAnswered}
                  className={`option-btn ${btnClass}`}
                >
                  <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                  <span className="option-text">{option}</span>
                  {hasAnswered && isCorrect && <Check className="option-check text-success" size={18} />}
                  {hasAnswered && isSelected && !isCorrect && <X className="option-check text-danger" size={18} />}
                </button>
              );
            })}
          </div>
        ) : (
          /* Short Answer Mode */
          <form onSubmit={handleShortSubmit} className="short-answer-form mt-4">
            <textarea
              placeholder="Write your explanation here in English, Hindi, or Hinglish..."
              value={shortText}
              onChange={(e) => setShortText(e.target.value)}
              disabled={answers[currentQuestion.id] !== undefined || loadingGrade}
              className="short-answer-textarea"
              rows={4}
            />

            {answers[currentQuestion.id] === undefined && (
              <button
                type="submit"
                disabled={!shortText.trim() || loadingGrade}
                className="btn-primary mt-2 flex items-center justify-center gap-2 w-full"
              >
                {loadingGrade ? 'Checking with AI Agent...' : 'Submit Answer / उत्तर जमा करें'}
              </button>
            )}
          </form>
        )}
      </div>

      {/* AI Agent Evaluation and Explanation Card */}
      {showExplanation && (
        <div className="explanation-feedback-card card mt-4 fade-in">
          {/* If Short Answer, show Grading Feedback */}
          {gradedShort && (
            <div className={`grading-alert-box ${gradedShort.status}`}>
              <div className="flex items-center gap-2 mb-1">
                {gradedShort.status === 'correct' && <Check className="text-success" size={20} />}
                {gradedShort.status === 'partial' && <AlertCircle className="text-warning" size={20} />}
                {gradedShort.status === 'incorrect' && <X className="text-danger" size={20} />}
                <h4 className="font-bold capitalize">
                  {gradedShort.status === 'correct' ? 'Correct (+2 Points)' : 
                   gradedShort.status === 'partial' ? 'Partially Correct (+1 Point)' : 'Incorrect (0 Points)'}
                </h4>
              </div>
              <p className="feedback-text">{gradedShort.feedback}</p>
            </div>
          )}

          {/* Standard Explanation */}
          <div className="correct-explanation-box mt-3">
            <h4 className="font-semibold flex items-center gap-2">
              <CornerDownRight size={18} className="text-primary" />
              Correct Explanation / सही उत्तर का स्पष्टीकरण
            </h4>
            <p className="explanation-text mt-1 text-sm">
              {currentQuestion.explanation}
            </p>
          </div>

          {/* Action to proceed */}
          <button onClick={handleNext} className="btn-secondary w-full mt-4 flex items-center justify-center gap-2">
            {currentIdx < quizQuestions.length - 1 ? (
              <>
                Next Question <ChevronRight size={18} />
              </>
            ) : (
              <>
                Finish & View Score <Award size={18} />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
