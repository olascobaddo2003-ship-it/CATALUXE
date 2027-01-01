"use client";

import { deleteProduct } from "@/app/admin/(panel)/actions";

export function DeletePiece({ id }: { id: string }) {
  return (
    <form
      action={deleteProduct}
      onSubmit={(event) => {
        if (!window.confirm("Delete this piece?")) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-xs uppercase tracking-[0.14em] text-mute">
        Delete
      </button>
    </form>
  );
}
