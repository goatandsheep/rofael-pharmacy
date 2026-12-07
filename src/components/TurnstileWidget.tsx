import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
const TURNSTILE_SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileRenderOptions {
  sitekey: string;
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => void;
}

interface TurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export interface TurnstileWidgetHandle {
  reset: () => void;
  focus: () => void;
}

interface TurnstileWidgetProps {
  onTokenChange: (token: string) => void;
  phone: {
    display: string;
    compact: string;
  };
}

let turnstileScriptPromise: Promise<void> | null = null;

function loadTurnstileScript(): Promise<void> {
  if (window.turnstile) {
    return Promise.resolve();
  }

  if (!turnstileScriptPromise) {
    turnstileScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = TURNSTILE_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.addEventListener('load', () => {
        if (window.turnstile) {
          resolve();
        } else {
          turnstileScriptPromise = null;
          reject(new Error('Cloudflare Turnstile did not initialize.'));
        }
      }, { once: true });
      script.addEventListener('error', () => {
        turnstileScriptPromise = null;
        reject(new Error('Cloudflare Turnstile failed to load.'));
      }, { once: true });
      document.head.appendChild(script);
    });
  }

  return turnstileScriptPromise;
}

const TurnstileWidget = forwardRef<TurnstileWidgetHandle, TurnstileWidgetProps>(
  function TurnstileWidget({ onTokenChange, phone }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<string | null>(null);
    const onTokenChangeRef = useRef(onTokenChange);
    const [hasError, setHasError] = useState(false);

    onTokenChangeRef.current = onTokenChange;

    useImperativeHandle(ref, () => ({
      reset() {
        if (widgetIdRef.current) {
          window.turnstile?.reset(widgetIdRef.current);
        }
        onTokenChangeRef.current('');
      },
      focus() {
        containerRef.current?.focus();
      },
    }), []);

    useEffect(() => {
      let isMounted = true;

      if (!TURNSTILE_SITE_KEY) {
        setHasError(true);
        return () => {
          isMounted = false;
        };
      }

      loadTurnstileScript()
        .then(() => {
          if (!isMounted || !containerRef.current || !window.turnstile) {
            return;
          }

          widgetIdRef.current = window.turnstile.render(containerRef.current, {
            sitekey: TURNSTILE_SITE_KEY,
            callback: (token) => {
              onTokenChangeRef.current(token);
              setHasError(false);
            },
            'expired-callback': () => onTokenChangeRef.current(''),
            'error-callback': () => {
              onTokenChangeRef.current('');
              setHasError(true);
            },
          });
        })
        .catch(() => {
          if (isMounted) {
            setHasError(true);
          }
        });

      return () => {
        isMounted = false;
        if (widgetIdRef.current) {
          window.turnstile?.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        }
      };
    }, []);

    return (
      <div>
        <p className="mb-2 text-sm font-medium text-gray-700">Security verification</p>
        <div
          ref={containerRef}
          aria-label="Cloudflare Turnstile security verification"
          tabIndex={0}
        />

        <div className="hidden" aria-hidden="true">
          <input type="text" name="hp_field" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="cf-turnstile" data-sitekey="0x4AAAAAAEIRV-DF9vES04BY" data-error-callback="disableSubmit"
          data-expired-callback="disableSubmit"></div>
        {hasError && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            There was a problem with security verification. Please try again or call{' '}
            <a className="font-medium underline" href={`tel:${phone.compact}`}>
              {phone.display}
            </a>{' '}
            to submit your request.
          </p>
        )}
      </div>
    );
  }
);

TurnstileWidget.displayName = 'TurnstileWidget';

export default TurnstileWidget;
