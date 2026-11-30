import { type UserAnswers } from './UserSurvey';
import { isPlainRecord } from '../../../../Utils/SafeExtractor';

const localStoreUserSurveyKey = 'gd-user-survey';
const TEN_MINUTES = 10 * 60 * 1000;

export type PersistedUserSurveyState = {
  userAnswers: UserAnswers;
  questionId: string;
  lastModifiedAt?: number;
};

const isUserAnswer = (value: unknown): value is UserAnswers[number] =>
  isPlainRecord(value) &&
  typeof value.questionId === 'string' &&
  Array.isArray(value.answers) &&
  value.answers.every((answer) => typeof answer === 'string') &&
  (value.userInput === undefined || typeof value.userInput === 'string');

export const getRecentPersistedState = (): PersistedUserSurveyState | null => {
  try {
    const serializedState = localStorage.getItem(localStoreUserSurveyKey);
    if (!serializedState) return null;
    const state: unknown = JSON.parse(serializedState);
    if (
      !isPlainRecord(state) ||
      typeof state.lastModifiedAt !== 'number' ||
      !state.lastModifiedAt ||
      Date.now() - state.lastModifiedAt > TEN_MINUTES ||
      typeof state.questionId !== 'string' ||
      !Array.isArray(state.userAnswers) ||
      !state.userAnswers.every(isUserAnswer)
    ) {
      // After a delay, the user will have forgotten what they were doing
      // or the previous questions.
      return null;
    }
    return {
      questionId: state.questionId,
      userAnswers: state.userAnswers,
      lastModifiedAt: state.lastModifiedAt,
    };
  } catch (error) {
    console.log('An error occurred when reading local storage:', error);
    return null;
  }
};

export const persistState = (state: {
  userAnswers: UserAnswers;
  questionId: string;
}) => {
  try {
    localStorage.setItem(
      localStoreUserSurveyKey,
      JSON.stringify({
        ...state,
        lastModifiedAt: Date.now(),
      })
    );
  } catch (error) {
    console.log(
      'An error occurred when storing user survey in local storage:',
      error
    );
  }
};

export const clearUserSurveyPersistedState = () => {
  try {
    localStorage.removeItem(localStoreUserSurveyKey);
  } catch (error) {
    console.log(
      'An error occurred when clearing user survey in local storage:',
      error
    );
  }
};

export const hasStartedUserSurvey = (): boolean | undefined => {
  try {
    return localStorage.hasOwnProperty(localStoreUserSurveyKey);
  } catch (error) {
    console.log(
      'An error occurred when checking for user survey persisted state in local storage:',
      error
    );
    return undefined;
  }
};
