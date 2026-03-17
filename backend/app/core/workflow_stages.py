"""Kanban stages: order and allowed transitions."""
STAGE_OVERDUE = "Просрочка"
STAGE_CLAIM = "Претензия"
STAGE_COURT = "Суд"
STAGE_EXECUTION = "Исполнение"

STAGES_ORDER = (STAGE_OVERDUE, STAGE_CLAIM, STAGE_COURT, STAGE_EXECUTION)

ALLOWED_STAGES = set(STAGES_ORDER)


def next_stage(current: str) -> str | None:
    """Next stage or None if already last."""
    try:
        i = STAGES_ORDER.index(current)
        if i + 1 < len(STAGES_ORDER):
            return STAGES_ORDER[i + 1]
    except ValueError:
        pass
    return None
