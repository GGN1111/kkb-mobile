import { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

const move = LinearTransition.duration(220);

/** How list rows appear, leave, and make room. Reanimated skips this when motion is reduced. */
export const listMotion = (enterDelay = 0) => ({
  entering: FadeInDown.duration(220).delay(enterDelay),
  exiting: FadeOut.duration(140),
  layout: move,
});
