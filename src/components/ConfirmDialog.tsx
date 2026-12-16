import { Modal, ModalFooter } from "./Modal";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({ title, message, confirmLabel = "Delete", onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="pb-6 text-sm break-words text-ink-soft">{message}</p>
      <ModalFooter>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="min-h-12 flex-1 border border-hairline px-4 text-sm font-medium text-ink hover:border-ink"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="btn-primary flex-1"
          >
            {confirmLabel}
          </button>
        </div>
      </ModalFooter>
    </Modal>
  );
}
