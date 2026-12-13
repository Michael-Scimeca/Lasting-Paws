interface ClinicQA {
  num: string;
  q: string;
  a: string;
}

const CLINIC_QAS: ClinicQA[] = [
  {
    num: "01",
    q: "“We don’t know you. If you’re slow, the client blames us.”",
    a: "Fair, and it’s the real risk. That’s what the thirty-day pilot and the written turnaround are for. We’re in Schaumburg, you’ll have a name and a number that reaches an actual person, and a free remake if our work is wrong.",
  },
  {
    num: "02",
    q: "“We already have an aftercare provider.”",
    a: "Good — keep them. We don’t cremate, we don’t handle remains and we don’t sell urns. We hold the print your provider or your team already makes. We sit after their work, not in place of it.",
  },
  {
    num: "03",
    q: "“This will look like we’re selling to grieving people.”",
    a: "Which is why the practice gifts the piece, or a card goes out weeks later with your sympathy mailing. Nothing is sold in the room, and nothing with a price on it is handed over on the day.",
  },
  {
    num: "04",
    q: "“My team doesn’t have time for this.”",
    a: "There’s nothing to assemble, order or track. Pre-packed pieces or a stack of cards, and we handle every family conversation once a family contacts us.",
  },
  {
    num: "05",
    q: "“We can’t share client information.”",
    a: "We never ask for it. The family contacts us, not the reverse. Your team never passes along a name.",
  },
  {
    num: "06",
    q: "“We have no room at the front desk.”",
    a: "Then don’t give us any. Cards live in a drawer with the sympathy cards, or in the comfort room. One small sample is all we’d ask you to keep out, and only if you want it.",
  },
  {
    num: "07",
    q: "“Do we make anything on this?”",
    a: "Not from us, deliberately. If you resell at retail you keep an ordinary product margin, the same as anything else on your shelf — but we won’t pay you for sending us a family, and we’d be a worse partner if we did.",
  },
  {
    num: "08",
    q: "“We’re part of a corporate group.”",
    a: "Then a purchase may need regional approval, which we understand takes time. Free cards and a lobby piece usually don’t. Start with whichever one your local budget allows.",
  },
];

export function ClinicAnswersLab10() {
  return (
    <div style={{ marginTop: 24 }}>
      {CLINIC_QAS.map((item) => (
        <details key={item.num} className="faq-item">
          <summary>{item.q}</summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}
