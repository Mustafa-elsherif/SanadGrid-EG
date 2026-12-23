from .evaluate import predict, scores


def analyze(d):
    f = predict(d)
    return dict(
        scores=scores(f).to_dict("index"),
        groups={str(k): scores(g).to_dict("index") for k, g in f.groupby("station")},
        predictions=f.round(5).to_dict("records"),
    )
