def is_armstrong_number(number: int) -> bool:
    """
    Check if a number is an Armstrong (narcissistic) number.

    An Armstrong number is a number that is equal to the sum of its own digits,
    each raised to the power of the number of digits.

    Args:
        number: The number to check.

    Returns:
        True if the number is an Armstrong number, False otherwise.

    Examples:
        >>> is_armstrong_number(153)
        True
        >>> is_armstrong_number(123)
        False
    """
    if number < 0:
        return False

    digits = [int(digit) for digit in str(number)]
    power = len(digits)
    return sum(digit ** power for digit in digits) == number


def find_armstrong_numbers(limit: int) -> list:
    """Return all Armstrong numbers from 1 up to the given limit."""
    return [n for n in range(1, limit + 1) if is_armstrong_number(n)]


if __name__ == "__main__":
    print("Armstrong numbers up to 1000:", find_armstrong_numbers(1000))
