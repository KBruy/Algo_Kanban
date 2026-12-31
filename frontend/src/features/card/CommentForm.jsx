import { useState } from 'react';

import { CommentField } from '@/features/card/CommentField';
import { useDraftFlag } from '@/shared/lib/useDraftFlag';
import { Button } from '@/shared/ui/Button';
import { Text } from '@/shared/ui/Text';

// Nowy komentarz; po błędzie tekst zostaje w polu
export function CommentForm({ drafts, onAdd }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const content = text.trim();
  useDraftFlag(drafts, content !== '');

  async function handleSubmit(event) {
    event.preventDefault();
    if (sending || !content) return;
    setError('');
    setSending(true);
    try {
      await onAdd(content);
      setText('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="space-y-2" onSubmit={handleSubmit}>
      <div className="flex items-start gap-3">
        <CommentField
          placeholder="Napisz komentarz"
          readOnly={sending}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Button type="submit" disabled={sending || !content}>
          Dodaj
        </Button>
      </div>
      {error && (
        <Text size="small" tone="error" role="alert">
          {error}
        </Text>
      )}
    </form>
  );
}
