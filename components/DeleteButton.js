"use client";

export default function DeleteButton({ title }) {
  return (
    <button
      type="submit"
      className="btn-danger px-3 py-1"
      onClick={(e) => {
        if (!window.confirm(`Delete “${title}”? This also removes its bookmarks and view history.`)) e.preventDefault();
      }}
    >
      Delete
    </button>
  );
}
