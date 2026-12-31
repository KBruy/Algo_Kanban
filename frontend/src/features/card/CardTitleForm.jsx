import { EditActions } from '@/shared/ui/EditActions';
import { Input } from '@/shared/ui/Input';

// Tyle samo dopuszcza backend
const MAX_LENGTH = 150;

export function CardTitleForm({ edit }) {
  return (
    <form className="flex-1 space-y-2" {...edit.formProps}>
      <Input
        aria-label="Tytuł zadania"
        maxLength={MAX_LENGTH}
        {...edit.fieldProps}
      />
      <EditActions edit={edit} disabled={!edit.fieldProps.value.trim()} />
    </form>
  );
}
