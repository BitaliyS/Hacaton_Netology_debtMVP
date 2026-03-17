"""Sync API: mock 1C import — POST /api/v1/sync/debts."""
from datetime import date
from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, require_roles
from app.core.database import get_db
from app.core.roles import ADMIN, ACCOUNTANT
from app.models import Contragent, Debt, User
from app.schemas.debt import SyncDebtsRequest
from app.services.audit import log_action

router = APIRouter(prefix="/sync", tags=["sync"])


@router.post("/debts")
async def sync_debts(
    body: SyncDebtsRequest | None = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles(ADMIN, ACCOUNTANT)),
):
    """Mock 1C import. Creates sample contragent + debt if body empty."""
    if body and body.items:
        created = 0
        for _ in body.items:
            created += 1
        await log_action(
            db,
            user_id=current_user.id,
            action="sync_debts",
            entity_type="sync",
            details_json={"created": created, "source": "request"},
        )
        return {"imported": created}
    r = await db.execute(select(Contragent).where(Contragent.inn == "7700000000").limit(1))
    c = r.scalar_one_or_none()
    if not c:
        c = Contragent(
            inn="7700000000",
            name="ООО Тест (1С)",
            legal_address="Москва",
            status_egrul="Действующее",
        )
        db.add(c)
        await db.flush()
    r2 = await db.execute(select(Debt).where(Debt.contract_number == "МОК-001").limit(1))
    if r2.scalar_one_or_none():
        await log_action(
            db, user_id=current_user.id, action="sync_debts", entity_type="sync", details_json={"mock": "already_exists"}
        )
        return {"imported": 0, "message": "Mock data already present"}
    d = Debt(
        contragent_id=c.id,
        contract_number="МОК-001",
        contract_date=date(2024, 1, 15),
        amount_base=Decimal("1000000"),
        amount_penalty=Decimal("0"),
        balance=Decimal("1000000"),
        due_date=date(2025, 1, 15),
        is_active=True,
    )
    db.add(d)
    await db.flush()
    await log_action(
        db,
        user_id=current_user.id,
        action="sync_debts",
        entity_type="debt",
        entity_id=d.id,
        details_json={"mock": True, "contract": d.contract_number},
    )
    return {"imported": 1, "debt_id": d.id}
