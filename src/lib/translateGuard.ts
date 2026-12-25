// Google Translate / extension DOM guard (audit L5).
//
// Browser translation rewrites text nodes inside the app root, which
// can make React's reconciler throw NotFoundError on removeChild /
// insertBefore. The guard is deliberately scoped:
//  - installed at most once (marker on the patched functions),
//  - only swallows a parent mismatch when the operation happens
//    inside the app root element (#root); everywhere else the native
//    behaviour (including its errors) is preserved,
//  - warns at most once instead of spamming the console.
// It does not disable or interfere with translation itself.

/** Pure decision: swallow only a real mismatch inside the app root. */
export function shouldSwallowDomMismatch(
  parentMismatch: boolean,
  insideAppRoot: boolean,
): boolean {
  return parentMismatch && insideAppRoot;
}

interface PatchedFn {
  __techstoreTranslateGuard?: boolean;
}

export function installTranslateGuard(rootId = 'root'): void {
  if (typeof Node !== 'function' || !Node.prototype) return;
  const proto = Node.prototype as Node & {
    removeChild: Node['removeChild'] & PatchedFn;
    insertBefore: Node['insertBefore'] & PatchedFn;
  };
  if (proto.removeChild.__techstoreTranslateGuard) return;

  let warned = false;
  const warnOnce = () => {
    if (!warned && typeof console !== 'undefined') {
      warned = true;
      console.warn(
        'DOM node changed by an external tool (e.g. browser translation); skipping reconciler crash.',
      );
    }
  };
  const insideRoot = (node: Node): boolean => {
    const root = node.ownerDocument?.getElementById(rootId);
    return !!root && (node === root || root.contains(node));
  };

  const originalRemoveChild = proto.removeChild;
  const removeChild = function <T extends Node>(this: Node, child: T): T {
    if (shouldSwallowDomMismatch(child.parentNode !== this, insideRoot(this))) {
      warnOnce();
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };
  (removeChild as PatchedFn).__techstoreTranslateGuard = true;
  proto.removeChild = removeChild as typeof proto.removeChild;

  const originalInsertBefore = proto.insertBefore;
  const insertBefore = function <T extends Node>(
    this: Node,
    newNode: T,
    referenceNode: Node | null,
  ): T {
    if (
      shouldSwallowDomMismatch(
        !!referenceNode && referenceNode.parentNode !== this,
        insideRoot(this),
      )
    ) {
      warnOnce();
      return newNode;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
  (insertBefore as PatchedFn).__techstoreTranslateGuard = true;
  proto.insertBefore = insertBefore as typeof proto.insertBefore;
}
