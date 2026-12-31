import { submitOnCtrlEnter } from '@/shared/lib/submitOnCtrlEnter';
import { Textarea } from '@/shared/ui/Textarea';

// Tyle samo dopuszcza backend
const MAX_LENGTH = 1000;

// Pole z treścią komentarza, nowego albo edytowanego
export function CommentField(props) {
  return (
    <Textarea
      aria-label="Treść komentarza"
      rows={2}
      maxLength={MAX_LENGTH}
      onKeyDown={submitOnCtrlEnter}
      {...props}
    />
  );
}
