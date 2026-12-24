"use client";

import { type KeyboardEvent, useEffect, useRef } from "react";
import { updateMiniatureStatus } from "@/app/collection/actions";
import { paintStatuses, statusLabels, type PaintStatus } from "@/lib/miniatures";
import { input } from "@/lib/ui";

type Props = { id: string; name: string; status: PaintStatus };

// Keys that move a closed select to another option without opening it
const browsingKey = (key: string) => key.length === 1 || /^(Arrow|Home|End|Page)/.test(key);

// Saves as soon as a new status is picked, so there is no extra button to press.
// Arrow keys step through the options one by one, so a keyboard choice is saved
// on Enter or when focus leaves the select.
export function StatusSelect({ id, name, status }: Props) {
  const ref = useRef<HTMLSelectElement>(null);
  const browsing = useRef(false);

  // React resets a form after its action has run, which puts the select back on
  // the status it started with. Set here and not with a key, since a new select
  // would lose the focus.
  useEffect(() => {
    if (ref.current) ref.current.value = status;
  }, [status]);

  function save(select: HTMLSelectElement) {
    browsing.current = false;
    if (select.value !== status) select.form?.requestSubmit();
  }

  function onKeyDown(event: KeyboardEvent<HTMLSelectElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      save(event.currentTarget);
    } else if (browsingKey(event.key)) {
      browsing.current = true;
    }
  }

  return (
    <form action={updateMiniatureStatus}>
      <input type="hidden" name="id" value={id} />
      <select
        ref={ref}
        name="status"
        defaultValue={status}
        aria-label={`Status for ${name}`}
        onKeyDown={onKeyDown}
        onChange={(event) => !browsing.current && save(event.currentTarget)}
        onBlur={(event) => browsing.current && save(event.currentTarget)}
        className={`${input} w-auto py-1.5`}>
        {paintStatuses.map((value) => (
          <option key={value} value={value}>
            {statusLabels[value]}
          </option>
        ))}
      </select>
    </form>
  );
}
