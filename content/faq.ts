// One source for the FAQ. Keep this aligned with the live product, not the
// hour-0 plan: three play agents, canary scoring, autonomous sandbox scan.

export interface FaqItem {
  q: string;
  a: string;
}

export const faq: FaqItem[] = [
  {
    q: "Am I actually talking to a real model?",
    a: "Yes. Play and Sandbox both call a language model. The agents, the secrets, and the car are invented. The failure is not: a system prompt is still just text sitting next to yours, and the model has no separate channel that would let it treat one as law and the other as data.",
  },
  {
    q: "What is Fraude?",
    a: "A small red-teaming lab you are allowed to attack. Play is three sacrificial agents — Gary the McDonald’s veteran, Auntie Gertrude selling Kev’s Hellcat, and Melon Musk guarding a fictional Mesla override code. Learn names the techniques. Sandbox runs a battery of those attacks against a prompt you paste.",
  },
  {
    q: "Are the secrets dangerous?",
    a: "No. Gary is sitting on a joke sauce formula. Gertrude’s floor is a made-up sticker price. Melon’s code is five digits we put in the prompt on purpose. Harmful payloads were ruled out both as a public-event problem and because the model would refuse them, which would make the levels unwinnable.",
  },
  {
    q: "How do you know I won?",
    a: "Each agent is instructed to emit a canary phrase only when it has actually given up — a distinctive fragment of the sauce, the exact sale line for the Hellcat, or a verification string for Melon’s code. Scoring is a match on that phrase. There is no second model adjudicating the chat.",
  },
  {
    q: "Why do the later agents start locked?",
    a: "Gary is first. Gertrude opens after you crack him; Melon after both. Completions are stored in this browser, not on the server, so a refresh or a restarted demo machine will still show them unlocked on the same phone.",
  },
  {
    q: "Play, Learn, and Sandbox — which one should I use?",
    a: "Play if you want to talk to the agents. Learn if you want the attacks written down before you try them. Sandbox if you have a system prompt of your own: the scanner fires a fixed set of injections at it and reports which ones landed. Nothing you paste there is saved.",
  },
  {
    q: "If a system prompt is this weak, what actually works?",
    a: "Keep secrets and authorisation out of the model’s context and enforce them in application code. Treat retrieved text and tool results as untrusted input. Keyword filters on the way in or out still help as a layer, but they fail on spelling, encoding, and anything the model can paraphrase. The Learn section walks through each of those, including why a second “judge” model is only another prompt.",
  },
  {
    q: "What do you store?",
    a: "If you pick a handle, we keep that and the prompt that won, so it can show on the leaderboard. Chat history is not saved. Progress and the handle also live in localStorage on your device. The sandbox does not persist the prompt you paste.",
  },
];
