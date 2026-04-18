import { ActionButton } from "./action-button";

type FileSelectionRowProps = {
  selectedCount: number;
  onPickFiles: () => void;
};

export function FileSelectionRow({ selectedCount, onPickFiles }: FileSelectionRowProps) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <ActionButton onClick={onPickFiles}>Selecionar Midias</ActionButton>
      <span className="text-sm text-slate-600">{selectedCount} arquivo(s) selecionado(s)</span>
    </div>
  );
}
