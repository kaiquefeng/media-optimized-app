import { ActionButton } from "./action-button";

type OutputSelectionRowProps = {
  outputDir: string | null;
  onPickOutput: () => void;
};

export function OutputSelectionRow({ outputDir, onPickOutput }: OutputSelectionRowProps) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <ActionButton onClick={onPickOutput}>Selecionar Pasta de Saida</ActionButton>
      <span className="break-all text-sm text-slate-600">{outputDir || "Nenhuma pasta selecionada"}</span>
    </div>
  );
}
