export function Avatar({ name, color, size = 32 }: { name: string; color: string; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-bold text-night-950"
      style={{ background: color, width: size, height: size, fontSize: size * 0.36 }}
    >
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}
