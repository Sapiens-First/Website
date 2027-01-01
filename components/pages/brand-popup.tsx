"use client";

import Link from "next/link";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Board, tones } from "@/components/pages/brand-boards";
import { Photo } from "@/components/pages/brand-photos";
import { cn } from "@/lib/cn";
import { actionCall } from "@/lib/site";
import styles from "./brand.module.css";

function PopupBody({ button }: { button: ReactNode }) {
  return (
    <>
      <p className={cn(styles.face, styles.popupTitle)}>
        Tell Becerra:
        <br />
        put humans
        <br />
        <span className={styles.mark}>in charge</span>
      </p>
      {button}
      <p className={styles.popupText}>1 email + 4 calls. About 10 minutes.</p>
    </>
  );
}

export function Popup({ onClose }: { onClose: () => void }) {
  return (
    <aside
      aria-label="Take action"
      className={cn(tones.fight, styles.popup, styles.popupLive)}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={styles.popupClose}
      >
        <X aria-hidden="true" />
      </button>
      <PopupBody
        button={
          <Link href={actionCall.href} className={styles.popupButton}>
            {actionCall.label}
          </Link>
        }
      />
    </aside>
  );
}

export function PopupBoard() {
  return (
    <Board tone="dark" className={styles.popupBoard}>
      <Photo name="umbrella" className={styles.popupPage} sizes="100vw" />
      <div className={cn(tones.fight, styles.popup)}>
        <span className={styles.popupClose}>
          <X aria-hidden="true" />
        </span>
        <PopupBody
          button={
            <span className={styles.popupButton}>{actionCall.label}</span>
          }
        />
      </div>
    </Board>
  );
}
