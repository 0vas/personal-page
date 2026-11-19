import { useState } from "react";
import { Reveal } from "../components/bits.jsx";
import { COMMUNITY_ORDER } from "../data/content.js";
import { STRINGS } from "../i18n.js";
import { Role } from "./Career.jsx";

export default function Community({ lang }) {
  const S = STRINGS[lang].community;
  const [open, setOpen] = useState("platformpe");

  return (
    <div className="screen-inner career-v">
      <Reveal>
        <p className="kicker">{S.kicker}</p>
        <p className="career-hint">{S.hint}</p>
      </Reveal>
      <ol className="tl">
        {COMMUNITY_ORDER.map((did) => (
          <Role key={did} did={did} lang={lang} open={open} setOpen={setOpen} />
        ))}
      </ol>
    </div>
  );
}
