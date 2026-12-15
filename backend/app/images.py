import uuid
from io import BytesIO

from fastapi import HTTPException, UploadFile, status
from PIL import Image, ImageOps, UnidentifiedImageError

from app.config import settings

MAX_BYTES = 4 * 1024 * 1024  # 4 MB
ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}


def save_image(file: UploadFile, max_side: int) -> tuple[str, int]:
    """Sprawdza obrazek (JPG/PNG/WebP do 4 MB), skaluje do max_side px i zapisuje jako WebP.

    Zwraca nazwę pliku w upload_dir i jego rozmiar w bajtach.
    """
    data = file.file.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Plik jest większy niż 4 MB")
    try:
        image = Image.open(BytesIO(data))
        if image.format not in ALLOWED_FORMATS:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Dozwolone są tylko JPG, PNG i WebP")
        image.load()  # pełne odczytanie: uszkodzony plik wyjdzie tutaj, a nie przy zapisie
        image = ImageOps.exif_transpose(image)  # zdjęcia z telefonu bywają obrócone w EXIF
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "To nie jest poprawny obrazek")
    if image.mode not in ("RGB", "RGBA"):  # np. CMYK albo paleta; WebP przyjmuje RGB/RGBA
        image = image.convert("RGBA")

    image.thumbnail((max_side, max_side))  # zachowuje proporcje, nie powiększa
    name = f"{uuid.uuid4().hex}.webp"
    path = settings.upload_dir / name
    image.save(path, "WEBP", quality=85)
    return name, path.stat().st_size


def delete_file(name: str | None) -> None:
    """Usuwa plik z upload_dir (brak pliku nie jest błędem)."""
    if name:
        (settings.upload_dir / name).unlink(missing_ok=True)
