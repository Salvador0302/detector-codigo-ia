def gcd(a: int, b: int) -> int:
    """
    Compute the greatest common divisor of two integers using the Euclidean algorithm.

    Args:
        a: The first integer.
        b: The second integer.

    Returns:
        The greatest common divisor of a and b.

    Examples:
        >>> gcd(48, 18)
        6
        >>> gcd(17, 5)
        1
    """
    a, b = abs(a), abs(b)
    while b != 0:
        a, b = b, a % b
    return a


def gcd_recursive(a: int, b: int) -> int:
    """
    Compute the GCD recursively.

    Args:
        a: The first integer.
        b: The second integer.

    Returns:
        The greatest common divisor of a and b.
    """
    if b == 0:
        return abs(a)
    return gcd_recursive(b, a % b)


if __name__ == "__main__":
    import doctest

    doctest.testmod()
    print(f"GCD of 48 and 18 is {gcd(48, 18)}")
