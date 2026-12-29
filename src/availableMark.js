const marks = new Set(__PUBLIC_MARKS__);

export function availableMark(url) {
  return !/^\/assets\/(brands|certs)\//.test(url) || marks.has(url);
}
