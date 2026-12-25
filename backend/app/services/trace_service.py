"""Bitácora de pedidos en data/order_trace.json.

La fuente de verdad es la tabla order_events; este archivo es una copia legible.
"""

import json
import logging
import os
from threading import Lock

from app.core.config import settings
from app.models import Order, OrderEvent

logger = logging.getLogger("uvicorn.error")
TRACE_FILE = settings.data_dir / "order_trace.json"
_lock = Lock()


def write_trace(order: Order, events: list[OrderEvent]) -> None:
    # Sin datos personales: solo el identificador del usuario.
    entries = [
        {
            "pedido": order.code,
            "usuario_id": order.user_id,
            "estado": event.status.value,
            "detalle": event.note,
            "metodo_pago": order.payment_method.value,
            "referencia_pago": order.payment_reference,
            "total": order.total,
            "fecha": event.created_at.isoformat(),
        }
        for event in events
    ]
    try:
        with _lock:
            history = json.loads(TRACE_FILE.read_text("utf-8")) if TRACE_FILE.exists() else []
            # Se escribe en un temporal y se reemplaza, para no dejar un JSON a medias.
            temporary = TRACE_FILE.with_suffix(".tmp")
            temporary.write_text(
                json.dumps(history + entries, ensure_ascii=False, indent=2), "utf-8"
            )
            os.replace(temporary, TRACE_FILE)
    except (OSError, ValueError):
        # El pedido ya está guardado: un fallo de la bitácora no debe cancelarlo.
        logger.exception("No se pudo escribir la traza de %s", order.code)
