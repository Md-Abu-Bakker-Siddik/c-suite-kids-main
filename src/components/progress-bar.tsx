"use client";

import { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";

export default function ProgressBar({
  value = 75,
  duration = 1000,
  showCount = true
}: {
  value?: number;
  duration?: number;
  showCount?: boolean;
}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (value <= 0) {
      setProgress(0);
      return;
    }
    let start = 0;
    const stepTime = Math.max(Math.floor(duration / value), 10);

    const interval = setInterval(() => {
      start += 1;
      setProgress(start);
      if (start >= value) clearInterval(interval);
    }, stepTime);

    return () => clearInterval(interval);
  }, [value, duration]);

  return (
    <div className="w-full space-y-2 flex justify-start items-center gap-x-3.5">
      <Progress value={progress} className="h-2 mb-0 bg-gray-300" />
      {showCount ? <p className="text-sm font-medium text-center">{progress}%</p> : null}
    </div>
  );
}
