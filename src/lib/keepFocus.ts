import type { MouseEvent } from 'react';

/**
 * Put on the container of navigation buttons (Next, Back, stepper) and of the
 * consent checkboxes.
 * Stops a mouse press from taking focus away from the field being edited, so the
 * field's on-leave check can't add or remove an error message (and move the
 * button) between mouse-down and mouse-up. The click itself still fires, and
 * Next runs the full check for the step anyway. Keyboard use is unaffected.
 */
export function keepFieldFocus(event: MouseEvent<HTMLElement>) {
  const target = event.target as HTMLElement;
  if (target.closest('button, input[type="checkbox"], label')) event.preventDefault();
}
