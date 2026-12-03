"""Build the ZIP that 元書 imports from the iOS Files app."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parent
SCHEME_DIR = ROOT / "Dayi-Plan-iOS-Rebuild"
ARCHIVE_ROOT = "Dayi-Plan-iOS-Rebuild-1130-Calendar-v1"
SCHEME_FILES = (
    "default.custom.yaml",
    "dayi_rebuild.yaml",
    "dayi_rebuild.dict.yaml",
    "dayi_rebuild_basic.schema.yaml",
    "dayi_rebuild_continuous.schema.yaml",
    "dayi_rebuild_prediction.schema.yaml",
    "dayi_homophones.txt",
    "dayi_zh_to_en.tsv",
    "easy_en.schema.yaml",
    "easy_en.dict.yaml",
    "lua/dayi_homophones.lua",
    "lua/dayi_zh_to_en.lua",
    "lua/easy_en_spacing.lua",
    "lua/dayi_calendar.lua",
    "lua/liu_datetime.lua",
    "lua/liu_extended_data.lua",
    "lua/lunar_calendar/lunar_calendar_1.lua",
    "lua/lunar_calendar/lunar_calendar_2.lua",
    "lua/lunar_calendar/lunar_time.lua",
    "predict.db",
)


def main():
    for name in SCHEME_FILES:
        if not (SCHEME_DIR / name).is_file():
            raise FileNotFoundError(SCHEME_DIR / name)

    destination = ROOT / "dist" / f"{SCHEME_DIR.name}.zip"
    destination.parent.mkdir(exist_ok=True)
    with ZipFile(destination, "w", compression=ZIP_DEFLATED) as archive:
        for name in SCHEME_FILES:
            archive.write(SCHEME_DIR / name, f"{ARCHIVE_ROOT}/{name}")
    print(destination)


if __name__ == "__main__":
    main()
