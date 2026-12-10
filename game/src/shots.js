import {
  SCREEN_TITLE,
  SCREEN_PLAY,
  SCREEN_OVER
} from './render.js';

export function stageShot(name, world) {
  switch (name) {
    case 'start':
      world.stage('start');
      return { screen: SCREEN_TITLE, best: 0 };

    case 'play':
    case 'harvest':
      world.stage(name);
      return { screen: SCREEN_PLAY, best: 412 };

    case 'end':
      world.stage('end');
      return { screen: SCREEN_OVER, best: 640 };

    default:
      throw new RangeError(`Unknown screenshot stage: ${name}`);
  }
}
