
export enum GameState {
  Start,
  Playing,
  Results,
}

export interface Country {
  name: string;
  code: string;
}

export interface Score {
  correct: number;
  wrong: number;
}

export interface Question {
  flagUrl: string;
  options: string[];
  correctAnswer: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';
