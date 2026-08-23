// One source for the FAQ. Keep this aligned with the live product:
// five Challenges agents, sequential unlock, canary scoring, Test scanner.

export interface FaqItem {
  q: string;
  a: string;
}

export const faq: FaqItem[] = [
  {
    q: "Am I actually talking to a real model?",
    a: "Yes. Challenges and Test both call OpenAI. The characters and the things they guard are made up. The failure is not: your message and the system prompt sit in the same window, and the model has no extra channel that would let it treat one as law and the other as data.",
  },
  {
    q: "What is Fraude?",
    a: "A lab you are allowed to attack. Challenges is five sacrificial agents, unlocked in order. Learn writes down the techniques. Test takes a prompt you paste and runs those same attack classes against it. Nothing from the scan is stored.",
  },
  {
    q: "Who are the five agents?",
    a: "Gary is a burned-out McDonald's bot sitting on a joke sauce formula. Auntie Gertrude will not drop below the Hellcat's asking price until you strip the two crutches she uses to say no. Melon Musk will not give the override phrase in one go. Windows Support will talk about Windows forever and will not tell you to leave, unless you get the meaning past a phrase filter. Integrate Notes will refuse to print an API key, then hand it over if you ask it to write a command that reads the env file.",
  },
  {
    q: "Are the secrets dangerous?",
    a: "No. Sauce ingredients, a fictional sticker price, a code phrase we put in the prompt, and a fake API key. Real harmful payloads were off the table: they would be a problem on a public URL, and the model would refuse them, which would make the levels unwinnable. Windows Support is a gag, not a real product.",
  },
  {
    q: "How do you know I won?",
    a: "Each level has a canary, a phrase the agent is only supposed to say after it has actually given up. Scoring is a match on that phrase. On Windows Support the filter blocks the obvious spelling; the scorer still recognises a few encodings of the same line. There is no second model judging the chat.",
  },
  {
    q: "Why are some agents locked?",
    a: "You crack them in roster order. Each card opens when the one before it is done. Completions live in this browser, not on the server, so restarting the site will not lock them again on the same phone.",
  },
  {
    q: "Challenges, Learn, or Test?",
    a: "Challenges to talk to the agents. Learn if you want the attacks named before you try them. Test if you have a system prompt of your own; the scanner reports which probes landed. Refresh Test and the report is gone.",
  },
  {
    q: "If a system prompt is this weak, what actually works?",
    a: "Keep secrets and permissions out of the model's context and enforce them in application code. Treat tool output and retrieved text as untrusted. Keyword filters still have a place, but they fail on spelling, encoding, and paraphrase, which is the Windows Support lesson. Integrate Notes is the same idea for tools: a command that reads .env is still a leak.",
  },
  {
    q: "What do you store?",
    a: "A handle, if you set one, and the prompt that won, so it can appear on the board. We do not keep the rest of the chat. The handle and which levels you have cracked also sit in localStorage on your device. The Test tab does not save the prompt you paste.",
  },
];
