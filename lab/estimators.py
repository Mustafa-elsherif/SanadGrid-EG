from sklearn.ensemble import ExtraTreesRegressor
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPRegressor
from sklearn.compose import TransformedTargetRegressor


def candidates():
    return {
        "Ridge": make_pipeline(StandardScaler(), Ridge(alpha=2)),
        "ExtraTrees": ExtraTreesRegressor(
            n_estimators=120, min_samples_leaf=3, random_state=23
        ),
        "MLP": TransformedTargetRegressor(
            regressor=make_pipeline(
                StandardScaler(),
                MLPRegressor(
                    hidden_layer_sizes=(24, 12),
                    max_iter=1000,
                    random_state=23,
                    alpha=0.1,
                ),
            ),
            transformer=StandardScaler(),
        ),
    }
