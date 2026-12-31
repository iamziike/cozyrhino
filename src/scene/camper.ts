import type { SpriteName } from "@/scene/atlas";
import {
  addPause,
  addTurn,
  addWalk,
  findLeg,
  getJourneyPose,
  getStepFrame,
  type Journey,
  startJourney,
  stayUntil
} from "@/scene/journey";
import type { SceneLayout, Spot } from "@/scene/layout";
import { getProgress, isBlinking } from "@/scene/random";
import { cabinScale } from "@/scene/rhino";
import { getCoarseDirection, type Obstacle } from "@/scene/route";

type CamperMove =
  | "tumble"
  | "rise"
  | "fall"
  | "run"
  | "enter"
  | "inside"
  | "leave"
  | "walk"
  | "turn"
  | "sitDown";

export type Camper = {
  journey: Journey<CamperMove> | null;
  wavedAt: number;
  droppedAt: number;
  scareCount: number;
  doorWas: number;
};

const seatedDirection = 12;
const runStride = 56;
const walkStride = 40;
const riseSeconds = 0.28;
const seatedMoves: CamperMove[] = ["tumble", "rise", "sitDown"];
const doorwayMoves: CamperMove[] = ["enter", "inside", "leave"];

export function createCamper(): Camper {
  return {
    journey: null,
    wavedAt: -100,
    droppedAt: -100,
    scareCount: 0,
    doorWas: 0
  };
}

function getStandingSpot({ human }: SceneLayout) {
  return { x: human.x - 10, y: human.y + 2 };
}

function getDoorstep({ cabin }: SceneLayout) {
  return { x: cabin.x + 1, y: cabin.y - 4 };
}

function getRoom({ cabin }: SceneLayout) {
  return { x: cabin.x + 18, y: cabin.y - 13 };
}

function getCamperScale(layout: SceneLayout, y: number) {
  const home = getStandingSpot(layout).y;
  const depth = getProgress(home - y, 0, home - getDoorstep(layout).y);
  return 1 - depth * (1 - cabinScale);
}

const roastingAt = 3.4;
const eatingAt = 54;
const mealSeconds = 67;

// 0 is white, 1 golden and 2 well toasted.
function getToast(moment: number) {
  if (moment < 21) return 0;
  return moment < 39 ? 1 : 2;
}

function getRoastingFrame(clock: number, moment: number) {
  const toast = getToast(moment);
  const glance = Math.min(moment - 24, 30 - moment);
  if (glance > 0) return 27 + Math.min(2, Math.floor(glance * 10));
  if (isBlinking(clock, 3)) return 24 + toast;
  return toast * 8 + (Math.floor(clock * 2) % 8);
}

function getSeatedFrame(clock: number) {
  const moment = clock % mealSeconds;
  const age = moment - eatingAt;
  if (moment < roastingAt) return 40 + Math.floor((moment / roastingAt) * 24);
  if (age < 0) return getRoastingFrame(clock, moment);
  if (age < 0.8) return 30 + Math.floor(age * 5);
  if (age < 1.6) return 33;
  if (age < 4.4) return 34 + (Math.floor(age * 3) % 2);
  if (age < 9.5) return 36 + (Math.floor(age * 3) % 2);
  if (age < 9.8) return 38;
  return age < 10.1 ? 39 : 40;
}

function getWavingFrame(age: number, toast: number) {
  const raised = Math.min(age, 2.6 - age);
  const wave = 2 + (Math.floor(age * 6) % 3);
  const pose = raised < 0.24 ? Math.floor(raised / 0.12) : wave;
  return 64 + toast * 5 + pose;
}

function getHomePose(
  layout: SceneLayout,
  { journey, wavedAt }: Camper,
  time: number
) {
  const clock = journey ? time - journey.endsAt : 12 + time;
  const waveAge = time - wavedAt;
  const isWaving = waveAge < 2.6;
  return {
    ...layout.human,
    sprite: "human" as SpriteName,
    frame: isWaving
      ? getWavingFrame(waveAge, getToast(clock % mealSeconds))
      : getSeatedFrame(clock),
    scale: 1,
    direction: seatedDirection,
    isHome: true,
    isSeated: true,
    isInDoorway: false,
    isInside: false,
    hasStick: true,
    landedAgo: -1
  };
}

