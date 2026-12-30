// Teksty dnd-kit dla czytników ekranu (domyślnie są po angielsku)
export const DRAG_ACCESSIBILITY = {
  screenReaderInstructions: {
    draggable:
      'Enter otwiera kartę. Spacja ją podnosi, strzałki przesuwają, spacja upuszcza, Escape anuluje.',
  },
  announcements: {
    onDragStart: () => 'Podniesiono kartę',
    onDragOver: ({ over }) =>
      over ? 'Karta jest nad nowym miejscem' : 'Karta jest poza kolumnami',
    onDragEnd: () => 'Upuszczono kartę',
    onDragCancel: () => 'Anulowano przenoszenie karty',
  },
};
