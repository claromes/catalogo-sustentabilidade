from sqlalchemy import CheckConstraint, Identity, Text, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Resource(Base):
    __tablename__ = "resources"
    __table_args__ = (
        CheckConstraint("min_age >= 0 AND max_age >= min_age", name="ck_resources_age_range"),
        UniqueConstraint("url", name="uq_resources_url"),
    )

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    title: Mapped[str] = mapped_column(Text)
    description: Mapped[str] = mapped_column(Text)
    topic: Mapped[str] = mapped_column(Text)
    format: Mapped[str] = mapped_column(Text)
    min_age: Mapped[int] = mapped_column()
    max_age: Mapped[int] = mapped_column()
    url: Mapped[str] = mapped_column(Text)
    license: Mapped[str] = mapped_column(Text)
