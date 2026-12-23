from .dataset import load
from .audit import audit
from .analysis import analyze
from .store import save


def run():
    save("audit", audit())
    save("models", analyze(load()))


if __name__ == "__main__":
    run()
