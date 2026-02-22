import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Score, Question, Difficulty, Country } from '../types';
import { COUNTRIES, GAME_DURATION_SECONDS, FEEDBACK_DURATION_MS, DIFFICULTY_SETTINGS } from '../constants';

interface GameScreenProps {
  onGameEnd: (score: Score, countriesSeen: Country[]) => void;
  difficulty: Difficulty;
}

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const GameScreen: React.FC<GameScreenProps> = ({ onGameEnd, difficulty }) => {
  const questionDuration = DIFFICULTY_SETTINGS[difficulty].duration;
  const [score, setScore] = useState<Score>({ correct: 0, wrong: 0 });
  const [totalTimeLeft, setTotalTimeLeft] = useState(GAME_DURATION_SECONDS);
  const [questionTimeLeft, setQuestionTimeLeft] = useState(questionDuration);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [feedback, setFeedback] = useState<{ status: 'correct' | 'incorrect' | 'none'; selected: string }>({ status: 'none', selected: '' });
  const [isAnswered, setIsAnswered] = useState(false);

  const countriesSeenRef = useRef<Country[]>([]);
  const questionTimerRef = useRef<number | null>(null);
  const totalTimerRef = useRef<number | null>(null);
  const nextQuestionTimeoutRef = useRef<number | null>(null);

  const correctSoundRef = useRef<HTMLAudioElement | null>(null);
  const incorrectSoundRef = useRef<HTMLAudioElement | null>(null);
  const timeoutSoundRef = useRef<HTMLAudioElement | null>(null);
  const wrongAnswerSoundCount = useRef(0);

  useEffect(() => {
    correctSoundRef.current = new Audio('https://actions.google.com/sounds/v1/positive/success.ogg');
    incorrectSoundRef.current = new Audio('https://actions.google.com/sounds/v1/negative/failure.ogg');
    timeoutSoundRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg');
    
    correctSoundRef.current.load();
    incorrectSoundRef.current.load();
    timeoutSoundRef.current.load();
  }, []);

  const playSound = (audioRef: React.RefObject<HTMLAudioElement>) => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(error => {
        console.warn("Audio play failed. User interaction might be required.", error);
      });
    }
  };

  const loadNextQuestion = useCallback(() => {
    setIsAnswered(false);
    setFeedback({ status: 'none', selected: '' });
    setQuestionTimeLeft(questionDuration);

    const shuffledCountries = shuffleArray(COUNTRIES);
    const correctAnswer = shuffledCountries[0];
    
    // Track the country seen
    countriesSeenRef.current.push(correctAnswer);

    const options = shuffleArray([
      correctAnswer.name,
      shuffledCountries[1].name,
      shuffledCountries[2].name,
    ]);

    setCurrentQuestion({
      flagUrl: `https://flagcdn.com/w320/${correctAnswer.code}.png`,
      options,
      correctAnswer: correctAnswer.name,
    });
  }, [questionDuration]);

  const handleAnswer = useCallback((selectedAnswer: string) => {
    if (isAnswered) return;

    setIsAnswered(true);
    if (questionTimerRef.current) clearInterval(questionTimerRef.current);

    if (selectedAnswer === currentQuestion?.correctAnswer) {
      playSound(correctSoundRef);
      setScore(prev => ({ ...prev, correct: prev.correct + 1 }));
      setFeedback({ status: 'correct', selected: selectedAnswer });
    } else {
      if (selectedAnswer === '') {
        playSound(timeoutSoundRef);
      } else {
        if (wrongAnswerSoundCount.current < 2) {
            playSound(incorrectSoundRef);
            wrongAnswerSoundCount.current += 1;
        }
      }
      setScore(prev => ({ ...prev, wrong: prev.wrong + 1 }));
      setFeedback({ status: 'incorrect', selected: selectedAnswer });
    }

    nextQuestionTimeoutRef.current = setTimeout(loadNextQuestion, FEEDBACK_DURATION_MS);
  }, [currentQuestion, isAnswered, loadNextQuestion]);

  useEffect(() => {
    loadNextQuestion();
    
    totalTimerRef.current = setInterval(() => {
      setTotalTimeLeft(prev => {
        if (prev <= 1) {
          if (totalTimerRef.current) clearInterval(totalTimerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (totalTimerRef.current) clearInterval(totalTimerRef.current);
      if (questionTimerRef.current) clearInterval(questionTimerRef.current);
      if (nextQuestionTimeoutRef.current) clearTimeout(nextQuestionTimeoutRef.current);
    };
  }, [loadNextQuestion]);

  useEffect(() => {
    if (totalTimeLeft === 0) {
      onGameEnd(score, countriesSeenRef.current);
    }
  }, [totalTimeLeft, onGameEnd, score]);

  useEffect(() => {
    if (isAnswered) return;

    if (questionTimerRef.current) clearInterval(questionTimerRef.current);

    questionTimerRef.current = setInterval(() => {
      setQuestionTimeLeft(prev => {
        if (prev <= 1) {
          handleAnswer(''); // Timeout is a wrong answer
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (questionTimerRef.current) clearInterval(questionTimerRef.current);
    };
  }, [currentQuestion, isAnswered, handleAnswer]);

  const getButtonClass = (option: string) => {
    if (!isAnswered) {
      return 'bg-brand-blue hover:bg-blue-700';
    }
    if (option === currentQuestion?.correctAnswer) {
      return 'bg-green-600 animate-pulse';
    }
    if (option === feedback.selected && feedback.status === 'incorrect') {
      return 'bg-red-600';
    }
    return 'bg-brand-blue opacity-50';
  };

  const questionTimePercentage = (questionTimeLeft / questionDuration) * 100;

  if (!currentQuestion) {
    return <div className="text-center text-2xl">Loading...</div>;
  }

  return (
    <div className="w-full h-full flex flex-col p-4 bg-brand-dark-blue rounded-2xl shadow-2xl">
      <header className="flex justify-between items-center mb-4">
        <div className="text-lg">Time: <span className="font-bold text-2xl text-brand-gold">{totalTimeLeft}</span></div>
        <div className="flex space-x-4">
          <div className="text-lg">✅ <span className="font-bold text-xl text-green-400">{score.correct}</span></div>
          <div className="text-lg">❌ <span className="font-bold text-xl text-red-400">{score.wrong}</span></div>
        </div>
      </header>

      <div className="w-full bg-brand-blue rounded-full h-2.5 mb-4">
        <div className="bg-brand-gold h-2.5 rounded-full" style={{ width: `${questionTimePercentage}%`, transition: 'width 1s linear' }}></div>
      </div>

      <div className="flex-grow flex flex-col items-center justify-center">
        <div className="mb-6 bg-gray-200 p-2 rounded-lg shadow-lg">
          <img src={currentQuestion.flagUrl} alt="Country flag" className="w-64 h-40 object-cover rounded-md" />
        </div>
        
        <div className="w-full space-y-3">
          {currentQuestion.options.map(option => (
            <button
              key={option}
              onClick={() => handleAnswer(option)}
              disabled={isAnswered}
              className={`w-full text-white font-semibold py-4 px-4 rounded-lg text-lg transition-all duration-300 ${getButtonClass(option)}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GameScreen;