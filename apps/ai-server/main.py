from src.service import YoutubeSampler

if __name__ == "__main__":
    print("START MAIN")
    service = YoutubeSampler()
    service.process('https://www.youtube.com/watch?v=dQw4w9WgXcQ')