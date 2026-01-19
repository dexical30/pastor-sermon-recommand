

def preprocess_mkdir():
    temp_path = Path(settings.temp_path)
    temp_path.mkdir(parents=True, exist_ok=True)

def preprocess() -> str:
    pass