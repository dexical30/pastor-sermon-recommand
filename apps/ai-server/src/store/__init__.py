"""스토어 모듈"""
from .openai_store import OpenAIStore

__all__ = ["Store", "OpenAIStore"]

def __getattr__(name):
    """Lazy import Store to avoid loading sentence_transformers on Python 3.14"""
    if name == "Store":
        from .store import Store
        return Store
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")

