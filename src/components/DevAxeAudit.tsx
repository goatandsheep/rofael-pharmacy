import axe from 'axe-core';
import { useCallback, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const DevAxeAudit = () => {
  const { pathname } = useLocation();

  const runAudit = useCallback(async () => {
    try {
      const { violations } = await axe.run(document);

      if (violations.length === 0) {
        console.info(`[axe-core] No violations found on ${pathname}`);
        return;
      }

      console.groupCollapsed(`[axe-core] ${violations.length} violation(s) on ${pathname}`);
      for (const violation of violations) {
        console.groupCollapsed(`${violation.impact ?? 'unknown'}: ${violation.help} (${violation.id})`);
        console.info(violation.helpUrl);
        for (const node of violation.nodes) {
          console.info(node.target, node.failureSummary);
        }
        console.groupEnd();
      }
      console.groupEnd();
    } catch (error) {
      console.error('[axe-core] Accessibility scan failed', error);
    }
  }, [pathname]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void runAudit();
    }, 1000);

    return () => window.clearTimeout(timeoutId);
  }, [runAudit]);

  return (
    <button
      type="button"
      className="fixed bottom-2 right-2 z-[100] rounded bg-gray-900 px-3 py-2 text-sm text-white shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
      onClick={() => void runAudit()}
    >
      Run axe accessibility scan
    </button>
  );
};

export default DevAxeAudit;
