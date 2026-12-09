"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";
import { CheckIcon } from "@/components/icons.v2";
import { cn } from "@/lib/utils";

const checkboxVariants = cva(
  cn(
    "peer group flex size-[18px] shrink-0 items-center justify-center rounded-[3px]",
    "border-[0.09375em] outline-none",
    "disabled:border-gray-300",
    "aria-invalid:border-red-600"
  ),
  {
    variants: {
      variant: {
        default: cn(
          "border-gray-600",
          "data-[state=checked]:border-purple-800 data-[state=checked]:bg-purple-800",
          "data-[state=checked]:disabled:border-gray-600 data-[state=checked]:disabled:bg-gray-600"
        ),
        inverted: cn(
          "border-white",
          "data-[state=checked]:border-purple-400 data-[state=checked]:bg-purple-400",
          "data-[state=checked]:disabled:border-gray-600 data-[state=checked]:disabled:bg-gray-600"
        ),
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const checkboxIndicatorVariants = cva("block text-current", {
  variants: {
    variant: {
      default: "bg-purple-800 group-disabled:bg-gray-600",
      inverted: "bg-purple-400 group-disabled:bg-gray-600",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

type CheckboxProps = React.ComponentProps<typeof CheckboxPrimitive.Root> &
  VariantProps<typeof checkboxVariants>;

/**
 * Use `inverted` for a checkbox that sits on a photo, a video or any dark
 * surface: the box is outlined in white and checks in purple-400.
 */
function Checkbox({ className, variant, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      className={cn(checkboxVariants({ variant }), className)}
      data-slot="checkbox"
      {...props}
    >
      <CheckboxPrimitive.Indicator
        className={checkboxIndicatorVariants({ variant })}
        data-slot="checkbox-indicator"
      >
        <CheckIcon className="size-[9px] text-white" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox, checkboxVariants, type CheckboxProps };
