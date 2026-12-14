"use client";

import { inputCardView, stepCardView, type DisplayInput } from "@/lib/chains/card-view";
import { pad2 } from "@/lib/chains/presentation";
import type { ChainStep } from "@/lib/chains/types";
import type { LiveRun } from "@/lib/runs/live-run";
import { StepCard } from "./step-card";

type WallProps = {
  input: DisplayInput; steps: ChainStep[]; live: LiveRun | null; openId: string | null;
  running: boolean; canRun: boolean; status: string | null;
  onRun: () => void; onOpen: (id: string) => void; onMove: (index: number, direction: -1 | 1) => void; onDropInput: (file: File) => void;
};

function inputMeta(input: DisplayInput): string {
  if (input.image && input.text) return "Image + text";
  if (input.image) return "Image";
  return input.text ? "Text" : "Click or drop a photo";
}

export function Wall(props: WallProps) {
  const { input, steps, live, openId, running, canRun, status, onRun, onOpen, onMove, onDropInput } = props;
  return (
    <section aria-label="Prompt chain steps">
      <div className="wall-bar">
        <button className="btn btn--primary" type="button" onClick={onRun} disabled={!canRun}>{running ? "Running…" : "Run chain"}</button>
        {status && <p className="run-status" role="status">{status}</p>}
      </div>
      <div className="wall">
        <StepCard label="Input" tileNumber="In" title="Input" meta={inputMeta(input)} view={inputCardView(input, live)}
          done={Boolean(live && live.state !== "starting")} hollow={false} selected={openId === "input"}
          onOpen={running ? undefined : () => onOpen("input")} openLabel="Edit the chain's input" onDropFile={running ? undefined : onDropInput}
          actions={<button className="btn btn--small" type="button" disabled={running} onClick={() => onOpen("input")}>Edit</button>} />
        {steps.map((step, index) => {
          const status = live?.steps[index]?.status;
          const meta = step.model ? `${step.model.name}${step.model.isActive ? "" : " (inactive)"}` : "No model chosen";
          return (
            <StepCard key={step.id} label={pad2(index + 1)} title={step.title} meta={meta} view={stepCardView(step, index, live)}
              done={status === "succeeded"} hollow={status === "pending"} selected={openId === step.id}
              onOpen={() => onOpen(step.id)} openLabel={`Edit step ${index + 1}, ${step.title}`}
              actions={
                <>
                  <button className="btn btn--small" type="button" onClick={() => onOpen(step.id)}>Edit</button>
                  <button type="button" className="moves__btn" disabled={running || index === 0} onClick={() => onMove(index, -1)} aria-label={`Move step ${index + 1} earlier`}>←</button>
                  <button type="button" className="moves__btn" disabled={running || index === steps.length - 1} onClick={() => onMove(index, 1)} aria-label={`Move step ${index + 1} later`}>→</button>
                </>
              } />
          );
        })}
        <div className="wall__col">
          <button type="button" className="add-tile" aria-pressed={openId === "new"} disabled={steps.length >= 20} onClick={() => onOpen("new")} aria-label="Add a step">+</button>
        </div>
      </div>
    </section>
  );
}
