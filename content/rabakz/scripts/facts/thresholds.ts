// Authoring similarity thresholds (RZ-028, D-509).
export const COSINE_REJECT = 0.95;
export const COSINE_REVIEW = 0.80;
export const CALIBRATION_MIN = 0.75;
export const ANSWER_LEAK_MIN = 3;
export const ANSWER_LEAK_MIN_COSINE = 0.70;
/** Short answers are too likely to occur by chance in both prompts (OTDB semantics). */
export const REVERSE_PAIR_MIN_ANSWER = 4;
export const NEAR_DUPLICATE_OVERLAP = 0.5;
export const NEAR_DUPLICATE_OVERLAP_SAME_OPTIONS = 0.3;
