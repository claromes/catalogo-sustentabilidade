"""Use the source URL to identify resources during import."""

from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_unique_constraint("uq_resources_url", "resources", ["url"])


def downgrade() -> None:
    op.drop_constraint("uq_resources_url", "resources", type_="unique")
