"use client";

type Props = {
  action: (formData: FormData) => Promise<void>;
  hiddenFields: Record<string, string | number>;
  label?: string;
  confirmMessage?: string;
  className?: string;
};

export function DeleteButton({
  action,
  hiddenFields,
  label = "Delete",
  confirmMessage = "Are you sure? This cannot be undone.",
  className = "text-sm text-red-600 hover:text-red-800 transition-colors",
}: Props) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(confirmMessage)) e.preventDefault();
      }}
    >
      {Object.entries(hiddenFields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={String(value)} />
      ))}
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}
