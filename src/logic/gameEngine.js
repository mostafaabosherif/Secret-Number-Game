/**
 * Logic for the Secret Number Game
 */

/**
 * Calculates Bulls and Cows feedback for a guess against a secret code.
 * @param {string} secret - The secret code (e.g. "1234")
 * @param {string} guess - The guessed code (e.g. "1564")
 * @returns {object} { bulls, cows }
 *
 * Rules:
 * - Bulls: Correct digit in correct position.
 * - Cows: Correct digit in wrong position.
 * - If a digit is a Bull, it cannot be a Cow.
 * - Handle duplicate digits correctly (like standard Mastermind/Bulls & Cows logic).
 */
export function calculateFeedback(secret, guess) {
  let bulls = 0;
  let cows = 0;
  const secretArr = secret.split('');
  const guessArr = guess.split('');
  const n = secretArr.length;

  const secretFreq = {};
  const guessFreq = {};

  // 1. Identify Bulls
  for (let i = 0; i < n; i++) {
    if (secretArr[i] === guessArr[i]) {
      bulls++;
    } else {
      // Count frequencies of non-bull digits for later cow calculation
      secretFreq[secretArr[i]] = (secretFreq[secretArr[i]] || 0) + 1;
      guessFreq[guessArr[i]] = (guessFreq[guessArr[i]] || 0) + 1;
    }
  }

  // 2. Identify Cows
  // For each digit present in both non-bull arrays, add the minimum count to cows
  for (const digit in guessFreq) {
    if (secretFreq[digit]) {
      cows += Math.min(guessFreq[digit], secretFreq[digit]);
    }
  }

  return { bulls, cows };
}

/**
 * Validates the player's secret number or guess input.
 * @param {string} input - The input string.
 * @param {number} length - Required length (difficulty).
 * @returns {object} { isValid: boolean, error: string }
 */
export function validateInput(input, length) {
  if (!input) {
    return { isValid: false, error: 'Input cannot be empty.' };
  }
  if (input.length !== length) {
    return { isValid: false, error: `Must be exactly ${length} digits.` };
  }
  if (!/^\d+$/.test(input)) {
    return { isValid: false, error: 'Must contain only numbers.' };
  }
  return { isValid: true, error: null };
}
