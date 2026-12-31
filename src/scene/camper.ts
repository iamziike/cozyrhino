import type { SpriteName } from "@/scene/atlas";
import {
  addPause,
  addTurn,
  addWalk,
  getJourneyEnd,
  getJourneyPose,
  getLegStart,
  getStartDirection,
  type Journey,
  startJourney
} from "@/scene/journey";
import type { SceneLayout, Spot } from "@/scene/layout";
import { getProgress, isBlinking } from "@/scene/random";
import { cabinScale } from "@/scene/rhino";

type CamperMove =
  | "tumble"
  | "rise"
  | "fall"
  | "turnFast"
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
  scaredAt: number;
  droppedAt: number;
  singedAt: number;
  scareCount: number;
  doorWas: number;
};

const seatedDirection = 6;
const runSpeed = 145;
const runStride = 56;
const walkSpeed = 54;
const walkStride = 40;
const seatedMoves: CamperMove[] = ["tumble", "rise", "sitDown"];
const doorwayMoves: CamperMove[] = ["enter", "inside", "leave"];

export function createCamper(): Camper {
  return {
    journey: null,
    wavedAt: -100,
    scaredAt: -100,
    droppedAt: -100,
    singedAt: -100,
    scareCount: 0,
    doorWas: 0
  };
}

// Just in front of the log, where the camper's feet are when sitting.
function getStandingSpot({ human }: SceneLayout) {
  return { x: human.x - 10, y: human.y + 2 };
}

function getDoorstep({ cabin }: SceneLayout) {
  return { x: cabin.x + 1, y: cabin.y - 4 };
}

// Behind the wall to the right of the door.
function getRoom({ cabin }: SceneLayout) {
  return { x: cabin.x + 21, y: cabin.y - 9 };
}

function getCamperScale(layout: SceneLayout, y: number) {
  const home = getStandingSpot(layout).y;
  const depth = getProgress(home - y, 0, home - getDoorstep(layout).y);
  return 1 - depth * (1 - cabinScale);
}

// Takes a new marshmallow out of the box, roasts it, eats it and starts again.
function getSeatedFrame(clock: number) {
  const breath = Math.floor(clock * 2) % 8;
  const moment = clock % 44;
  if (moment < 0.9) return 19;
  if (moment < 1.3) return 20;
  if (moment < 2.1) return 21;
  if (moment < 2.5) return 20;
  if (moment < 3.3) return 22;
  if (moment < 14) return isBlinking(clock, 3) ? 8 : breath;
  if (moment < 14.3) return 9;
  if (moment < 18) return 10;
  if (moment < 18.3) return 9;
  if (moment < 34) return isBlinking(clock, 3) ? 8 : breath;
  if (moment < 34.5) return 11;
  if (moment < 39) return (moment - 34.5) % 2 < 0.8 ? 12 : 13;
  if (moment < 42.5) return 17 + (Math.floor(moment * 3) % 2);
  return 19;
}

