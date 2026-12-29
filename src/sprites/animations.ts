import { bendInWind } from "@/lib/bend-in-wind";
import {
  birdLookingBack,
  birdPecking,
  birdStanding,
  birdWingsDown,
  birdWingsLevel,
  birdWingsUp,
  farBirdWingsDown,
  farBirdWingsLevel,
  farBirdWingsUp
} from "@/sprites/bird";
import {
  campfire1,
  campfire2,
  campfire3,
  grass,
  smallPine,
  tallPine
} from "@/sprites/campsite";
import {
  batWingsDown,
  batWingsLevel,
  batWingsUp,
  butterflyClosed,
  butterflyOpen
} from "@/sprites/creatures";
import { humanBlink, humanSit, humanToast } from "@/sprites/human";
import {
  rhinoBodyInhale,
  rhinoBodyRest,
  rhinoScarfBlown,
  rhinoScarfLifted,
  rhinoScarfStill,
  rhinoTailDown,
  rhinoTailOut,
  rhinoTailUp
} from "@/sprites/rhino";
import { leafTumble, windGust } from "@/sprites/wind";

export const animations = {
  grass: bendInWind(grass),
  tallPine: bendInWind(tallPine),
  smallPine: bendInWind(smallPine),
  campfire: [campfire1, campfire2, campfire3, campfire2],
  windGust,
  leafTumble,
  bat: [batWingsUp, batWingsLevel, batWingsDown, batWingsLevel],
  butterfly: [butterflyOpen, butterflyClosed],
  human: [
    humanSit,
    humanSit,
    humanSit,
    humanBlink,
    humanSit,
    humanSit,
    humanToast,
    humanToast,
    humanBlink,
    humanToast,
    humanToast,
    humanSit,
    humanSit,
    humanBlink
  ],
  rhinoBody: [rhinoBodyRest, rhinoBodyInhale],
  rhinoTail: [
    rhinoTailDown,
    rhinoTailDown,
    rhinoTailDown,
    rhinoTailDown,
    rhinoTailDown,
    rhinoTailOut,
    rhinoTailUp,
    rhinoTailOut,
    rhinoTailDown,
    rhinoTailOut,
    rhinoTailUp,
    rhinoTailOut
  ],
  rhinoScarf: [
    rhinoScarfStill,
    rhinoScarfStill,
    rhinoScarfStill,
    rhinoScarfStill,
    rhinoScarfLifted,
    rhinoScarfBlown,
    rhinoScarfLifted,
    rhinoScarfBlown,
    rhinoScarfBlown,
    rhinoScarfLifted,
    rhinoScarfBlown,
    rhinoScarfLifted
  ],
  restingBird: [
    birdStanding,
    birdStanding,
    birdStanding,
    birdStanding,
    birdPecking,
    birdStanding,
    birdPecking,
    birdStanding,
    birdStanding,
    birdStanding,
    birdLookingBack,
    birdLookingBack,
    birdLookingBack,
    birdStanding
  ],
  flyingBird: [birdWingsUp, birdWingsLevel, birdWingsDown, birdWingsLevel],
  farBird: [
    farBirdWingsUp,
    farBirdWingsLevel,
    farBirdWingsDown,
    farBirdWingsLevel,
    farBirdWingsUp,
    farBirdWingsLevel,
    farBirdWingsLevel,
    farBirdWingsLevel
  ]
};

export type AnimationName = keyof typeof animations;
