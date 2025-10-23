// src/components/ui/accordion.tsx
import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";

interface AccordionProps {
  children: React.ReactNode;
  type?: "single" | "multiple";
  collapsible?: boolean;
}

export const Accordion = ({ children, type = "single", collapsible = true }: AccordionProps) => (
  <AccordionPrimitive.Root type={type} collapsible={collapsible}>
    {children}
  </AccordionPrimitive.Root>
);

export const AccordionItem = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<React.ComponentProps<typeof AccordionPrimitive.Item>>
>(({ children, ...props }, ref) => (
  <AccordionPrimitive.Item {...props} ref={ref}>
    {children}
  </AccordionPrimitive.Item>
));

AccordionItem.displayName = "AccordionItem";

export const AccordionTrigger = React.forwardRef<
  HTMLButtonElement,
  React.PropsWithChildren<React.ComponentProps<typeof AccordionPrimitive.Trigger>>
>(({ children, ...props }, ref) => (
  <AccordionPrimitive.Trigger {...props} ref={ref}>
    {children}
  </AccordionPrimitive.Trigger>
));

AccordionTrigger.displayName = "AccordionTrigger";

export const AccordionContent = React.forwardRef<
  HTMLDivElement,
  React.PropsWithChildren<React.ComponentProps<typeof AccordionPrimitive.Content>>
>(({ children, ...props }, ref) => (
  <AccordionPrimitive.Content {...props} ref={ref}>
    {children}
  </AccordionPrimitive.Content>
));

AccordionContent.displayName = "AccordionContent";
