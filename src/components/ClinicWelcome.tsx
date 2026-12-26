"use client";

import { useEffect } from "react";
import {
  CLINIC_DISCOUNT_PERCENT,
  storeReferral,
  type ReferringClinic,
} from "@/data/clinics";
import { PawLink } from "./PawTransitionProvider";
import { storeFacts } from "@/lib/storeFacts";
import { useStoreSettings } from "./StoreSettingsProvider";
import styles from "./clinic-welcome.module.css";

interface Props {
  code: string;
  clinic: ReferringClinic | null;
}

/**
 * Where the QR code on a clinic's card lands. Records the referral so the
 * order form can fill itself in, and — when we know the clinic — the clay
 * recess is already sized before the family measures anything.
 */
export function ClinicWelcome({ code, clinic }: Props) {
  const { settings } = useStoreSettings();
  useEffect(() => {
    storeReferral({
      code,
      name: clinic?.name,
      town: clinic?.town,
      clayDiscMm: clinic?.clayDiscMm,
      savedAt: new Date().toISOString(),
    });
  }, [code, clinic]);

  return (
    <section className={styles.wrap}>
      <div className="wrap">
        <p className={styles.eyebrow}>
          {clinic ? `From ${clinic.name}` : "From your veterinary clinic"}
        </p>
        <h1 className={styles.heading}>
          You already have the paw print.
          <span className={styles.soft}> We make what it goes in.</span>
        </h1>
        <p className={styles.lede}>
          {clinic ? (
            <>
              {clinic.name} in {clinic.town} sends families here when they are ready — not before.
              We already know the size of the clay disc their kit makes, so the recess will fit it
              without you measuring anything.
            </>
          ) : (
            <>
              Your clinic gave you this code. Nothing is engraved until you approve a proof, and
              there is no hurry — a card keeps.
            </>
          )}
        </p>

        <ul className={styles.facts}>
          <li>
            <strong>{CLINIC_DISCOUNT_PERCENT}% off</strong>
            <span>applied with code {code} — it goes to you, never to the practice</span>
          </li>
          <li>
            <strong>Cut to fit</strong>
            <span>
              {clinic?.clayDiscMm
                ? `your clinic's ${clinic.clayDiscMm} mm clay disc, already on file`
                : "the exact clay print you came home with"}
            </span>
          </li>
          <li>
            <strong>Proof first</strong>
            <span>a scaled layout {storeFacts(settings).proof}, free to change</span>
          </li>
        </ul>

        <div className={styles.actions}>
          <PawLink href="/shop?have=clay" className="btn btn-primary">
            See what fits your paw print
          </PawLink>
          <PawLink href="/order" className="btn btn-ghost">
            Start your keepsake
          </PawLink>
        </div>

        <p className={styles.note}>
          Your clinic is told only that an order came in with their code. We never ask them for your
          name, your address or anything about your pet.
        </p>
      </div>
    </section>
  );
}
