interface StoryCalloutCardProps {
  eyebrow?: string;
  quote?: string;
  note?: string;
  tone?: "gold" | "sage" | "surface";
  className?: string;
}

export function StoryCalloutCard({
  eyebrow = "Why we make these",
  quote = "“The clay print stays in the paper bag it came home in — kept in a drawer for months.”",
  note = "We cut the recess to fit your clinic’s exact disc.",
  tone = "gold",
  className = "",
}: StoryCalloutCardProps) {
  return (
    <aside className={`story-card is-${tone} ${className}`.trim()}>
      <span className="story-card-eyebrow">{eyebrow}</span>
      <blockquote className="story-card-quote">{quote}</blockquote>
      {note && <p className="story-card-note">{note}</p>}
    </aside>
  );
}

