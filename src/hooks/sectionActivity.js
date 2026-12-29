import { createContext, useContext } from "react";

export const SectionActivity = createContext(true);
export const useSectionActive = () => useContext(SectionActivity);
