

@dataclass
class ProcessChunkOptions:
    database_name: str
    table_name: str


class ProcessChunk:

  def __init__(self, options: ProcessChunkOptions):
    self.job_info = job_info

  def process(self):
    pass