import { useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Open dialogs, innermost last. Only the top one reacts to keys, so a modal
// opened from a drawer closes first on Escape.
const stack = [];

/**
 * Keep Tab focus inside `ref` while active, close on Escape, restore focus on exit.
 * Keys are handled at document level so they still work if focus was lost
 * (for example when the button that opened a modal is removed).
 */
export function useFocusTrap(ref, active, onEscape) {
  const escapeRef = useRef(onEscape);
  escapeRef.current = onEscape;

  useEffect(() => {
    if (!active || !ref.current) return undefined;
    const node = ref.current;
    const token = {};
    stack.push(token);
    const previouslyFocused = document.activeElement;
    const items = () =>
      [...node.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);

    const first = node.querySelector('[data-autofocus]') ?? items()[0] ?? node;
    first.focus({ preventScroll: true });

    function onKey(e) {
      if (stack[stack.length - 1] !== token) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        escapeRef.current?.();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = items();
      if (!list.length) {
        e.preventDefault();
        node.focus();
        return;
      }
      const [f, l] = [list[0], list[list.length - 1]];
      const inside = node.contains(document.activeElement);
      if (!inside) {
        e.preventDefault();
        (e.shiftKey ? l : f).focus();
      } else if (e.shiftKey && document.activeElement === f) {
        e.preventDefault();
        l.focus();
      } else if (!e.shiftKey && document.activeElement === l) {
        e.preventDefault();
        f.focus();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      const i = stack.indexOf(token);
      if (i >= 0) stack.splice(i, 1);
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [active, ref]);
}
