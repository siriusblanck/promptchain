"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ChainForm } from "@/components/chain-form";
import { deleteChain } from "@/lib/chains/actions";
import type { ChainDetail } from "@/lib/chains/types";

export function ChainHeader({ chain }: { chain: ChainDetail }) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const steps = chain.steps.length;

  if (editing) {
    const values = { name: chain.name, description: chain.description, isActive: chain.isActive };
    return <ChainForm mode="edit" chainId={chain.id} values={values} onDone={() => setEditing(false)} onCancel={() => setEditing(false)} />;
  }

  const remove = () => startDelete(async () => {
    const result = await deleteChain(chain.id);
    if (!result.ok) setError(result.error);
  });

  return (
    <header className="chain-head">
      <p className="crumb"><Link href="/">Collection</Link> / <strong>{chain.name}</strong></p>
      <div className="chain-head__title-row">
        <h1 className="display-1">{chain.name}</h1>
        <div className="chain-head__actions">
          <button className="btn" type="button" onClick={() => setEditing(true)}>Edit details</button>
          {confirming ? (
            <span className="confirm">
              Delete chain and its {chain.runCount} runs?
              <button className="btn btn--danger" type="button" disabled={deleting} onClick={remove}>{deleting ? "Deleting…" : "Confirm"}</button>
              <button className="btn" type="button" onClick={() => setConfirming(false)}>Cancel</button>
            </span>
          ) : (
            <button className="btn" type="button" onClick={() => setConfirming(true)}>Delete</button>
          )}
        </div>
      </div>
      <p className="chain-head__meta">
        {chain.description ? `${chain.description} · ` : ""}<strong>{chain.isActive ? "Active" : "Inactive"}</strong> · {steps} {steps === 1 ? "step" : "steps"} ·{" "}
        <Link className="link" href={`/chains/${chain.id}/media`}>View media ({chain.runCount}) →</Link>
      </p>
      {error && <p className="notice" role="alert">{error}</p>}
    </header>
  );
}
