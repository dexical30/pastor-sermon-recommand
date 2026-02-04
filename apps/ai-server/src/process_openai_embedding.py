

@dataclass
class ProcessOpenaiEmbeddingOptions:
  database_name: str
  table_name: str
  chunk_table_name: str
  openai_api_key: str

class ProcessOpenaiEmbedding:
  def __init__(self, options: ProcessOpenaiEmbeddingOptions):
    self.options = options

  def process(self):
    pass