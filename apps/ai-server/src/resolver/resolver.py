from dataclasses import dataclass

@dataclass
class ResolverOptions:
    pass

class Resolver:
    def __init__(self, options: dict):
        self.options = ResolverOptions(
            **options
        )
        pass

    def resolve(self, text: str) -> str:
        pass