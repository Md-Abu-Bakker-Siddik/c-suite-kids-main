"use client";

import { useEffect, useState } from "react";

interface CountdownTimerProps {
  duration: number; // in seconds
  onTimeUp: () => void;
  running?: boolean; // Optional prop to control if timer is running
}

export default function CountdownTimer({ duration, onTimeUp, running = true }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  
  useEffect(() => {
    // Reset timer when duration changes
    setTimeLeft(duration);
  }, [duration]);
  
  useEffect(() => {
    // Only run the timer if running is true
    if (!running) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          // Use setTimeout to defer the state update to avoid React error
          setTimeout(() => {
            onTimeUp();
          }, 0);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [duration, onTimeUp, running]);
  
  // Format time as mm:ss
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  
  // Calculate percentage for progress bar
  const percentage = (timeLeft / duration) * 100;
  
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium">Time Remaining</span>
        <span className="text-sm font-bold">{formattedTime}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div 
          className={`h-2.5 rounded-full ${percentage <= 25 ? 'bg-red-500' : percentage <= 50 ? 'bg-yellow-500' : 'bg-green-500'}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
}