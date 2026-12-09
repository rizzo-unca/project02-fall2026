from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, String
from sqlalchemy.orm import relationship

from .base import Base


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, unique=True)
    create_at = Column(DateTime, default=datetime.utcnow)

    # This will handle todos if categories are deleted.
    todos = relationship("Todo", back_populates="category", passive_deletes=True)
