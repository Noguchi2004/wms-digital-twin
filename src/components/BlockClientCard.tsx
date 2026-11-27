'use client';
import {
  useState,
  useEffect,
  useRef,
  FormEvent,
  KeyboardEvent,
  SyntheticEvent,
} from 'react';

interface BlockClientCardProps {
  blockId: string;
  blockName: string;
  currentClientName: string;
  isMobile?: boolean;
  variant?: 'floating' | 'inline';
  focusNonce?: number;
  onSave: (blockId: string, clientName: string) => Promise<void>;
  onClose: () => void;
}

export default function BlockClientCard({
  blockId,
  blockName,
  currentClientName,
  isMobile = false,
  variant = 'floating',
  focusNonce = 0,
  onSave,
  onClose,
}: BlockClientCardProps) {
  const [value, setValue] = useState(currentClientName);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Garante foco imediato (mantendo gesto do usuário no mobile) + fallback após transição da câmera 3D
  useEffect(() => {
    const focusInput = () => {
      const el = inputRef.current;
      if (!el) return;
      el.focus({ preventScroll: true });
      if (el.value.length > 0) {
        el.select();
      }
    };

    focusInput();
    const timer = window.setTimeout(focusInput, 60);
    return () => window.clearTimeout(timer);
  }, [blockId, focusNonce]);

  const commitSave = async () => {
    if (isSaving) return;

    setIsSaving(true);
    try {
      await onSave(blockId, value);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    void commitSave();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      e.preventDefault();
      void commitSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const stopBubble = (e: SyntheticEvent) => {
    e.stopPropagation();
  };

  const hasAssignedClient = currentClientName.trim().length > 0;
  const isInline = variant === 'inline';

  return (
    <div
      role="dialog"
      aria-label={`Atribuir cliente ao ${blockName}`}
      onPointerDown={stopBubble}
      onMouseDown={stopBubble}
      onTouchStart={stopBubble}
      onClick={stopBubble}
      onWheel={stopBubble}
      style={
        isInline
          ? {
              width: '100%',
              background: 'rgba(8, 47, 73, 0.72)',
              border: '1px solid rgba(56, 189, 248, 0.65)',
              borderRadius: '10px',
              padding: '10px 12px',
              color: '#ffffff',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.4)',
              pointerEvents: 'auto',
              userSelect: 'text',
              WebkitUserSelect: 'text',
              touchAction: 'auto',
            }
          : {
              position: 'fixed',
              ...(isMobile
                ? {
                    top: '116px',
                    left: '10px',
                    right: '10px',
                    width: 'auto',
                  }
                : {
                    top: '132px',
                    left: '16px',
                    width: '328px',
                  }),
              zIndex: 9999,
              background: 'rgba(15, 23, 42, 0.96)',
              border: `1.5px solid ${
                hasAssignedClient
                  ? 'rgba(34, 211, 238, 0.75)'
                  : 'rgba(56, 189, 248, 0.6)'
              }`,
              borderRadius: '14px',
              padding: isMobile ? '12px 14px' : '14px 16px',
              color: '#ffffff',
              boxShadow:
                '0 16px 38px -6px rgba(0, 0, 0, 0.8), 0 0 20px rgba(56, 189, 248, 0.18)',
              backdropFilter: 'blur(16px)',
              pointerEvents: 'auto',
              userSelect: 'text',
              WebkitUserSelect: 'text',
              touchAction: 'auto',
            }
      }
    >
      {/* Cabeçalho compacto com identificação física do bloco/módulo */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          marginBottom: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: hasAssignedClient ? '#22d3ee' : '#38bdf8',
              boxShadow: '0 0 8px #22d3ee',
              flexShrink: 0,
            }}
          />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#f8fafc',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {blockName}
            </div>
            <div
              style={{
                fontSize: '10px',
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                color: '#38bdf8',
                fontWeight: 600,
              }}
            >
              ID: {blockId}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          title="Fechar (Esc)"
          style={{
            background: 'rgba(30, 41, 59, 0.85)',
            border: '1px solid rgba(71, 85, 105, 0.5)',
            color: '#cbd5e1',
            width: '26px',
            height: '26px',
            borderRadius: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '13px',
            flexShrink: 0,
          }}
        >
          ✕
        </button>
      </div>

      {/* Formulário minimalista com apenas 1 input de texto */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          <input
            ref={inputRef}
            type="text"
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="done"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSaving}
            placeholder='Nome do cliente (ex.: "Electrolux")'
            style={{
              flex: 1,
              minWidth: 0,
              padding: '9px 11px',
              borderRadius: '9px',
              background: 'rgba(2, 6, 23, 0.92)',
              border: '1.5px solid rgba(56, 189, 248, 0.6)',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 600,
              outline: 'none',
              userSelect: 'text',
              WebkitUserSelect: 'text',
              touchAction: 'auto',
              pointerEvents: 'auto',
            }}
          />
          <button
            type="submit"
            disabled={isSaving}
            title="Salvar (Enter)"
            style={{
              padding: '0 13px',
              borderRadius: '9px',
              background: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
              border: 'none',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 800,
              cursor: isSaving ? 'wait' : 'pointer',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(14, 165, 233, 0.35)',
            }}
          >
            {isSaving ? '...' : 'Salvar'}
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '10px',
            color: '#94a3b8',
          }}
        >
          <span>↵ Enter salva e fecha</span>
          <span>Vazio libera o bloco</span>
        </div>
      </form>
    </div>
  );
}
