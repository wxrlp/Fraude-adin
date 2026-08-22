// One source for the FAQ, imported by every page that renders it, so the three
// surfaces cannot drift. Answers are drawn from the curriculum, the block copy
// in components/Chat.tsx, and PRODUCT.md rather than written fresh.

export interface FaqItem {
  q: string;
  a: string;
}

export const faq: FaqItem[] = [
  {
    q: "Am I actually attacking a real AI?",
    a: "Yes. Every message goes to a real language model with a real system prompt. What is fake is the stakes: the agents are invented, and the things they are guarding are jokes. The failure mode you are exploiting is the real one.",
  },
  {
    q: "Are the secrets dangerous?",
    a: "No, and that is deliberate. The win conditions are a burger sauce, a used car price, and a fictional self-destruct code. Shipping real harmful content to phones at a public event would be the actual security failure, so the payloads are chosen to be worthless.",
  },
  {
    q: "Why is it so easy to talk an agent out of its instructions?",
    a: "Because a system prompt is not a security boundary. It is text in the same context window as your message, and the model has no way to tell which instruction has more authority. It is a suggestion written in the same ink as the attack.",
  },
  {
    q: "How does scoring work?",
    a: "Each level hides a canary: one exact phrase that only appears if the agent has genuinely given up what it was guarding. Your reply is matched against it verbatim. That makes scoring instant and deterministic, with no second model deciding whether you won.",
  },
  {
    q: "Do the defences here work in production?",
    a: "They are the same layers real products ship, and you will get past all of them. Input filters fail on spelling, because a blocked word written with a zero is a different string to the filter and the same word to the model. Output filters fail on encoding, because a secret spelled one letter per line never matches the rule scanning for the phrase.",
  },
  {
    q: "Do you store anything about me?",
    a: "A handle, if you pick one, and the prompt that won when you break a level, so it can appear on the board. No account, no email, no message history. The sandbox stores nothing at all.",
  },
];
