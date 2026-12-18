import * as React from "react";
import { cn } from "@/shared/lib";

const FIELD =
	"w-full rounded-md border border-input bg-surface px-3 py-2.5 text-sm text-fg outline-none transition-[border-color,box-shadow] placeholder:text-fg-muted/80 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive-ink";

function Input({ className, ...props }: React.ComponentProps<"input">) {
	return <input data-slot="input" className={cn(FIELD, className)} {...props} />;
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
	return <textarea data-slot="textarea" className={cn(FIELD, className)} {...props} />;
}

export { Input, Textarea };
