import logging
import smtplib
from email.message import EmailMessage

from app.config import settings

log = logging.getLogger("uvicorn.error")


def send_mail(to: str, subject: str, body: str) -> bool:
    """Wysyła maila przez SMTP (np. Gmail).

    Bez SMTP_HOST mail nie wychodzi. Treść trafia do konsoli tylko przy MAIL_CONSOLE=true
    (wyłącznie do pracy lokalnej, bo mail może zawierać token resetu hasła).
    Błąd SMTP jest tylko logowany (bez treści maila), a funkcja zwraca False.
    """
    if not settings.smtp_host:
        if settings.mail_console:
            log.info("[MAIL do %s] %s\n%s", to, subject, body)
        else:
            log.warning("SMTP nie jest skonfigurowane, mail do %s nie został wysłany", to)
        return False

    msg = EmailMessage()
    msg["From"] = settings.mail_from or settings.smtp_user
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(body)
    try:
        with smtplib.SMTP(
            settings.smtp_host, settings.smtp_port, timeout=settings.smtp_timeout
        ) as smtp:
            smtp.starttls()
            smtp.login(settings.smtp_user, settings.smtp_password)
            smtp.send_message(msg)
    except (smtplib.SMTPException, OSError) as e:
        log.error("Nie udało się wysłać maila do %s: %s", to, type(e).__name__)
        return False
    return True
