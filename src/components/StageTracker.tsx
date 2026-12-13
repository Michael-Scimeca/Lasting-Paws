import { STAGE_LABEL, STAGE_ORDER, type OrderStage } from "@/lib/account/types";

export function StageTracker({ stage }: { stage: OrderStage }) {
  const current = STAGE_ORDER.indexOf(stage);
  return (
    <ol className="acct-track" aria-label={`Production status: ${STAGE_LABEL[stage]}`}>
      {STAGE_ORDER.map((s, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li key={s} className={`acct-track-step is-${state}`}>
            <span className="acct-track-bar" aria-hidden="true" />
            <span className="acct-track-label">{STAGE_LABEL[s]}</span>
          </li>
        );
      })}
    </ol>
  );
}
