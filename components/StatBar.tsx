
import React from 'react';

interface StatBarProps {
  current: number;
  max: number;
  label: string;
  color?: string;
}

const StatBar: React.FC<StatBarProps> = ({ current, max, label, color = "bg-green-500" }) => {
  const percentage = Math.min(100, Math.max(0, (current / max) * 100));
  return (
    <div className="mb-2">
      <div className="flex justify-between text-xs uppercase mb-1">
        <span>{label}</span>
        <span>{current}/{max}</span>
      </div>
      <div className="w-full h-3 bg-gray-900 border border-green-900 overflow-hidden">
        <div 
          className={`h-full ${color} transition-all duration-500`} 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default StatBar;
