import { PencilIcon } from '@/shared/icons/PencilIcon';
import { IconButton } from '@/shared/ui/IconButton';

export function EditButton(props) {
  return (
    <IconButton {...props}>
      <PencilIcon />
    </IconButton>
  );
}
