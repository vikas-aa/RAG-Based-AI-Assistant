from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from app.services.document_service import split_pdf_file


def load_and_split_pdf(pdf_path: str):
    path = Path(pdf_path)
    chunks, _ = split_pdf_file(
        path,
        document_id=uuid4().hex,
        original_filename=path.name,
        uploaded_at=datetime.now(timezone.utc).isoformat(),
    )
    return chunks

