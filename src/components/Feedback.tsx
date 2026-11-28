import "./Feedback.scss";
export function Feedback({
  title,
  description,
  action,
  onAction,
}: {
  title: string;
  description?: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="feedback" role="status">
      <span className="feedback__symbol">◇</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action && (
        <button className="button" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}
