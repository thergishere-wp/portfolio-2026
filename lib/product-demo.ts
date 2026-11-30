"use client";

import { useSyncExternalStore } from "react";

/**
 * Talks to a product's /embed/demo iframe (postMessage v1) and shares what it
 * reports with the rest of the page. The phone screen owns the iframe; the
 * overview card, in a different part of the DOM, only reads the current scene.
 *
 * Contract (the embed's side is documented in the Kai-Flo repo):
 *   parent -> embed  { source: "kaiflo-demo", v: 1, type: "play" | "pause" | "hello" }
 *   embed -> parent  { ..., type: "ready", scenes: [{ id, label, chapter, status }] }
 *                    { ..., type: "sceneChanged", id, label, index }
 *
 * Safety: messages are posted to ONE origin (never "*") and accepted only when
 * they come from that origin AND from the iframe we attached.
 */

const SOURCE = "kaiflo-demo";
const VERSION = 1;
const MAX_TEXT = 60;
const MAX_SCENES = 40;

export interface DemoScene {
  id: string;
  label: string;
  chapter: string;
  status: string;
}

export interface DemoState {
  /** The embed has painted its first scene (the poster can fade out). */
  ready: boolean;
  /** The scene on screen now, once the embed has said so. */
  scene: { id: string; label: string; index: number } | null;
  scenes: DemoScene[];
}

const EMPTY: DemoState = { ready: false, scene: null, scenes: [] };

let state: DemoState = EMPTY;
const listeners = new Set<() => void>();

function set(next: DemoState): void {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useProductDemo(): DemoState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => EMPTY,
  );
}

const text = (value: unknown): string | null =>
  typeof value === "string" && value.length > 0 ? value.slice(0, MAX_TEXT) : null;

function parseScenes(value: unknown): DemoScene[] {
  if (!Array.isArray(value)) return [];
  const scenes: DemoScene[] = [];
  for (const item of value.slice(0, MAX_SCENES)) {
    if (typeof item !== "object" || item === null) continue;
    const record = item as Record<string, unknown>;
    const id = text(record.id);
    const label = text(record.label);
    if (!id || !label) continue;
    scenes.push({
      id,
      label,
      chapter: text(record.chapter) ?? "",
      status: text(record.status) ?? "",
    });
  }
  return scenes;
}

// ---- the one attached iframe -----------------------------------------------

let frame: HTMLIFrameElement | null = null;
let origin = "";
/** What the page wants: the demo's step is on screen and the tab is visible. */
let active = false;
let suspended = false;
/** What the embed was last told, so it only hears changes. */
let sent: "play" | "pause" | null = null;

const wantPlay = (): boolean =>
  active && !suspended && (typeof document === "undefined" || !document.hidden);

function post(type: "play" | "pause" | "hello"): void {
  const target = frame?.contentWindow;
  if (!target || !origin) return;
  target.postMessage({ source: SOURCE, v: VERSION, type }, origin);
}

/** Send play or pause, but only when it differs from the last thing sent. */
function sync(force = false): void {
  const next = wantPlay() ? "play" : "pause";
  if (!force && next === sent) return;
  // Before the embed is ready there is nothing to pause, and a play would be
  // repeated on `ready` anyway.
  if (!state.ready && !force) return;
  sent = next;
  post(next);
}

function onMessage(event: MessageEvent): void {
  if (!frame || event.origin !== origin || event.source !== frame.contentWindow) return;
  const data: unknown = event.data;
  if (typeof data !== "object" || data === null) return;
  const message = data as Record<string, unknown>;
  if (message.source !== SOURCE || message.v !== VERSION) return;

  if (message.type === "ready") {
    sent = null;
    set({ ready: true, scene: state.scene, scenes: parseScenes(message.scenes) });
    sync(true);
  } else if (message.type === "sceneChanged") {
    const id = text(message.id);
    const label = text(message.label);
    const index = message.index;
    if (!id || !label || typeof index !== "number" || !Number.isFinite(index)) return;
    set({ ...state, scene: { id, label, index } });
  }
}

const onVisibility = (): void => sync();

/**
 * Attach the demo iframe. Returns the detach function. Say hello right away:
 * if the embed was ready before this listener existed it answers with `ready`
 * and the current scene again.
 */
export function attachProductDemo(iframe: HTMLIFrameElement, demoOrigin: string): () => void {
  frame = iframe;
  origin = demoOrigin;
  sent = null;
  set(EMPTY);
  window.addEventListener("message", onMessage);
  document.addEventListener("visibilitychange", onVisibility);
  post("hello");
  return () => {
    window.removeEventListener("message", onMessage);
    document.removeEventListener("visibilitychange", onVisibility);
    if (frame === iframe) {
      frame = null;
      origin = "";
      sent = null;
      set(EMPTY);
    }
  };
}

/** The iframe's load event: the document there is new, so greet it again. */
export function greetProductDemo(): void {
  sent = null;
  post("hello");
}

/** Whether the demo's step is on screen (the unlocked Kai-Flo screen). */
export function setProductDemoActive(value: boolean): void {
  if (active === value) return;
  active = value;
  sync();
}

/** Held off while something else (the full-size viewer) shows the demo. */
export function setProductDemoSuspended(value: boolean): void {
  if (suspended === value) return;
  suspended = value;
  sync();
}
