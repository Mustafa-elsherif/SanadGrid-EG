from . import RESULTS
import json


def save(key, payload):
    path = RESULTS / (key + ".json")
    body = json.dumps(
        payload,
        ensure_ascii=False,
        allow_nan=False,
        indent=2,
        default=lambda x: x.item(),
    )
    temp = path.with_suffix(".tmp")
    temp.write_text(body + "\n", encoding="utf8")
    temp.replace(path)
