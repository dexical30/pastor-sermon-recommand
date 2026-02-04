@dataclass
class ProcessMainOptions:
  youtube_url: str
  job_id: str
  reference_id: int

class ProcessMain:
  def __init__(self, options: ProcessMainOptions):
    self.options = options

    self.process_download = ProcessYTDLPDownload(options=ProcessYTDLPOptions(
      download_path= f"{os.getenv('TEMP_PATH')}/{options.job_id}.mp3",
      youtube_url=options.youtube_url,
    ))


    self.process_transcribe = ProcessOpenaiWhisper(options=ProcessOpenaiWhisperOptions(
      database_name=options.database_name,
      table_name="sermon_timeline",
    ))

    # self.process_chunk = ProcessChunk(options=ProcessChunkOptions(
    #   database_name=options.database_name,
    #   table_name="sermon_chunk",
    # ))

    # self.process_embedding = ProcessOpenaiEmbedding(options=ProcessOpenaiEmbeddingOptions(
    #   database_name=options.database_name,
    #   table_name="sermon_chunk_vector",
    # ))

  def process(self):

    self.process_download.process()
    self.process_transcribe.process()
    # self.process_chunk.process()
    # self.process_embedding.process()
    pass