import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib";

const badgeVariants = cva(
	"inline-flex items-center justify-center rounded-md border px-2 py-0.5 font-mono text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:border-destructive transition-[color,background-color,border-color] overflow-hidden",
	{
		variants: {
			variant: {
				default:
					"border-brand/30 bg-brand/10 text-brand-ink [a&]:hover:bg-brand/20",
				secondary:
					"border-border bg-white/5 text-muted-foreground [a&]:hover:text-foreground",
				destructive:
					"border-transparent bg-destructive text-white [a&]:hover:brightness-110",
				outline:
					"border-border-strong text-foreground [a&]:hover:bg-white/5",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	},
);

function Badge({
	className,
	variant,
	asChild = false,
	...props
}: React.ComponentProps<"span"> &
	VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
	const Comp = asChild ? Slot : "span";

	return (
		<Comp
			data-slot="badge"
			className={cn(badgeVariants({ variant }), className)}
			{...props}
		/>
	);
}

export { Badge, badgeVariants };