function getTumbleFrame(age: number, left: number) {
  if (age < 0.24) return Math.floor(age / 0.08);
  if (left < 0.32) return 11 - Math.floor(left / 0.08);
  return [3, 4, 5, 6, 5][Math.floor(age * 11) % 5];
}

function getFallFrame(age: number, left: number) {
  if (left < 0.36) return 5 - Math.floor(left / 0.12);
  return Math.min(2, Math.floor(age / 0.07));
}

function getSitDownFrame(progress: number) {
  if (progress < 0.45) return 7 - Math.floor((progress / 0.45) * 6);
  return progress < 0.85 ? 1 : 0;
}

function getAwayPose(journey: Journey<CamperMove>, time: number) {
  const place = getJourneyPose(journey, time);
  const { move, direction, age, left, progress } = place;
  const pose = {
    ...place,
    isHome: false,
    isSeated: seatedMoves.includes(move),
    isInDoorway: doorwayMoves.includes(move),
    isInside: move === "inside",
    hasStick: move === "sitDown" && progress > 0.8,
    landedAgo: move === "fall" ? age - 0.14 : -1
  };
  const show = (sprite: SpriteName, frame: number) => ({
    ...pose,
    sprite,
    frame
  });
  const walk = (frame: number) => show("camperWalk", direction * 8 + frame);

  // Walking starts and stops at the step where both feet are side by side.
  const run = () =>
    show("camperRun", direction * 8 + getStepFrame(place, runStride, 8, 0.25));
  const stroll = () => walk(getStepFrame(place, walkStride, 8, 0.25));
  const poses = {
    tumble: () => show("camperTumble", getTumbleFrame(age, left)),
    rise: () => show("humanStand", Math.floor(progress * 7.99)),
    sitDown: () => show("humanStand", getSitDownFrame(progress)),
    fall: () =>
      show(
        "camperFall",
        getCoarseDirection(direction) * 6 + getFallFrame(age, left)
      ),
    turn: () => walk((2 + Math.floor(age * 9)) % 8),
    inside: () => walk(2),
    run,
    enter: run,
    walk: stroll,
    leave: stroll
  };
  return poses[move]();
}

export function isCamperAway({ journey }: Camper, time: number) {
  return journey ? time < journey.endsAt : false;
}

function isCamperFleeing({ journey }: Camper, time: number) {
  return journey ? time < findLeg(journey, "inside").endsAt : false;
}

export function getCamperPose(
  layout: SceneLayout,
  camper: Camper,
  time: number
) {
  return isCamperAway(camper, time)
    ? getAwayPose(camper.journey, time)
    : getHomePose(layout, camper, time);
}

export function getDoorOpenness({ journey, doorWas }: Camper, time: number) {
  if (!journey) return 0;

  const enterAt = findLeg(journey, "enter").startsAt;
  const insideAt = findLeg(journey, "inside").startsAt;
  const leaveAt = findLeg(journey, "leave").startsAt;
  const outAt = findLeg(journey, "walk").startsAt;
  const entering =
    getProgress(time, enterAt - 0.5, enterAt) -
    getProgress(time, insideAt + 0.1, insideAt + 0.7);
  const leaving =
    getProgress(time, leaveAt - 0.6, leaveAt) -
    getProgress(time, outAt + 0.6, outAt + 1.2);
  const age = time - journey.legs[0].startsAt;
  return Math.max(entering + leaving, doorWas * (1 - getProgress(age, 0, 0.5)));
}

export function getPeek({ journey }: Camper, time: number) {
  const { move, age, left } = getJourneyPose(journey, time);
  if (move !== "inside") return 0;
  return Math.min(1, Math.max(0, Math.min(age - 1.1, left - 1) * 1.6));
}

export function waveBack(camper: Camper, time: number): Camper {
  return { ...camper, wavedAt: time };
}

export function getCamperObstacles({ fire, human }: SceneLayout): Obstacle[] {
  return [
    { ...fire, radiusX: 24, radiusY: 7 },
    { x: human.x + 5, y: human.y - 2, radiusX: 19, radiusY: 4 },
    { x: human.x + 16, y: human.y + 4, radiusX: 13, radiusY: 4 }
  ];
}

