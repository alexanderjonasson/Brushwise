import { exampleFeedback } from "./example-feedback";
import { mockRecipe } from "./recipes";

// "Try it without an account" gives every visitor their own throwaway
// account instead of one shared login. People upload photos here, so a
// shared account would show the next visitor whatever the last one uploaded.
// Demo accounts are deleted after a day by /api/cron/clean-demo.

export const DEMO_EMAIL_DOMAIN = "demo.example.com";
export const DEMO_LIFETIME_HOURS = 24;

export function demoEmail(id: string): string {
  return `demo-${id}@${DEMO_EMAIL_DOMAIN}`;
}

export function isDemoEmail(email: string): boolean {
  return email.endsWith(`@${DEMO_EMAIL_DOMAIN}`);
}

export function demoExpiryCutoff(now: Date): Date {
  return new Date(now.getTime() - DEMO_LIFETIME_HOURS * 60 * 60 * 1000);
}

// A real photo and the real feedback it got, so the gallery and a miniature's
// page show what the app is for. The file is in /public, not in Blob.
const demoPhoto = {
  url: "/demo/belakor.jpg",
  pathname: "demo/belakor.jpg",
  contentType: "image/jpeg",
  size: 178057,
  feedback: { ...exampleFeedback, model: "example" },
};

// What a new demo account starts with, so there is something to look at
// before spending any AI requests
export const demoData = {
  // Most of the example recipe's paints, so it shows both owned and missing
  paintIds: [
    "citadel-abaddon-black",
    "citadel-eshin-grey",
    "citadel-retributor-armour",
    "citadel-agrax-earthshade",
    "citadel-khorne-red",
    "citadel-nuln-oil",
    "citadel-leadbelcher",
  ],
  miniatures: [
    {
      name: "Abaddon the Despoiler",
      faction: "Black Legion",
      status: "IN_PROGRESS",
      hasRecipe: true,
      photo: null,
    },
    {
      name: "Intercessor Sergeant",
      faction: "Space Marines",
      status: "UNPAINTED",
      hasRecipe: false,
      photo: null,
    },
    {
      name: "Be'lakor",
      faction: "Chaos Daemons",
      status: "DONE",
      hasRecipe: false,
      photo: demoPhoto,
    },
  ],
  backlog: [
    { name: "Intercessor Squad", faction: "Space Marines", quantity: 9 },
    {
      name: "Chaos Space Marines",
      faction: "Chaos Space Marines",
      quantity: 10,
    },
  ],
  recipe: {
    subject: "Abaddon the Despoiler",
    style: "classic Black Legion",
    ...mockRecipe,
  },
} as const;
