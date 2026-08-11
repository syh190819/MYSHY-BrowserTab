interface Props {
  open: boolean;
  title: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDialog({ open, title, message, onCancel, onConfirm }: Props) {
  if (!open) return null;
  return (
    <div className="modal-mask" onClick={onCancel}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <strong>{title}</strong>
        <p>{message}</p>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn small secondary" onClick={onCancel}>
            取消
          </button>
          <button className="btn small danger" onClick={onConfirm}>
            确认
          </button>
        </div>
      </div>
    </div>
  );
}
