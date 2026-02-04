
@dataclass
class ProcessOpenaiWhisperOptions:
    database_name: str
    table_name: str
    whisper_model: str
    language: str
    openai_api_key: str

class ProcessOpenaiWhisper:

  def __init__(self, options: ProcessOpenaiWhisperOptions):
    self.options = options

  def process(self):
    pass

  
  def transcribe(self):
    pass

  def store_timelines(self):
    """
    timeline에 데이터를 저자압니다
    """
    pass