"use client";

import { saveUserAnswer, completePhase } from "@/actions/mutations";
import { getUserAnsweredQuestions } from "@/actions/queries";
import CountdownTimer from "@/components/countdown-timer";
import QuestionDisplay from "@/components/question-display";
import { Button } from "@/components/ui/button";
import { PhaseWithQuestionsAndProgress } from "@/types/level.types";
import { useState, useEffect } from "react";

// Define the props type to accept the raw data from the API
interface PhaseQuestionsProps {
  phase: PhaseWithQuestionsAndProgress;
}

export default function PhaseQuestions({ phase }: PhaseQuestionsProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0, percentage: 0 });
  const [selectedAnswer, setSelectedAnswer] = useState<{optionId: string, isCorrect: boolean} | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Load user's progress on initial render
  useEffect(() => {
    const loadUserProgress = async () => {
      try {
        // Check if phase is already completed
        if (phase.UserPhaseProgress && phase.UserPhaseProgress[0]?.completed) {
          // Calculate score from user progress data
          const totalQuestions = phase.questions.length;
          const correctCount = phase.questions
            .filter(q => q.userProgress?.[0]?.correct)
            .length;
          
          const percentage = Math.round((correctCount / totalQuestions) * 100);
          
          // Set completed state and score
          setCompleted(true);
          setScore({
            correct: correctCount,
            total: totalQuestions,
            percentage: percentage
          });
          setIsLoading(false);
          return;
        }
        
        // If not completed, load progress as before
        const progress = await getUserAnsweredQuestions(phase.id);
        if (progress && progress.nextQuestionIndex !== undefined) {
          setCurrentQuestionIndex(progress.nextQuestionIndex);
          // Count correct answers from previous questions
          const correctCount = phase.questions
            .slice(0, progress.nextQuestionIndex)
            .filter(q => q.userProgress?.[0]?.correct)
            .length;
          setCorrectAnswers(correctCount);
        }
      } catch (error) {
        console.error("Error loading user progress:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadUserProgress();
  }, [phase.id, phase.questions, phase.UserPhaseProgress]);


  const currentQuestion = phase.questions[currentQuestionIndex];
  
  const handleAnswer = (optionId: string, isCorrect: boolean) => {
    // Store the selected answer without saving to DB
    setSelectedAnswer({ optionId, isCorrect });
    setIsAnswered(true);
  };
  
  const handleTimeUp = () => {
    setShowHint(true);
    
    // If time is up and no answer selected, mark as incorrect
    if (!isAnswered && !selectedAnswer) {
      // Find the first incorrect option to use as default
      const incorrectOption = currentQuestion.options.find(option => !option.isCorrect);
      if (incorrectOption) {
        setSelectedAnswer({ optionId: incorrectOption.id, isCorrect: false });
      }
    }
  };
  
  const handleNextQuestion = async () => {
    if (!isAnswered && !showHint) {
      return; // Don't proceed if not answered and hint not shown
    }
    
    // Save the answer to DB before proceeding
    if (selectedAnswer) {
      try {
        await saveUserAnswer({
          questionId: currentQuestion.id,
          optionId: selectedAnswer.optionId,
          isCorrect: selectedAnswer.isCorrect,
        });
        
        // Update correct answers count
        if (selectedAnswer.isCorrect) {
          setCorrectAnswers((prev) => prev + 1);
        }
        
      } catch (error) {
        console.error("Error saving answer:", error);
      }
    }
    
    // Reset states for next question
    setIsAnswered(false);
    setShowHint(false);
    setSelectedAnswer(null);
    
    if (currentQuestionIndex < phase.questions.length - 1) {
      // Increment the question index to move to the next question
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Complete the phase
      completePhase({
        phaseId: phase.id,
        correctAnswers,
        totalQuestions: phase.questions.length,
      }).then((result) => {
        if (result.data?.success) {
          setScore({
            correct: result.data?.score ?? 0,
            total: result.data?.total ?? 0,
            percentage: result.data?.percentage ?? 0
          });
          setCompleted(true);
          
          // Final progress update
          const progressEvent = new CustomEvent('phaseProgressUpdate', { 
            detail: { progress: 100 } 
          });
          window.dispatchEvent(progressEvent);
        }
      }).catch(error => {
        console.error("Error completing phase:", error);
      });
    }
  };
  
  if (completed) {
    return (
      <div className="rounded-lg border border-primary/20 bg-card p-6 sm:p-6">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Phase Completed!</h2>
          <div className="text-4xl font-bold text-primary">{score.correct} / {score.total}</div>
          <div className="pt-4">
            <Button 
              onClick={() => window.location.href = "/user/dashboard"}
              className="px-6"
            >
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }
  
  if (!currentQuestion) {
    return (
      <div className="rounded-lg border border-primary/20 bg-card p-6 sm:p-6">
        <div className="text-center">No questions available</div>
      </div>
    );
  }
  
  if (isLoading) {
    return (
      <div className="rounded-lg border border-primary/20 bg-card p-6 sm:p-6">
        <div className="text-center">Loading your progress...</div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-primary/20 bg-card p-6 sm:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Question {currentQuestionIndex + 1} of {phase.questions.length}</h2>
        <div className="text-sm">
          Score: {correctAnswers} correct
        </div>
      </div>
      
      <CountdownTimer 
        key={currentQuestionIndex} 
        duration={phase.duration} 
        onTimeUp={handleTimeUp}
        running={!showHint} 
      />
      
      <QuestionDisplay 
        question={currentQuestion.question}
        options={currentQuestion.options}
        onAnswer={handleAnswer}
        showHint={showHint}
      />
      
      <div className="flex justify-end mt-6">
        <Button 
          onClick={handleNextQuestion}
          disabled={!isAnswered && !showHint}
        >
          {currentQuestionIndex < phase.questions.length - 1 ? "Next Question" : "Complete Phase"}
        </Button>
      </div>
    </div>
  );
}