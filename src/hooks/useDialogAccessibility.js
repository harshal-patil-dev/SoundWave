import { useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

const activeDialogStack = [];
let scrollLockCount = 0;
let savedHtmlOverflow = "";
let savedBodyOverflow = "";

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) => {
      if (
        el.hasAttribute("disabled") ||
        el.getAttribute("aria-hidden") === "true"
      ) {
        return false;
      }
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") {
        return false;
      }
      return el.getClientRects().length > 0;
    }
  );
}

function setElementInert(el, isInert) {
  if (!el) return;
  if (isInert) {
    el.setAttribute("inert", "");
    el.setAttribute("aria-hidden", "true");
    if ("inert" in el) el.inert = true;
  } else {
    el.removeAttribute("inert");
    el.removeAttribute("aria-hidden");
    if ("inert" in el) el.inert = false;
  }
}

function syncDialogStackInertState() {
  const rootEl = document.getElementById("root");
  const hasActive = activeDialogStack.length > 0;

  if (rootEl) {
    setElementInert(rootEl, hasActive);
  }

  activeDialogStack.forEach((entry, index) => {
    const el = entry.containerRef.current;
    if (!el) return;
    const isTop = index === activeDialogStack.length - 1;
    setElementInert(el, !isTop);
  });
}

function lockDocumentScroll() {
  if (scrollLockCount === 0) {
    savedHtmlOverflow = document.documentElement.style.overflow;
    savedBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  }
  scrollLockCount += 1;
}

function unlockDocumentScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.documentElement.style.overflow = savedHtmlOverflow;
    document.body.style.overflow = savedBodyOverflow;
  }
}

export function useDialogAccessibility({
  isOpen,
  containerRef,
  onClose,
  initialFocusRef = null,
  lockScroll = true,
  isMenu = false,
}) {
  const onCloseRef = useRef(onClose);
  const dialogTokenRef = useRef(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const container = containerRef.current;
    if (!container) return undefined;

    const token = Symbol("dialog");
    dialogTokenRef.current = token;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    activeDialogStack.push({ id: token, containerRef });
    syncDialogStackInertState();

    if (lockScroll) {
      lockDocumentScroll();
    }

    const rafId = requestAnimationFrame(() => {
      const currentContainer = containerRef.current;
      if (!currentContainer) return;

      const explicitTarget = initialFocusRef?.current;
      if (
        explicitTarget &&
        currentContainer.contains(explicitTarget) &&
        typeof explicitTarget.focus === "function"
      ) {
        explicitTarget.focus({ preventScroll: true });
        return;
      }

      if (!currentContainer.contains(document.activeElement)) {
        const focusables = getFocusableElements(currentContainer);
        if (focusables.length > 0) {
          focusables[0].focus({ preventScroll: true });
        } else {
          currentContainer.focus({ preventScroll: true });
        }
      }
    });

    const handleKeyDown = (e) => {
      const topEntry = activeDialogStack[activeDialogStack.length - 1];
      if (!topEntry || topEntry.id !== token) return;

      const currentContainer = containerRef.current;
      if (!currentContainer) return;

      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current?.();
        return;
      }

      if (isMenu && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        const menuItems = Array.from(
          currentContainer.querySelectorAll('[role="menuitem"], .context-menu-item')
        ).filter((el) => !el.hasAttribute("disabled") && el.getClientRects().length > 0);

        if (menuItems.length > 0) {
          e.preventDefault();
          const currentIdx = menuItems.indexOf(document.activeElement);
          const nextIdx =
            e.key === "ArrowDown"
              ? (currentIdx + 1) % menuItems.length
              : (currentIdx - 1 + menuItems.length) % menuItems.length;
          menuItems[nextIdx].focus({ preventScroll: true });
          return;
        }
      }

      if (e.key === "Tab") {
        const focusables = getFocusableElements(currentContainer);
        if (focusables.length === 0) {
          e.preventDefault();
          currentContainer.focus({ preventScroll: true });
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (e.shiftKey) {
          if (
            !currentContainer.contains(active) ||
            active === first ||
            active === currentContainer
          ) {
            e.preventDefault();
            last.focus({ preventScroll: true });
          }
        } else if (!currentContainer.contains(active) || active === last) {
          e.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("keydown", handleKeyDown, true);

      const idx = activeDialogStack.findIndex((entry) => entry.id === token);
      if (idx !== -1) {
        activeDialogStack.splice(idx, 1);
      }

      if (lockScroll) {
        unlockDocumentScroll();
      }

      syncDialogStackInertState();

      if (
        previouslyFocused &&
        previouslyFocused.isConnected &&
        !previouslyFocused.closest("[inert]") &&
        !previouslyFocused.hasAttribute("disabled")
      ) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [isOpen, containerRef, initialFocusRef, lockScroll, isMenu]);
}
