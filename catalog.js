export const settings = [
  "Paris street café, alpine train platform, Venetian canal bridge, Japanese temple garden, open air flower market, London park fountain, New York subway platform, Indian palace courtyard, airport check-in hall, Greek seaside village, city rooftop terrace, botanical greenhouse, harbour promenade, ancient Roman plaza, snowy town square, desert bazaar",
  "forest campsite, rocky waterfall, tropical lagoon, mountain cabin, desert oasis, ice cave, jungle ruins, savannah waterhole, red rock canyon, lava field, shipwreck beach, snowy pine forest, mangrove swamp, riverside meadow, misty mountain pass, abandoned bunker",
  "vintage library, chemistry classroom, artist studio, luxury hotel lobby, toy store, attic workshop, rustic kitchen, cozy bookshop, modern office, medieval banquet hall, recording studio, bowling alley, ballet studio, plant-filled sunroom, antique shop, gymnasium",
  "enchanted mushroom village, crystal cavern, floating island castle, underwater palace, dragon treasure room, space station garden, fairy treehouse, moon base, wizard laboratory, glowing forest, giant clock tower, steampunk airship, candy kingdom, sky bridge, haunted mansion, alien desert",
  "Ferris wheel fairground, water park, circus tent, neon arcade, dog playground, giant toy room, dinosaur museum, foam playground, colourful trampoline park, roller rink, maze garden, miniature golf course, carnival game stalls, indoor climbing gym, inflatable castle, aquarium tunnel",
  "sunset vineyard, lakeside picnic, rose garden, beach wedding, candlelit restaurant, tulip farm, fairy light patio, lavender field, lantern festival, snowy chalet, cherry blossom walk, sunset sailboat deck, outdoor cinema, seaside lighthouse, jazz lounge, rooftop pool",
].map((row) => row.split(", "));
const groups = [
  [
    "Where would you wait for a lost friend",
    "Where would you stop for a selfie",
    "Where would you start a walking tour",
    "Where would you leave a clue",
  ],
  [
    "Where would you make a shelter",
    "Where would you light a signal flare",
    "Where would you stash emergency supplies",
    "Where would you watch for rescuers",
  ],
  [
    "Where would you hide a secret note",
    "Where would you look for a missing key",
    "Where would a cat hide",
    "Where would you set down a backpack",
  ],
  [
    "Where would you hide a magic crystal",
    "Where would a portal appear",
    "Where would you look for a hidden passage",
    "Where would a tiny dragon sleep",
  ],
  [
    "Where would you head first",
    "Where would your friends pose for a photo",
    "Where would you look for a dropped ticket",
    "Where would you meet after the fun",
  ],
  [
    "Where would you propose",
    "Where would you pose for a portrait",
    "Where would you leave a bouquet",
    "Where would you wait for your date",
  ],
];
export function prompts(name, category) {
  return groups[category].map((q) => q + " in this " + name + "?");
}
export const originals = [
  [
    "You lost your friend. Where would you wait?",
    "Where would you buy a snack?",
    "Where would you take a photo?",
    "Where would you leave a suitcase?",
  ],
  [
    "Which seat would you pick?",
    "Where would you sit on a first date?",
    "Where would you hide from a zombie?",
    "Where would you look for a lost wallet?",
  ],
  [
    "Where would you build a shelter?",
    "Where would you bury treasure?",
    "Where would you land a boat?",
    "Where would you watch the sunset?",
  ],
  [
    "Where would you hide a secret letter?",
    "Where would a cat take a nap?",
    "Where would you keep your favourite possession?",
    "Where would you put a new lamp?",
  ],
];
export const scenes = [
  ...originals,
  ...settings.flatMap((names, c) => names.map((name) => prompts(name, c))),
];
export function sceneStyle(id) {
  if (id >= 100)
    return {
      backgroundImage:
        "url(/generated/" +
        id +
        (import.meta.env?.VITE_CLOUDFLARE === "true" ? ")" : ".webp)"),
      backgroundSize: "cover",
    };
  const n = id < 4 ? 2 : 4,
    slot = id < 4 ? id : (id - 4) % 16;
  const file =
    id < 4 ? "scenes.png" : "pack" + Math.floor((id - 4) / 16) + ".webp";
  return {
    backgroundImage: "url(/" + file + ")",
    backgroundSize: n * 100 + "% " + n * 100 + "%",
    backgroundPosition:
      ((slot % n) * 100) / (n - 1) +
      "% " +
      (Math.floor(slot / n) * 100) / (n - 1) +
      "%",
  };
}
