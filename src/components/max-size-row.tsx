type MaxSizeRowProps = {
  maxSizeMB: number;
  onChangeMaxSize: (size: number) => void;
};

export function MaxSizeRow({ maxSizeMB, onChangeMaxSize }: MaxSizeRowProps) {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center">
      <label htmlFor="maxSizeMB" className="text-sm font-medium text-slate-700 md:min-w-72">
        Tamanho maximo por arquivo (MB)
      </label>
      <input
        id="maxSizeMB"
        type="number"
        min={0.1}
        step={0.1}
        value={maxSizeMB}
        onChange={(event) => onChangeMaxSize(Number(event.target.value || 1))}
        className="w-28 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-brand-500/50 transition focus:ring"
      />
    </div>
  );
}
