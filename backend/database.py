import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


def read_json_file(file_name: str):
    file_path = BASE_DIR / "data" / file_name

    if not file_path.exists():
        return []

    try:
        with open(file_path, "r", encoding="utf-8") as file:
            return json.load(file)
    except json.JSONDecodeError:
        return []