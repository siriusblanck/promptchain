"use client";

import { useOptimistic, useState, useTransition } from "react";
import { reorderSteps } from "@/lib/chains/actions";
import { describeFlow } from "@/lib/chains/card-view";
import { moveStep } from "@/lib/chains/order";
import type { ChainDetail, LlmModel } from "@/lib/chains/types";
import { runStatusLine } from "@/lib/runs/live-run";
import { ChainHeader } from "./chain-header";
import { InputEditor } from "./input-editor";
import { StepEditor } from "./step-editor";
import { useChainRun } from "./use-chain-run";
import { hasRunInput, toDisplayInput, useRunInput } from "./use-run-input";
import { Wall } from "./wall";

export function ChainWorkspace({ chain, models }: { chain: ChainDetail; models: LlmModel[] }) {
  const [steps, setOptimisticSteps] = useOptimistic(chain.steps);
  // Which modal is open: a step id, "new" for the + card, or "input".
  const [openId, setOpenId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [, startMove] = useTransition();
  const run = useChainRun(chain.id, chain.steps.length);
  const input = useRunInput(chain.latestInput);
  const canRun = steps.length > 0 && !run.running;

  function move(index: number, direction: -1 | 1) {
    const next = moveStep(steps, index, index + direction);
    setNotice(null);
    startMove(async () => {
      setOptimisticSteps(next);
      const result = await reorderSteps(chain.id, next.map((s) => s.id));
      if (!result.ok) setNotice(result.error);
    });
  }

  function runChain() {
    if (!canRun) return;
    if (!hasRunInput(input)) {
      input.setError("Add a photo or text for step 01, then run the chain.");
      setOpenId("input");
      return;
    }
    input.setError(null);
    setOpenId(null);
    void run.start({ photo: input.photo, text: input.text });
  }

  const stepIndex = openId === "new" ? steps.length : steps.findIndex((s) => s.id === openId);
  const editingStep = openId !== null && openId !== "input" && stepIndex >= 0;

  return (
    <div className="chain-page">
      <ChainHeader chain={chain} />
      {notice && <p className="notice" role="alert">{notice}</p>}
      <Wall input={toDisplayInput(input.photo, input.text)} steps={steps} live={run.live} openId={openId}
        running={run.running} canRun={canRun} status={run.live ? runStatusLine(run.live, steps.length) : null}
        onRun={runChain} onOpen={setOpenId} onMove={move} onDropInput={(file) => void input.choose(file)} />
      {openId === "input" && <InputEditor input={input} running={run.running} onRun={runChain} onClose={() => setOpenId(null)} />}
      {editingStep && (
        <StepEditor key={openId} chainId={chain.id} step={openId === "new" ? null : steps[stepIndex]}
          position={stepIndex + 1} models={models} {...describeFlow(steps, stepIndex)} onClose={() => setOpenId(null)} />
      )}
    </div>
  );
}
