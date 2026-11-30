import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  message: string;
  onRetry?: () => void;
};

export default function ErrorMessage({ message, onRetry }: Props) {
  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-control bg-danger-subtle px-3 py-2 text-sm text-danger"
    >
      <CircleAlert className="size-5 shrink-0" strokeWidth={1.75} />
      <span className="flex-1">{message}</span>
      {onRetry && (
        <Button variant="ghost" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
