import Button from "./Button";
import Modal from "./Modal";

export default function ConfirmModal({
  open,
  title = "Confirm Action",
  message,
  confirmText = "Delete",
  cancelText = "Cancel",
  loading = false,
  onConfirm,
  onClose,
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onClose}
    >
      <div className="space-y-6">

        <p className="text-slate-600">
          {message}
        </p>

        <div className="flex gap-4">

          <Button
            variant="secondary"
            onClick={onClose}
          >
            {cancelText}
          </Button>

          <Button
            variant="danger"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmText}
          </Button>

        </div>

      </div>
    </Modal>
  );
}