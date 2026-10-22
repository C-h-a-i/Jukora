import { Children, cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
import { Label } from "@/components/ui/label";

const FIELD_TYPES = new Set(["input", "select", "textarea"]);

/** Gives the first text box / dropdown inside `node` the id, so the label is tied to it. */
function attachId(node: ReactNode, id: string, done: { v: boolean }): ReactNode {
  return Children.map(node, (child) => {
    if (done.v || !isValidElement(child)) return child;
    const el = child as ReactElement<{ id?: string; children?: ReactNode; "data-field"?: boolean }>;
    const t = el.type;
    // Only explicit displayNames: function names are shortened in production builds.
    const name = typeof t === "string" ? t : ((t as { displayName?: string }).displayName ?? "");
    if (FIELD_TYPES.has(name) || ["Input", "Textarea", "PlacePicker"].includes(name)) {
      done.v = true;
      return el.props.id ? el : cloneElement(el, { id });
    }
    if (el.props.children) return cloneElement(el, {}, attachId(el.props.children, id, done));
    return el;
  });
}

/**
 * A labelled form field. The label is tied to the first input inside it (tap the label to focus,
 * screen readers read it). When there's no input (a row of chip buttons), the label names the group.
 */
export function FormField({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const done = { v: false };
  const content = attachId(children, id, done);
  if (done.v) {
    return (
      <div className="space-y-1.5">
        <Label htmlFor={id}>{label}</Label>
        {content}
      </div>
    );
  }
  return (
    <div className="space-y-1.5" role="group" aria-labelledby={`${id}-label`}>
      <Label id={`${id}-label`}>{label}</Label>
      {children}
    </div>
  );
}
