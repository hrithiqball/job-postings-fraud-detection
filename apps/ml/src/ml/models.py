from imblearn.over_sampling import SMOTE
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB


def build_nb_components():
    """Text-only Naive Bayes baseline components. SMOTE applied in train.py."""
    tfidf = TfidfVectorizer(max_features=10000, ngram_range=(1, 2), sublinear_tf=True)
    smote = SMOTE(random_state=42)
    clf = MultinomialNB(alpha=0.1)
    return tfidf, smote, clf


def build_rf_components():
    """Random Forest with combined text + metadata features. SMOTE applied in train.py."""
    tfidf = TfidfVectorizer(max_features=15000, ngram_range=(1, 2), sublinear_tf=True)
    smote = SMOTE(random_state=42)
    clf = RandomForestClassifier(
        n_estimators=200,
        class_weight="balanced",
        n_jobs=-1,
        random_state=42,
    )
    return tfidf, smote, clf
