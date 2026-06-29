"use client";

import { useState, useEffect } from "react";

interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface QuestionDisplayProps {
  question: string;
  options: Option[];
  onAnswer: (optionId: string, isCorrect: boolean) => void;
  showHint: boolean;
}

export default function QuestionDisplay({ 
  question, 
  options, 
  onAnswer, 
  showHint 
}: QuestionDisplayProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  
  // Reset selected option when question changes
  useEffect(() => {
    setSelectedOption(null);
  }, [question]);
  
  const handleOptionSelect = (optionId: string, isCorrect: boolean) => {
    setSelectedOption(optionId);
    // Just notify parent about selection without saving to DB
    onAnswer(optionId, isCorrect);
  };
  
  return (
    <div className="space-y-6">
      <div className="text-xl font-semibold">{question}</div>
      
      <div className="space-y-3">
        {options.map((option) => {
          const isSelectedWrong = selectedOption && !options.find(o => o.id === selectedOption)?.isCorrect;
          const shouldHighlightCorrect = isSelectedWrong && option.isCorrect;
          
          return (
            <div 
              key={option.id}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${
                selectedOption === option.id 
                  ? (option.isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50') 
                  : shouldHighlightCorrect
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 hover:border-primary'
              } ${
                showHint && option.isCorrect ? 'border-green-500 bg-green-50' : ''
              }`}
              onClick={() => !selectedOption && handleOptionSelect(option.id, option.isCorrect)}
            >
              <div className="flex items-center">
                <div className={`w-5 h-5 rounded-full border mr-3 flex items-center justify-center ${
                  selectedOption === option.id 
                    ? (option.isCorrect ? 'border-green-500 bg-green-500' : 'border-red-500 bg-red-500') 
                    : shouldHighlightCorrect
                    ? 'border-green-500 bg-green-500'
                    : 'border-gray-300'
                } ${
                  showHint && option.isCorrect ? 'border-green-500 bg-green-500' : ''
                }`}>
                  {(selectedOption === option.id || shouldHighlightCorrect || (showHint && option.isCorrect)) && (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <span>{option.text}</span>
              </div>
              
              {showHint && option.isCorrect && (
                <div className="mt-2 text-sm text-green-600">
                  This is the correct answer
                </div>
              )}
              
              {selectedOption === option.id && !option.isCorrect && (
                <div className="mt-2 text-sm text-red-600">
                  Incorrect answer
                </div>
              )}
              
              {shouldHighlightCorrect && (
                <div className="mt-2 text-sm text-green-600">
                  ✓ Correct answer
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {showHint && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-medium text-blue-800">Hint</h3>
          <p className="text-blue-700 text-sm mt-1">
            Look for the option that best answers the question. The correct answer is highlighted.
          </p>
        </div>
      )}
    </div>
  );
}