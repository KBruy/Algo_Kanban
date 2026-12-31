// onKeyDown wieloliniowego pola w formularzu: sam Enter to nowa linia,
// więc zapis jest pod Ctrl+Enter (Cmd na Macu). Klika przycisk zapisu,
// żeby wyłączony (np. przy pustym polu) nic nie wysłał
export function submitOnCtrlEnter(event) {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.currentTarget.form.querySelector('[type=submit]').click();
  }
}
