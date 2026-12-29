/* JS mirror of the CSS theme tokens, for ECharts options */

export function chartColors(theme) {
  const dark = theme === "dark";
  return {
    mono: "'IBM Plex Mono', monospace",
    ui: "'Jost', sans-serif",
    ink: dark ? "#f1fffd" : "#062a4a",
    dim: dark ? "#b9dce3" : "#33576a",
    faint: dark ? "#8ab5c1" : "#506c79",
    accent: dark ? "#36d9c6" : "#0d7f7b",
    accentSoft: dark ? "rgba(54,217,198,0.16)" : "rgba(13,127,123,0.13)",
    line: dark ? "rgba(241,255,253,0.42)" : "rgba(6,42,74,0.28)",
    lineSoft: dark ? "rgba(241,255,253,0.18)" : "rgba(6,42,74,0.14)",
    bg: dark ? "#031423" : "#fbfdfc",
    panel: dark ? "#041f35" : "#ffffff",
    gold: dark ? "#d4b46a" : "#a8842e",
    /* teal ramp for multi-series (sunburst) */
    ramp: dark
      ? ["#36d9c6", "#16b7ab", "#8df6e4", "#14968e", "#83f2df", "#bcfef1", "#0d7f7b", "#57e6d1"]
      : ["#0d7f7b", "#064760", "#075c69", "#0d7f7b", "#58bcb4", "#062a4a", "#16b7ab", "#57e6d1"],
  };
}
