import { Slot } from "@radix-ui/react-slot";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { LoaderCircleIcon } from "../../icons.v2";

const iconButtonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center outline-none ring-0 transition-all duration-200 ease-out focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-45 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      size: {
        // 18px corner control (e.g. remove on a thumbnail), with a 14px icon
        xsmall: "size-4.5 [&_svg:not([class*='size-'])]:size-3.5",
        small: "size-8",
        medium: "size-10",
        large: "size-12",
      },
      shape: {
        circular: "rounded-full",
        square: "",
      },
      variant: {
        default:
          "border-0 bg-purple-800 text-white hover:bg-purple-900 active:bg-purple-950 disabled:bg-gray-300",
        outline:
          "border border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50 active:bg-gray-50 disabled:border-gray-300 disabled:bg-white",
        // `active` keeps the pressed look (e.g. unread items, a toggle that is on)
        ghost:
          "border border-transparent bg-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-800 active:bg-gray-50 active:text-gray-800 data-[active=true]:bg-gray-50 data-[active=true]:text-gray-800",
        // ghost colors on a resting gray-50 surface
        subtle:
          "border border-transparent bg-gray-50 text-gray-600 hover:text-gray-800 active:text-gray-800",
        // `active` keeps a red tint while on (e.g. a call muted)
        destructive:
          "border-0 bg-white text-red-600 hover:bg-red-50 hover:text-red-700 active:bg-red-50 active:text-red-700 data-[active=true]:bg-red-50 data-[active=true]:text-red-800",
        // filled red, same tokens as Button `destructive` (e.g. hang up a call)
        danger:
          "border-0 bg-red-600 text-white hover:bg-red-700 active:bg-red-700 disabled:bg-gray-300",
        // mirrors ToggleChip's selected state so the button reads as an active chip
        selected:
          "border border-purple-600 bg-purple-50 text-purple-800 hover:bg-purple-100 active:bg-purple-100 disabled:border-purple-600 disabled:bg-purple-50",
        // same tokens as ToggleChip, so a menu trigger sits in a chip row
        chip: "border border-gray-200 bg-white text-gray-600 hover:border-purple-100",
        chipSelected:
          "border border-purple-800/10 bg-purple-100 text-purple-800",
        // translucent control over media (e.g. prev/next on a preview)
        overlay:
          "border border-gray-200 bg-white/40 text-gray-700 backdrop-blur-[2px] hover:bg-white/70 active:bg-white/70 disabled:bg-white/40",
        // `overlay` for a dark backdrop: a control over a full-screen photo
        overlayDark:
          "border-0 bg-black/40 text-white hover:bg-black/60 active:bg-black/60 disabled:bg-black/40",
      },
    },
    compoundVariants: [
      {
        shape: "square",
        class: "rounded-xl",
      },
    ],
    defaultVariants: {
      variant: "outline",
      size: "medium",
      shape: "square",
    },
  }
);

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "color">,
    VariantProps<typeof iconButtonVariants> {
  children: ReactNode;
  loading?: boolean;
  asChild?: boolean;
  /** Keeps the pressed look while on. Styled by the `ghost` and `destructive` variants. */
  active?: boolean;
  "aria-label": string;
}

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      size,
      shape,
      variant,
      loading = false,
      asChild = false,
      active = false,
      children,
      disabled,
      type = "button",
      onClick,
      onKeyDown,
      ...props
    },
    ref
  ) => {
    const blockedByLoading = loading && !disabled;
    const blockedForAsChild = asChild && Boolean(disabled);
    const shouldBlockActivation = blockedByLoading || blockedForAsChild;
    const Comp = asChild ? Slot : "button";

    const blockIfInactive = (event: React.SyntheticEvent) => {
      if (!shouldBlockActivation) {
        return false;
      }
      event.preventDefault();
      event.stopPropagation();
      return true;
    };

    return (
      <Comp
        aria-busy={loading || undefined}
        aria-disabled={shouldBlockActivation ? true : undefined}
        className={cn(
          iconButtonVariants({ size, shape, variant, className }),
          blockedByLoading && "pointer-events-none"
        )}
        data-active={active || undefined}
        data-slot="icon-button"
        onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
          if (!blockIfInactive(event)) {
            onClick?.(event);
          }
        }}
        onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) => {
          if (
            shouldBlockActivation &&
            (event.key === "Enter" || event.key === " ")
          ) {
            blockIfInactive(event);
          } else {
            onKeyDown?.(event);
          }
        }}
        ref={ref}
        {...(asChild ? {} : { disabled, type })}
        {...props}
      >
        {!asChild && loading ? (
          <LoaderCircleIcon className="size-4 animate-spin" role="status" />
        ) : (
          children
        )}
      </Comp>
    );
  }
);

IconButton.displayName = "IconButton";

export { IconButton, iconButtonVariants };
