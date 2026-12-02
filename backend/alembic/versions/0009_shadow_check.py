"""A reviewer's shadow measurement on a site photo, kept with the photo."""

import sqlalchemy as sa
from alembic import op

revision = "0009_shadow_check"
down_revision = "0008_progress_links"
branch_labels = None
depends_on = None


def upgrade():
    cols = {c["name"] for c in sa.inspect(op.get_bind()).get_columns("construction_evidence")}
    if "shadow_check" not in cols:
        op.add_column("construction_evidence", sa.Column("shadow_check", sa.JSON, nullable=True))


def downgrade():
    op.drop_column("construction_evidence", "shadow_check")
