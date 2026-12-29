export const backgrounds = ["original","ink","tide","film"];
export function backgroundMode(search) {
  const value = new URLSearchParams(search).get("bg");
  return backgrounds.includes(value) ? value : "original";
}

const bySection = {
  profile:"tide", career:"film", community:"ink", speaking:"ink",
  projects:"ink", education:"film", certifications:"ink", contact:"tide"
};
export function sectionBackground(screen, preference) {
  return backgrounds.includes(preference) ? preference : bySection[screen] || "ink";
}