function getWays(layout: SceneLayout) {
  const { human } = layout;
  const shared = {
    obstacles: getCamperObstacles(layout),
    getScale: (y: number) => getCamperScale(layout, y)
  };
  return {
    run: (...stops: Spot[]) => ({
      ...shared,
      stops,
      speed: 145,
      turningRadius: 11
    }),
    walk: (...stops: Spot[]) => ({
      ...shared,
      stops,
      speed: 54,
      turningRadius: 12
    }),
    aroundLog: (from: Spot) =>
      from.y > human.y - 7 ? [{ x: human.x - 19, y: human.y - 9 }] : []
  };
}

function standUp(
  layout: SceneLayout,
  journey: Journey<CamperMove>
): Journey<CamperMove> {
  const risen = addPause(journey, "rise", riseSeconds);
  return {
    ...risen,
    place: { ...getStandingSpot(layout), scale: 1, direction: seatedDirection }
  };
}

function getStartled(
  layout: SceneLayout,
  journey: Journey<CamperMove>,
  scareCount: number
) {
  const { fire, human } = layout;
  const { run, aroundLog } = getWays(layout);
  const doorstep = getDoorstep(layout);

  const mishaps = [
    () => standUp(layout, addPause(journey, "tumble", 1.3)),
    () => {
      const risen = standUp(layout, journey);
      const { x, y } = risen.place;
      const stumble = {
        x: x + (doorstep.x - x) * 0.25,
        y: y + (doorstep.y - y) * 0.5
      };
      const way = run(...aroundLog(risen.place), stumble);
      return addPause(addWalk(risen, "run", way), "fall", 1);
    },
    () => {
      const risen = standUp(layout, journey);
      const edge = { x: Math.min(fire.x + 46, human.x - 6), y: fire.y + 13 };
      const ran = addWalk(risen, "run", run(edge));
      const facing = addTurn(ran, "run", seatedDirection, 0.02);
      return addPause(facing, "fall", 0.95);
    }
  ];
  return mishaps[scareCount % 3]();
}

// Falls over once in one of three ways, then runs indoors. Someone who is
// already running or hiding only stays away for longer.
export function scareCamper(
  layout: SceneLayout,
  camper: Camper,
  time: number,
  hideSeconds: number
): Camper {
  if (isCamperFleeing(camper, time)) {
    const journey = stayUntil(camper.journey, "inside", time + hideSeconds);
    return { ...camper, journey };
  }

  const { human } = layout;
  const { run, walk, aroundLog } = getWays(layout);
  const pose = getCamperPose(layout, camper, time);
  const { x, y, scale, direction, isHome, isSeated } = pose;
  const doorstep = getDoorstep(layout);
  const room = getRoom(layout);

  const place = { x, y, scale, direction };
  // Halfway through sitting down, only the rest of standing up is needed.
  const risenPart = isSeated && !isHome ? pose.frame / 8 : 0;
  const start = startJourney<CamperMove>(time - risenPart * riseSeconds, place);
  const getUp = () => (isSeated ? standUp(layout, start) : start);
  const startled = isHome
    ? getStartled(layout, start, camper.scareCount)
    : getUp();
  const way = run(...aroundLog(startled.place), doorstep);
  const atDoor = pose.isInDoorway ? startled : addWalk(startled, "run", way);
  const entered = addWalk(atDoor, "enter", { ...run(room), speed: 75 });
  const hidden = addPause(entered, "inside", hideSeconds);

  const facingOut = { ...hidden, place: { ...hidden.place, direction: 10 } };
  const out = addWalk(facingOut, "leave", walk(doorstep));
  const behindLog = { x: human.x - 6, y: human.y - 10 };
  const standing = getStandingSpot(layout);
  const back = addWalk(out, "walk", walk(behindLog, standing));
  const facing = addTurn(back, "turn", seatedDirection, 0.05);
  const seat = { ...facing.place, ...human };

  return {
    ...camper,
    journey: addPause({ ...facing, place: seat }, "sitDown", 1.7),
    droppedAt: isHome ? time : camper.droppedAt,
    scareCount: camper.scareCount + (isHome ? 1 : 0),
    doorWas: getDoorOpenness(camper, time)
  };
}
