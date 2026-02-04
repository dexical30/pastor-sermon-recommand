

@dataclass
class ProcessYTDLPOptions:
    download_path: str
    youtube_url: str

class ProcessYTDLPDownload:

  def __init__(self, options: ProcessYTDLPOptions):
    self.options = options

  def process(self):
    self.download()

  def download(self):
    pass