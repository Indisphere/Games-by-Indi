import React, { useState, useCallback } from 'react';
import { GameState, Score, Difficulty, Country } from './types';
import StartScreen from './components/StartScreen';
import GameScreen from './components/GameScreen';
import ResultsScreen from './components/ResultsScreen';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.Start);
  const [finalScore, setFinalScore] = useState<Score>({ correct: 0, wrong: 0 });
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [recentCountries, setRecentCountries] = useState<Country[]>([]);

  const handleStartGame = useCallback((selectedDifficulty: Difficulty) => {
    setDifficulty(selectedDifficulty);
    setGameState(GameState.Playing);
  }, []);

  const handleGameEnd = useCallback((score: Score, countriesSeen: Country[]) => {
    setFinalScore(score);
    setRecentCountries(countriesSeen);
    setGameState(GameState.Results);
  }, []);

  const handleRestart = useCallback(() => {
    setFinalScore({ correct: 0, wrong: 0 });
    setRecentCountries([]);
    setGameState(GameState.Start);
  }, []);

  const renderScreen = () => {
    switch (gameState) {
      case GameState.Start:
        return <StartScreen onStart={handleStartGame} />;
      case GameState.Playing:
        return <GameScreen onGameEnd={handleGameEnd} difficulty={difficulty} />;
      case GameState.Results:
        return <ResultsScreen score={finalScore} countriesSeen={recentCountries} onRestart={handleRestart} />;
      default:
        return <StartScreen onStart={handleStartGame} />;
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark-blue text-white flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md mx-auto">
        {renderScreen()}
      </div>
    </div>
  );
};

export default App;