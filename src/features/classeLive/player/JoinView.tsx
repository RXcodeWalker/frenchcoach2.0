import { useEffect, useRef, useState } from 'react';
import { Radio } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { joinGame, LiveError, playerErrorMessage, type Seat } from '../../../services/classeLive/liveApi';

interface Props {
  initialCode: string;
  notice: string | null;
  onJoined: (seat: Seat) => void;
}

const FIELD =
  'w-full rounded-control border border-hairline-strong bg-surface px-4 text-ink placeholder:text-ink-subtle focus:border-action focus:outline-none';

/** Enter the code from the board and a name. No account, nothing else. */
export function JoinView({ initialCode, notice, onJoined }: Props) {
  const [code, setCode] = useState(initialCode.replace(/\D/g, '').slice(0, 6));
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (code.length === 6 ? nameRef : codeRef).current?.focus();
    // Focus once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const valid = code.length === 6 && name.trim().length > 0;

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError(null);
    try {
      onJoined(await joinGame(code, name.trim()));
    } catch (err) {
      setError(playerErrorMessage(err instanceof LiveError ? err.code : 'unknown'));
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-[420px] flex-col justify-center gap-8 px-4 py-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-card bg-action-soft text-action-text">
          <Radio size={28} aria-hidden="true" />
        </span>
        <h1 className="text-h2 text-ink">Classe Live</h1>
        <p className="text-body-base text-ink-muted">Type the code on the board to join your class’s game.</p>
      </div>

      {notice && <p className="rounded-card border border-hairline bg-surface-recessed px-4 py-3 text-body-s text-ink-muted" role="status">{notice}</p>}

      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <label className="flex flex-col gap-2">
          <span className="text-label text-ink">Game code</span>
          <input
            ref={codeRef}
            className={`${FIELD} h-16 text-center font-numeral text-num-l tracking-[0.3em]`}
            inputMode="numeric"
            autoComplete="off"
            pattern="[0-9]*"
            placeholder="000000"
            value={code}
            onChange={(e) => {
              const next = e.target.value.replace(/\D/g, '').slice(0, 6);
              setCode(next);
              if (next.length === 6 && code.length < 6) nameRef.current?.focus();
            }}
            aria-describedby={error ? 'join-error' : undefined}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-label text-ink">Your name</span>
          <input
            ref={nameRef}
            className={`${FIELD} h-12 text-body-l`}
            autoComplete="nickname"
            autoCapitalize="words"
            maxLength={20}
            placeholder="The name the board shows"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <span className="text-caption text-ink-subtle">Your teacher sees this name. Use the one they asked for.</span>
        </label>
        {error && (
          <p id="join-error" role="alert" className="text-body-s text-correction-text">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" loading={busy} disabled={!valid}>
          Join the game
        </Button>
      </form>
    </div>
  );
}
