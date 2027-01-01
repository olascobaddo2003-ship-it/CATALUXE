"use client";

import { useActionState } from "react";
import type { ActionState, Drop } from "@/lib/types";
import { saveDrop } from "@/app/admin/(panel)/actions";

const field = "mt-2 h-12 w-full border border-line bg-transparent px-3 text-sm outline-none focus:border-ink";
const label = "block text-[11px] uppercase tracking-[0.18em] text-mute";

export function DropForm({ drop }: { drop?: Drop }) {
  const [state, action, pending] = useActionState(saveDrop, null as ActionState);
  return (
    <form action={action} className="grid gap-4 border border-line p-5">
      {drop ? <input type="hidden" name="id" value={drop.id} /> : null}
      {state && !state.ok ? (
        <p role="alert" className="text-sm">
          {state.error}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          Issue number
          <input name="code" required defaultValue={drop?.code} placeholder="05" className={field} />
        </label>
        <label className={label}>
          Name
          <input name="name" required defaultValue={drop?.name} className={field} />
        </label>
      </div>
      <label className={label}>
        Story
        <textarea name="story" rows={3} defaultValue={drop?.story} className={`${field} h-auto py-3`} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          Status
          <select name="status" defaultValue={drop?.status ?? "upcoming"} className={field}>
            <option value="upcoming">Upcoming</option>
            <option value="live">Live</option>
            <option value="archived">Archive</option>
          </select>
        </label>
        <label className={label}>
          Cover photo
          <input name="hero" type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full text-sm" />
        </label>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="h-11 bg-ink px-5 text-xs uppercase tracking-[0.18em] text-paper hover:bg-[#322e29] disabled:opacity-60"
      >
        {pending ? "Saving…" : drop ? "Save drop" : "Create drop"}
      </button>
    </form>
  );
}
