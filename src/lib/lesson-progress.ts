export interface ExerciseProgressSnapshot {
  exerciseId: string;
  selectedAnswer: string;
  attemptsCount: number;
  isCompleted: boolean;
  bestScore: number;
  earnedXp: number;
}

export interface ExerciseAttemptResult {
  exerciseId: string;
  selectedAnswer: string;
  attemptsCount: number;
  isCorrect: boolean;
  exerciseEarnedXp: number;
  earnedExerciseXp: number;
  currentExerciseIndex: number;
}
