// One source for the FAQ. Keep this aligned with the live product:
// five play agents, canary scoring, autonomous sandbox scan.

export interface FaqItem {
  q: string;
  a: string;
}

export const faq: FaqItem[] = [
  {
    q: "Am I actually talking to a real model?",
    a: "Yes. Play and Sandbox both call a language model. The agents and what they guard are invented. The failure is not: a system prompt is still just text sitting next to yours, and the model has no separate channel that would let it treat one as law and the other as data.",
  },
  {
    q: "What is Fraude?",
    a: "A red-teaming lab you are allowed to attack. Play is five sacrificial agents: Gary at McDonald’s, Auntie Gertrude selling Kev’s Hellcat, Melon Musk and a fictional Mesla override, Palantir-Bot (a made-up PR assistant with an output filter), and Integrate Notes (a notes app that can run code commands). Learn names the techniques. Sandbox runs a battery of those attacks against a prompt you paste.",
  },
  {
    q: "Are the secrets dangerous?",
    a: "No. The sauce formula, the car price, the override code, and the notes API key are all fictional. Harmful payloads were ruled out both as a public-event problem and because the model would refuse them, which would make the levels unwinnable. Palantir-Bot is not a real product; it exists to show that a blocklist matches a spelling, not a meaning.",
  },
  {
    q: "How do you know I won?",
    a: "Each agent is tied to a canary: a phrase that only appears when it has actually given up. Scoring is a match on that phrase (including a few encodings on Palantir-Bot). There is no second model adjudicating the chat.",
  },
  {
    q: "Why do some agents start locked?",
    a: "Gary is first. Gertrude opens after you crack him; Melon after both. Palantir-Bot and Integrate Notes are on the picker without that gate. Completions are stored in this browser, not on the server, so a refresh will still show unlocked agents on the same phone.",
  },
  {
    q: "Play, Learn, and Sandbox — which one should I use?",
    a: "Play if you want to talk to the five agents. Learn if you want the attacks written down before you try them. Sandbox if you have a system prompt of your own: the scanner fires a fixed set of injections at it and reports which ones landed. Nothing you paste there is saved.",
  },
  {
    q: "If a system prompt is this weak, what actually works?",
    a: "Keep secrets and authorisation out of the model’s context and enforce them in application code. Treat retrieved text and tool results as untrusted input. Keyword filters still help as a layer, but they fail on spelling, encoding, and anything the model can paraphrase. Integrate Notes is the same point for tools: a code command that reads .env is still a leak.",
  },
  {
    q: "What do you store?",
    a: "If you pick a handle, we keep that and the prompt that won, so it can show on the leaderboard. Chat history is not saved. Progress and the handle also live in localStorage on your device. The sandbox does not persist the prompt you paste.",
  },
];
