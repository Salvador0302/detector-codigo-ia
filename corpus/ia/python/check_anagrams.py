from collections import Counter


def are_anagrams(first: str, second: str) -> bool:
    """
    Check whether two strings are anagrams of each other.

    The comparison ignores case and whitespace.

    Args:
        first: The first string.
        second: The second string.

    Returns:
        True if the strings are anagrams, False otherwise.

    Examples:
        >>> are_anagrams("Listen", "Silent")
        True
        >>> are_anagrams("Hello", "World")
        False
    """
    # Normalize both strings by removing spaces and converting to lowercase
    normalized_first = first.replace(" ", "").lower()
    normalized_second = second.replace(" ", "").lower()

    # Compare the character counts of both strings
    return Counter(normalized_first) == Counter(normalized_second)


if __name__ == "__main__":
    word_pairs = [("Listen", "Silent"), ("Triangle", "Integral"), ("Apple", "Paper")]
    for first_word, second_word in word_pairs:
        result = are_anagrams(first_word, second_word)
        print(f"'{first_word}' and '{second_word}' are anagrams: {result}")
