import { ON_COLOUR } from './colour';
import type { Treatment } from './themes';

/** Peek Poker's cards (K1): the back, the face and the four suit colours. */
export const PEEK_POKER_CARDS = {
  back: {
    colour: '#B5371F',
    treatment: {
      name: 'diagonal stripe',
      image: 'repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.16) 0 5px, transparent 5px 13px)',
      size: 'auto',
      position: '0 0',
      // White at 16% over the card red.
      paints: ['#C15743'],
    } satisfies Treatment,
    border: ON_COLOUR,
  },
  face: {
    from: '#FFFFFF',
    to: '#F3EEE3',
    treatment: {
      name: 'soft paper gradient',
      image: 'linear-gradient(170deg, #FFFFFF, #F3EEE3)',
      size: 'auto',
      position: '0 0',
      paints: ['#FFFFFF', '#F3EEE3'],
    } satisfies Treatment,
  },
  suits: {
    spades: '#22201B',
    hearts: '#D9483B',
    diamonds: '#2F7FD6',
    clubs: '#2E9A5B',
  },
} as const;
