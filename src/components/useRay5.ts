"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ConnectionStatus, GrblConnection } from "libopenlaser/machine";
import { inspectMachine, ray5Profile, type MachineCheck } from "@/lib/ray5";

export const IDLE_STATUS: ConnectionStatus = {
  connection: "disconnected",
  activity: "idle",
  progress: null,
  error: null,
};

/**
 * One connection to the laser, shared by everything that drives it.
 *
 * The order panel and the test grid both need connect, status, frame, run and stop, and
 * two copies of that logic is two places for a Stop button to be subtly wrong. This is the
 * single implementation: it owns the port, checks the machine's settings on connect, and
 * never hands out a run that the settings check rejected.
 */
export function useRay5() {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>(IDLE_STATUS);
  const [check, setCheck] = useState<MachineCheck | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const machineRef = useRef<GrblConnection | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { isWebSerialSupported } = await import("libopenlaser/machine");
      if (!cancelled) setSupported(isWebSerialSupported());
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Never leave the port open behind a closed page.
  useEffect(() => {
    return () => {
      void machineRef.current?.disconnect().catch(() => {});
      machineRef.current = null;
    };
  }, []);

  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);
    try {
      const { GrblConnection, WebSerialTransport, numericSetting } = await import(
        "libopenlaser/machine"
      );
      const profile = await ray5Profile();
      // Must come straight off the click: the browser shows its own port picker.
      const transport = await WebSerialTransport.request();
      const machine = await GrblConnection.open(transport, profile);
      machineRef.current = machine;
      machine.status.subscribe(setStatus);
      setCheck(inspectMachine(machine.handshake, profile, { numericSetting }));
      machine.onLost((reason) => {
        setError(`Connection lost: ${reason}`);
        machineRef.current = null;
        setStatus(IDLE_STATUS);
        setCheck(null);
      });
    } catch (e) {
      // A cancelled port picker is a choice, not a failure.
      const msg = e instanceof Error ? e.message : String(e);
      if (!/No port selected|cancell?ed/i.test(msg)) setError(msg);
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    await machineRef.current?.disconnect().catch(() => {});
    machineRef.current = null;
    setStatus(IDLE_STATUS);
    setCheck(null);
  }, []);

  const frame = useCallback(async (lines: string[]) => {
    const machine = machineRef.current;
    if (!machine) return;
    setError(null);
    try {
      const outcome = await machine.frame(lines);
      if (outcome.outcome === "failed") setError(outcome.reason);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  const run = useCallback(
    async (lines: string[], estimatedSeconds?: number) => {
      const machine = machineRef.current;
      if (!machine) return;
      // The settings check is a gate, not a hint: a failed check never runs.
      if (check && !check.safe) return;
      setError(null);
      try {
        const outcome = await machine.run({ lines, estimatedSeconds });
        if (outcome.outcome === "failed") setError(outcome.reason);
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      }
    },
    [check]
  );

  const stop = useCallback(async () => {
    try {
      await machineRef.current?.stop();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  const connected = status.connection === "connected";
  const moving = status.activity !== "idle";

  return {
    supported,
    status,
    check,
    error,
    setError,
    connecting,
    connected,
    moving,
    canStop: Boolean(machineRef.current) && moving,
    settingsBlocked: check !== null && !check.safe,
    connect,
    disconnect,
    frame,
    run,
    stop,
  };
}