function getHomePose(
  layout: SceneLayout,
  { journey, wavedAt }: Camper,
  time: number
) {
  const homeAge = journey ? time - getJourneyEnd(journey) : 20 + time;
  const waveAge = time - wavedAt;
  const waveFrame = 14 + (Math.floor(waveAge * 6) % 3);
  return {
    ...layout.human,
    sprite: "human" as SpriteName,
    frame: waveAge < 2.5 ? waveFrame : getSeatedFrame(homeAge),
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

function getTumbleFrame(age: number, progress: number) {
  if (age < 0.1) return 0;
  if (age < 0.2) return 1;
  if (progress < 0.76) return 2 + (Math.floor(age * 9) % 3);
  return progress < 0.88 ? 5 : 6;
}

function getFallFrame(progress: number) {
  if (progress < 0.14) return 0;
  return progress < 0.74 ? 1 : 2;
}

// Leans down for the stick on the grass before settling on the log.
function getSitDownFrame(progress: number) {
  if (progress < 0.45) return 7 - Math.floor((progress / 0.45) * 6);
  return progress < 0.85 ? 1 : 0;
}

function getStep(travelled: number, stride: number) {
  return Math.floor((travelled / stride) * 8) % 8;
}

function getAwayPose(journey: Journey<CamperMove>, time: number) {
  const place = getJourneyPose(journey, time);
  const { move, direction, age, progress, travelled } = place;
  const pose = {
    ...place,
    isHome: false,
    isSeated: seatedMoves.includes(move),
    isInDoorway: doorwayMoves.includes(move),
    isInside: move === "inside",
    hasStick: move === "sitDown" && progress > 0.65,
    landedAgo: move === "fall" ? age - 0.12 : -1
  };
  const show = (sprite: SpriteName, frame: number, count: number) => ({
    ...pose,
    sprite,
    frame: direction * count + frame
  });
  const showSeated = (sprite: SpriteName, frame: number) => ({
    ...pose,
    sprite,
    frame
  });

  const run = () => show("camperRun", getStep(travelled, runStride), 8);
  const walk = () => show("camperWalk", getStep(travelled, walkStride), 8);
  const poses = {
    tumble: () => showSeated("camperTumble", getTumbleFrame(age, progress)),
    rise: () => showSeated("humanStand", Math.floor(progress * 7.99)),
    sitDown: () => showSeated("humanStand", getSitDownFrame(progress)),
    fall: () => show("camperFall", getFallFrame(progress), 3),
    turnFast: () => show("camperRun", Math.floor(age * 18) % 8, 8),
    turn: () => show("camperWalk", Math.floor(age * 9) % 8, 8),
    inside: () => show("camperWalk", 0, 8),
    run,
    enter: run,
    walk,
    leave: walk
  };
  return poses[move]();
}

export function isCamperAway({ journey }: Camper, time: number) {
  return journey ? time < getJourneyEnd(journey) : false;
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

  const findStart = (move: CamperMove) =>
    getLegStart(
      journey,
      journey.legs.findIndex((leg) => leg.move === move)
    );
  const goesIn = journey.legs.some((leg) => leg.move === "enter");
  const enterAt = findStart("enter");
  const insideAt = findStart("inside");
  const leaveAt = findStart("leave");
  const outAt = findStart("walk");
  const entering = goesIn
    ? getProgress(time, enterAt - 0.5, enterAt) -
      getProgress(time, insideAt + 0.1, insideAt + 0.7)
    : 0;
  const leaving =
    getProgress(time, leaveAt - 0.6, leaveAt) -
    getProgress(time, outAt + 0.6, outAt + 1.2);
  const age = time - journey.startedAt;
  return Math.max(entering + leaving, doorWas * (1 - getProgress(age, 0, 0.5)));
}

// How far the camper has risen behind the window while hiding, from 0 to 1.
export function getPeek({ journey }: Camper, time: number) {
  const { index, move, age } = getJourneyPose(journey, time);
  if (move !== "inside") return 0;

  const remaining = journey.legs[index].seconds - age - 1;
  return Math.min(1, Math.max(0, Math.min(age - 1.1, remaining) * 1.6));
}

export function waveBack(camper: Camper, time: number): Camper {
  return { ...camper, wavedAt: time };
}

function addRunInside(
  journey: Journey<CamperMove>,
  layout: SceneLayout,
  hasTrip: boolean
) {
  const { human } = layout;
  const doorstep = getDoorstep(layout);
  const getScale = (y: number) => getCamperScale(layout, y);
  // Goes around the end of the log instead of through it.
  const getBend = (from: Spot) => ({
    x: from.y > human.y - 6 ? Math.min(from.x + 4, human.x - 15) : from.x,
    y: from.y - Math.min(20, (from.y - doorstep.y) / 2)
  });
  const start = journey.place;
  const bend = getBend(start);
  const direction = getStartDirection(start, bend, doorstep, getScale);
  const turned = addTurn(journey, "turnFast", direction, 0.05);
  if (!hasTrip) {
    return addWalk(turned, "run", runSpeed, bend, doorstep, getScale);
  }

  const stumble = {
    x: start.x + (doorstep.x - start.x) * 0.16,
    y: start.y + (doorstep.y - start.y) * 0.45
  };
  const ran = addWalk(
    turned,
    "run",
    runSpeed,
    { x: start.x - 4, y: (start.y + stumble.y) / 2 },
    stumble,
    getScale
  );
  const fallen = addPause(ran, "fall", 1);
  const onwards = getBend(stumble);
  return addWalk(fallen, "run", runSpeed, onwards, doorstep, getScale);
}

function addWayHome(journey: Journey<CamperMove>, layout: SceneLayout) {
  const doorstep = getDoorstep(layout);
  const standing = getStandingSpot(layout);
  const getScale = (y: number) => getCamperScale(layout, y);

  const leaving = addTurn(journey, "inside", 8, 0.05);
  const out = addWalk(leaving, "leave", 62, doorstep, doorstep, getScale);
  const bend = { x: standing.x - 5, y: standing.y - 20 };
  const back = addWalk(out, "walk", walkSpeed, bend, standing, getScale);
  const facing = addTurn(back, "turn", seatedDirection, 0.12);
  const seat = { ...facing.place, ...layout.human };
  return addPause({ ...facing, place: seat }, "sitDown", 1.7);
}

// Runs into the cabin from wherever the camper is, after one of three mishaps.
export function scareCamper(
  layout: SceneLayout,
  camper: Camper,
  time: number,
  hideSeconds: number
): Camper {
  const { fire, human } = layout;
  const pose = getCamperPose(layout, camper, time);
  const { x, y, scale, direction, isSeated, isInDoorway, isInside } = pose;
  const getScale = (spotY: number) => getCamperScale(layout, spotY);
  const start = startJourney<CamperMove>(time, { x, y, scale, direction });
  const mishap = isSeated ? camper.scareCount % 3 : -1;

  const stand = (journey: Journey<CamperMove>) => ({
    ...journey,
    place: { ...getStandingSpot(layout), scale: 1, direction: seatedDirection }
  });
  const isUp = isSeated && !pose.isHome;
  const risen = stand(addPause(start, "rise", isUp ? 0.2 : 0.28));

  const mishaps = [
    () => {
      const seat = { ...start, place: { ...start.place, ...human } };
      return stand(addPause(addPause(seat, "tumble", 1.3), "rise", 0.28));
    },
    () => risen,
    // Stumbles the wrong way and lands right beside the flames.
    () => {
      const edge = { x: fire.x + 36, y: fire.y + 13 };
      const turned = addTurn(risen, "turnFast", 7, 0.05);
      const ran = addWalk(turned, "run", 90, edge, edge, getScale);
      return addPause(addTurn(ran, "turnFast", 6, 0.05), "fall", 0.9);
    }
  ];
  const onFoot = () => addPause(start, "fall", 0.9);
  const getStartled = mishaps[mishap] ?? onFoot;
  const outside = () => addRunInside(getStartled(), layout, mishap === 1);
  const atDoor = isInDoorway ? start : outside();
  const room = getRoom(layout);
  const entered = isInside
    ? atDoor
    : addWalk(atDoor, "enter", 75, room, room, getScale);
  const hidden = addPause(entered, "inside", hideSeconds);

  return {
    ...camper,
    journey: addWayHome(hidden, layout),
    scaredAt: time,
    droppedAt: pose.hasStick ? time : camper.droppedAt,
    singedAt: mishap === 2 ? time + 0.9 : -100,
    scareCount: isSeated ? camper.scareCount + 1 : camper.scareCount,
    doorWas: getDoorOpenness(camper, time)
  };
}
