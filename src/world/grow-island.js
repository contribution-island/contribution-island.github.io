import { buildDays } from './build/day-objects.js';
import { finishBuild } from './build/finish-build.js';
import { furnishTowns } from './build/furniture.js';
import { buildGround } from './build/ground.js';
import { timeTheLand } from './build/land-timing.js';
import { buildLandmarks } from './build/landmarks.js';
import { raiseMountains } from './build/mountains.js';
import { placeDays } from './build/place-days.js';
import { reserveLandmarks } from './build/reserve-landmarks.js';
import { startBuild } from './build/start-build.js';
import { layStreets } from './build/streets.js';

export function growIsland() {
  const build = startBuild();

  raiseMountains(build);
  reserveLandmarks(build);
  placeDays(build);
  layStreets(build);
  timeTheLand(build);
  buildGround(build);
  furnishTowns(build);
  buildDays(build);
  buildLandmarks(build);
  finishBuild(build);
}
