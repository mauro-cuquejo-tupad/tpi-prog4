from typing import Optional, Callable
from sqlmodel import Session
from app.core import database

class UnitOfWork:
    def __init__(self, factory: Optional[Callable[[], Session]] = None):
        self.session_factory = factory or database.session_factory
        self.session: Optional[Session] = None

    def __enter__(self):
        self.session = self.session_factory()
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        try:
            if exc_type is not None:
                self.rollback()
            else:
                self.commit()
        finally:
            if self.session:
                self.session.close()
                self.session = None

    def commit(self):
        if self.session:
            self.session.commit()

    def rollback(self):
        if self.session:
            self.session.rollback()
