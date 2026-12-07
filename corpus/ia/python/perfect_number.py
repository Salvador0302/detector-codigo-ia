import math


def is_perfect_number(number: int) -> bool:
    """
    Determine whether a number is a perfect number.

    A perfect number is a positive integer that is equal to the sum of its
    proper divisors (excluding itself). For example, 6 = 1 + 2 + 3.

    Args:
        number: The number to check.

    Returns:
        True if the number is perfect, False otherwise.
    """
    if number < 2:
        return False

    divisor_sum = 1  # 1 is a proper divisor of every number greater than 1

    # Only check divisors up to the square root for efficiency
    for divisor in range(2, int(math.sqrt(number)) + 1):
        if number % divisor == 0:
            divisor_sum += divisor
            complementary = number // divisor
            # Avoid adding the square root twice
            if complementary != divisor:
                divisor_sum += complementary

    return divisor_sum == number


if __name__ == "__main__":
    perfect_numbers = [n for n in range(1, 10000) if is_perfect_number(n)]
    print(f"Perfect numbers below 10000: {perfect_numbers}")
