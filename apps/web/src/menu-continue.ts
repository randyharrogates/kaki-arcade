/** RZ-032 / D-355: the game control a leader's phone confirms by Circle on a between-questions screen.
 * Kept apart from game-registry so the phone bundle does not load game sessions or content. */
export const RABAKZ_CONTINUE = 'continue';
export const MENU_CONTINUE: Readonly<Partial<Record<string, string>>> = { rabakz: RABAKZ_CONTINUE };
