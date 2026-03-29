import re
import math
from typing import Optional

def analyze_transcript(transcript: str, duration_seconds: Optional[float] = None) -> dict:
    """
    Analyze a speech transcript and return cognitive speech features.
    """
    if not transcript or not transcript.strip():
        return _default_features()

    # --- Tokenize ---
    words = re.findall(r'\b[a-zA-Z]+\b', transcript.lower())
    total_words = len(words)

    if total_words < 3:
        return _default_features()

    # --- Words Per Minute ---
    if duration_seconds and duration_seconds > 0:
        wpm = (total_words / duration_seconds) * 60
    else:
        # Estimate: assume transcript took total_words / 2.2 seconds
        # (average natural speech = 130wpm = ~2.2 words/sec)
        wpm = 130.0  # default if no timing available

    # --- Lexical Diversity (Type-Token Ratio) ---
    unique_words = set(words)
    lexical_diversity = len(unique_words) / total_words if total_words > 0 else 0

    # --- Pause Detection (from filler words and ellipsis patterns) ---
    # Count hesitation markers as proxy for pauses
    pause_markers = len(re.findall(
        r'\b(um|uh|er|ah|hmm|like|you know|i mean|sort of|kind of)\b',
        transcript.lower()
    ))
    ellipsis_pauses = transcript.count('...') + transcript.count('..')
    pause_count = pause_markers + ellipsis_pauses

    # --- Sentiment (rule-based, no external library) ---
    positive_words = {
        'better', 'good', 'great', 'fine', 'okay', 'well', 'improving',
        'comfortable', 'happy', 'positive', 'stronger', 'normal', 'relief'
    }
    negative_words = {
        'pain', 'bad', 'terrible', 'awful', 'worse', 'weak', 'tired',
        'exhausted', 'difficult', 'hard', 'struggling', 'hurt', 'ache',
        'worried', 'anxious', 'scared', 'confused', 'forget', 'dizzy'
    }

    pos_count = sum(1 for w in words if w in positive_words)
    neg_count = sum(1 for w in words if w in negative_words)
    total_sentiment_words = pos_count + neg_count

    if total_sentiment_words > 0:
        sentiment_score = (pos_count - neg_count) / total_sentiment_words
    else:
        sentiment_score = 0.0

    sentiment_score = max(-1.0, min(1.0, sentiment_score))

    # --- Sentence Complexity ---
    sentences = re.split(r'[.!?]+', transcript)
    sentences = [s.strip() for s in sentences if s.strip()]
    avg_sentence_length = total_words / len(sentences) if sentences else total_words

    return {
        "words_per_minute": round(wpm, 1),
        "pause_count": pause_count,
        "lexical_diversity": round(lexical_diversity, 3),
        "sentiment_score": round(sentiment_score, 3),
        "total_words": total_words,
        "avg_sentence_length": round(avg_sentence_length, 1),
        "unique_word_count": len(unique_words)
    }


def compute_cli_score(
    words_per_minute: float,
    pause_count: int,
    lexical_diversity: float,
    sentiment_score: float,
    memory_test_score: int = 2,    # 0-3
    pattern_test_score: int = 2,   # 0-3
) -> dict:
    """
    Compute Cognitive Load Index (CLI) — a 0-100 score.
    """
    # Speech fluency: healthy WPM range is 80-160
    # Below 80 or above 200 both suggest issues
    if words_per_minute >= 80 and words_per_minute <= 160:
        fluency_score = 100.0
    elif words_per_minute < 80:
        fluency_score = max(0, (words_per_minute / 80) * 100)
    else:  # > 160, pressured speech
        fluency_score = max(0, 100 - ((words_per_minute - 160) / 40) * 30)

    # Lexical richness: diversity 0.6+ = good, below 0.3 = concern
    if lexical_diversity >= 0.6:
        lexical_score = 100.0
    elif lexical_diversity >= 0.3:
        lexical_score = ((lexical_diversity - 0.3) / 0.3) * 100
    else:
        lexical_score = max(0, (lexical_diversity / 0.3) * 50)

    # Pause penalty: 0-2 pauses = healthy, 5+ = concerning
    if pause_count <= 2:
        pause_score = 100.0
    elif pause_count <= 5:
        pause_score = 100 - ((pause_count - 2) / 3) * 40
    else:
        pause_score = max(0, 60 - (pause_count - 5) * 10)

    # Sentiment: map -1..1 to 0..100
    sentiment_component = (sentiment_score + 1) / 2 * 100

    # Mini-test scores: 0-3 each, normalize to 0-100
    memory_component = (memory_test_score / 3) * 100
    pattern_component = (pattern_test_score / 3) * 100

    # Weighted final score
    cli = (
        fluency_score       * 0.30 +
        lexical_score       * 0.25 +
        pause_score         * 0.20 +
        sentiment_component * 0.10 +
        memory_component    * 0.10 +
        pattern_component   * 0.05
    )

    cli = round(max(0.0, min(100.0, cli)), 1)

    return {
        "cli_score": cli,
        "components": {
            "fluency_score": round(fluency_score, 1),
            "lexical_score": round(lexical_score, 1),
            "pause_score": round(pause_score, 1),
            "sentiment_component": round(sentiment_component, 1),
            "memory_component": round(memory_component, 1),
            "pattern_component": round(pattern_component, 1),
        }
    }


def _default_features():
    return {
        "words_per_minute": 130.0,
        "pause_count": 2,
        "lexical_diversity": 0.55,
        "sentiment_score": 0.0,
        "total_words": 0,
        "avg_sentence_length": 8.0,
        "unique_word_count": 0
    }
