export function Switch({
  label,
  description,
  isChecked,
  onChange,
}: {
  label: string;
  description: string;
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
}) {
  return (
    <label className="group flex cursor-pointer items-center justify-between gap-4 py-3">
      <span className="flex flex-col">
        <span>{label}</span>
        <span className="text-[13px] text-text-secondary">{description}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-checked={isChecked}
        checked={isChecked}
        onChange={e => onChange(e.currentTarget.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="relative h-[26px] w-11 shrink-0 rounded-full bg-white/14 group-hover:brightness-125 peer-checked:bg-accent-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-primary after:absolute after:top-[3px] after:left-[3px] after:size-5 after:rounded-full after:bg-text after:transition-transform after:duration-200 after:ease-out peer-checked:after:translate-x-[18px] peer-checked:after:bg-on-accent"
      />
    </label>
  );
}
