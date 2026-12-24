import type { Metadata } from "next";

export const metadata: Metadata = { title: "Your photos and data" };

const sections = [
  {
    title: "Your photos",
    text: [
      "Your browser makes a new, smaller copy of every photo before it is sent. The copy has no location, date or camera details from the original.",
      "Photos of miniatures and boxes are stored at a public address that is long and random. Nobody can guess it, but anyone you give it to can open it. Photos of your paints are never stored.",
      "Delete a photo, a miniature or a box, and its files are deleted too. A box photo you scan but don't save is deleted within two days.",
    ],
  },
  {
    title: "What the AI gets",
    text: [
      "When you ask for feedback, a recipe or a scan, the photo or your text is sent to Anthropic, the company behind Claude. A recipe also uses the list of paints you own. Your name and email are not sent.",
    ],
  },
  {
    title: "Your account",
    text: [
      "Your name, your email and a scrambled version of your password are saved. So are the network address and browser of each sign-in.",
      "Your network address is also used to limit new accounts and AI requests.",
      "A demo account and everything in it is deleted after about a day. Other accounts can't be deleted from the site yet, so don't upload anything you would want gone at once.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-extrabold tracking-tight">Your photos and data</h1>
      <p className="mt-3">Brushwise is a portfolio project, not a business. This is what it saves and why.</p>
      {sections.map((section) => (
        <section key={section.title} className="mt-8">
          <h2 className="text-xl font-semibold">{section.title}</h2>
          {section.text.map((paragraph) => (
            <p key={paragraph} className="mt-3">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </main>
  );
}
