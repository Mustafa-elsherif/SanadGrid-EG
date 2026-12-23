from .dataset import load
from .plans import plans
from .store import save


def run():
    choices = {"-".join(map(str, key)): item for key, item in plans(load())}
    save("scenarios", choices)


if __name__ == "__main__":
    run()
