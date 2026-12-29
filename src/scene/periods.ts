export const periodSettings = {
  sunrise: {
    sky: ["#3f4a86", "#6a639c", "#a077a6", "#d98f9c", "#f6b08d", "#ffd59a"],
    haze: "#e6a99b",
    ambient: [255, 214, 204],
    cloudLight: "#ffe3c4",
    cloudShade: "#b98aa8",
    orb: { x: 0.36, y: 0.86, isMoon: false },
    shadow: { lean: 0.5, length: 0.42, strength: 0.26 },
    lamps: 0.7,
    fire: 0.55,
    stars: 0.25,
    mist: 0.5,
    life: "day"
  },
  morning: {
    sky: ["#4d9fdc", "#6bb4e6", "#8dc9ee", "#b0dcf3", "#d0ebf4", "#eaf6ee"],
    haze: "#bcdde8",
    ambient: [255, 252, 244],
    cloudLight: "#ffffff",
    cloudShade: "#bcd6ee",
    orb: { x: 0.16, y: 0.34, isMoon: false },
    shadow: { lean: -0.45, length: 0.2, strength: 0.26 },
    lamps: 0,
    fire: 0.12,
    stars: 0,
    mist: 0.18,
    life: "day"
  },
  afternoon: {
    sky: ["#2f86d1", "#4a9bdd", "#69b0e6", "#8dc6ee", "#b3dbf2", "#d8edf0"],
    haze: "#a9d0e4",
    ambient: [255, 255, 250],
    cloudLight: "#ffffff",
    cloudShade: "#a9cbea",
    orb: { x: 0.9, y: 0.14, isMoon: false },
    shadow: { lean: -0.3, length: 0.14, strength: 0.3 },
    lamps: 0,
    fire: 0.12,
    stars: 0,
    mist: 0,
    life: "day"
  },
  sunset: {
    sky: ["#2b2458", "#57326f", "#96457c", "#d9636f", "#f7935f", "#ffcb75"],
    haze: "#c46a78",
    ambient: [255, 186, 158],
    cloudLight: "#ffb98a",
    cloudShade: "#8f4a80",
    orb: { x: 0.5, y: 0.84, isMoon: false },
    shadow: { lean: 0.12, length: 0.55, strength: 0.32 },
    lamps: 1,
    fire: 0.7,
    stars: 0.35,
    mist: 0.25,
    life: "day"
  },
  evening: {
    sky: ["#14163c", "#262250", "#443066", "#6f4078", "#a5587e", "#d98079"],
    haze: "#6a4672",
    ambient: [122, 106, 168],
    cloudLight: "#b0708f",
    cloudShade: "#41305f",
    orb: { x: 0.17, y: 0.34, isMoon: true },
    shadow: { lean: 0, length: 0, strength: 0 },
    lamps: 1,
    fire: 1,
    stars: 0.75,
    mist: 0.45,
    life: "evening"
  },
  night: {
    sky: ["#070b22", "#0c1433", "#142148", "#1d325f", "#2b4776", "#41618c"],
    haze: "#2a426b",
    ambient: [66, 84, 146],
    cloudLight: "#4c6794",
    cloudShade: "#1b2c55",
    orb: { x: 0.88, y: 0.18, isMoon: true },
    shadow: { lean: 0, length: 0, strength: 0 },
    lamps: 1,
    fire: 1,
    stars: 1,
    mist: 0.4,
    life: "night"
  }
};

export type PeriodSettings = (typeof periodSettings)["night"];
