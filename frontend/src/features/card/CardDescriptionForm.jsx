import { EditActions } from '@/shared/ui/EditActions';
import { Text } from '@/shared/ui/Text';
import { Textarea } from '@/shared/ui/Textarea';

// Tyle samo dopuszcza backend
const MAX_LENGTH = 7000;

export function CardDescriptionForm({ edit }) {
  // sam Enter to nowa linia, więc zapis jest pod Ctrl+Enter (Cmd na Macu)
  function handleKeyDown(event) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.currentTarget.form.requestSubmit();
    }
  }

  return (
    <form className="space-y-2" {...edit.formProps}>
      <Textarea
        aria-label="Opis zadania"
        rows={14}
        maxLength={MAX_LENGTH}
        onKeyDown={handleKeyDown}
        {...edit.fieldProps}
      />
      <Text size="tiny" tone="muted">
        Możesz używać Markdown: ## nagłówek, **pogrubienie**, - lista,
        [link](adres), `kod`, a blok kodu między liniami ```
      </Text>
      <EditActions edit={edit} />
    </form>
  );
}
