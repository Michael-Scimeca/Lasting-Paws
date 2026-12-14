"use client";

import { PawLink } from "./PawTransitionProvider";
import styles from "./wall-video-band.module.css";

/**
 * The flagship piece arriving on a wall. Muted and decorative — the copy
 * beside it carries the meaning, so a visitor who blocks motion loses nothing.
 */
export function WallVideoBand() {
  return (
    <section className={styles.band} aria-labelledby="wall-band-heading">
      <div className={`wrap ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={styles.kicker}>The Keepsake Case</p>
          <h2 id="wall-band-heading" className={styles.heading}>
            Somewhere to put it,<span> at last.</span>
          </h2>
          <p className={styles.lede}>
            The clay print your clinic made, a lock of fur behind glass, and their collar on a
            brass hook underneath — in one piece cut to fit the disc you already have.
          </p>
          <PawLink href="/shop/the-keepsake-case" className="btn btn-primary">
            See the Keepsake Case
          </PawLink>
        </div>

        <div className={styles.media} aria-hidden="true">
          <video
            className={styles.video}
            src="/videos/home-hero-wall.mp4"
            poster="/videos/home-hero-wall-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="none"
          />
          <img
            className={styles.still}
            src="/videos/home-hero-wall-poster.jpg"
            alt=""
            decoding="async"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
