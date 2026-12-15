"""The public, append-only transparency log (app/translog.py)."""

import sqlalchemy as sa
from alembic import op

revision = "0010_transparency_log"
down_revision = "0009_shadow_check"
branch_labels = None
depends_on = None


def upgrade():
    if "transparency_log" in sa.inspect(op.get_bind()).get_table_names():
        return
    op.create_table(
        "transparency_log",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("index", sa.Integer, nullable=False, unique=True),
        sa.Column("kind", sa.String(40), nullable=False),
        sa.Column("body_json", sa.Text, nullable=False),
        sa.Column("leaf_hash", sa.String(64), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )


def downgrade():
    op.drop_table("transparency_log")
