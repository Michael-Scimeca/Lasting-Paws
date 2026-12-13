"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PawLink } from "./PawTransitionProvider";
import { useSession } from "./SessionProvider";

export function AccountGateActions() {
  const { session, signIn } = useSession();
  const router = useRouter();

  // If client session just activated via God Mode / Sign In while SSR was cached, refresh immediately
  useEffect(() => {
    if (session) {
      router.refresh();
    }
  }, [session, router]);

  const handleGodMode = () => {
    signIn();
    router.refresh();
  };

  return (
    <div className="notfound-actions">
      <PawLink className="btn btn-primary" href="/signin">
        Log in / Sign up
      </PawLink>
      <button type="button" className="btn notfound-btn-outline" onClick={handleGodMode}>
        God Mode &mdash; Enter Profile
      </button>
      <PawLink className="btn notfound-btn-outline" href="/">
        Back to home
      </PawLink>
    </div>
  );
}

