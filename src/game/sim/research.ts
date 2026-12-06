export interface ResearchProject {
  id: string;
  name: string;
  field: "aerodynamics" | "chassis";
  description: string;
  partId: string;
  cost: number;
  requiredChallenge: string;
}

export const RESEARCH_PROJECTS: ResearchProject[] = [
  {
    id: "cfd-ground-effects",
    name: "Ground-Effect CFD",
    field: "aerodynamics",
    description: "Learn how the front lip, the flat floor, and the back tunnels work together to push the car down.",
    partId: "aero-gt",
    cost: 5,
    requiredChallenge: "c3",
  },
  {
    id: "swan-neck-wing",
    name: "Swan-Neck Wing Study",
    field: "aerodynamics",
    description: "A smarter wing mount, so the wing pushes the car down without catching as much wind.",
    partId: "wing-swan",
    cost: 7,
    requiredChallenge: "c4",
  },
  {
    id: "wide-track-tyres",
    name: "Wide-Track Tyre Programme",
    field: "chassis",
    description: "Check that wider tyres fit, and build the bodywork so they don't rub.",
    partId: "body-wide",
    cost: 6,
    requiredChallenge: "c4",
  },
];

export function researchProjectForPart(partId: string): ResearchProject | undefined {
  return RESEARCH_PROJECTS.find((project) => project.partId === partId);
}
