"use client";

import { useState, type DragEvent } from "react";
import { Modal } from "@/components/ui/modal";
import { toDisplayInput, type RunInput } from "./use-run-input";

type InputEditorProps = { input: RunInput; running: boolean; onRun: () => void; onClose: () => void };

export function InputEditor({ input, running, onRun, onClose }: InputEditorProps) {
  const [dragging, setDragging] = useState(false);
  const preview = toDisplayInput(input.photo, input.text).image;

  function drop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setDragging(false);
    const file = Array.from(event.dataTransfer.files).find((f) => f.type.startsWith("image/"));
    if (!file) return input.setError("Drop a JPG, PNG or WebP image.");
    void input.choose(file);
  }

  return (
    <Modal label="Chain input" onClose={onClose}>
      <div className="editor">
        <div>
          <p className="eyebrow">Input</p>
          <h2 className="display-2">What step 01 receives</h2>
          <p className="editor__flow">A photo, some text or both. Each step&apos;s output then feeds the next step.</p>
        </div>
        <div>
          <label className={`drop${dragging ? " drop--active" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={drop}>
            {preview && <img src={preview.url} alt="Input photo" />}
            <span>
              {input.preparing ? "Preparing image…" : preview ? "Replace photo" : "Drop a photo here, or click to choose"}
              <br /><small>JPG, PNG or WebP</small>
            </span>
            <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={running}
              onChange={(e) => input.choose(e.target.files?.[0])} />
          </label>
          {preview && <button className="link link--danger" type="button" onClick={input.removePhoto}>Remove photo</button>}
          <label className="field">
            <span className="field__label">Text (optional)</span>
            <textarea className="field__input" rows={3} maxLength={2000} value={input.text} disabled={running}
              onChange={(e) => input.setText(e.target.value)} />
          </label>
          {input.error && <p className="notice" role="alert">{input.error}</p>}
          <div className="actions-row">
            <button className="btn btn--primary" type="button" disabled={running || input.preparing} onClick={onRun}>Run chain</button>
            <button className="btn" type="button" onClick={onClose}>Done</button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
