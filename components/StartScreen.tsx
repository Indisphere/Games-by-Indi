
import React from 'react';
import { Difficulty } from '../types';
import { DIFFICULTY_SETTINGS } from '../constants';

interface StartScreenProps {
  onStart: (difficulty: Difficulty) => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <div className="text-center bg-brand-blue p-8 rounded-2xl shadow-2xl animate-fade-in">
      <h1 className="text-4xl sm:text-5xl font-bold text-brand-gold mb-2">Fun with Flags</h1>
      <p className="text-xl sm:text-2xl text-white mb-6">with Indi</p>
      <p className="text-gray-300 mb-8 max-w-xs mx-auto">
        Guess as many flags as you can in 60 seconds. Choose your difficulty!
      </p>
      <div className="space-y-4 w-full max-w-xs mx-auto">
        {(Object.keys(DIFFICULTY_SETTINGS) as Difficulty[]).map((level) => (
          <button
            key={level}
            onClick={() => onStart(level)}
            className="w-full bg-brand-gold text-brand-dark-blue font-bold py-3 px-6 rounded-lg text-lg hover:bg-brand-light-gold transition-transform transform hover:scale-105 duration-300 focus:outline-none focus:ring-4 focus:ring-yellow-300"
          >
            <span>{DIFFICULTY_SETTINGS[level].label}</span>
            <span className="block text-sm font-normal">({DIFFICULTY_SETTINGS[level].description})</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default StartScreen;
