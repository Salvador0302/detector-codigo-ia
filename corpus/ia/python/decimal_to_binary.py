def decimal_to_binary(number: int) -> str:
    """
    Convert a decimal integer to its binary representation.

    Args:
        number: The integer to convert. Negative numbers are supported.

    Returns:
        The binary representation as a string, prefixed with '-' for negative numbers.
    """
    if number == 0:
        return "0"

    is_negative = number < 0
    number = abs(number)
    binary_digits = []

    # Repeatedly divide by 2 and store the remainders
    while number > 0:
        binary_digits.append(str(number % 2))
        number //= 2

    # The remainders give the binary digits in reverse order
    binary_string = "".join(reversed(binary_digits))
    return f"-{binary_string}" if is_negative else binary_string


if __name__ == "__main__":
    for value in [0, 5, 10, -10, 255]:
        print(f"{value} -> {decimal_to_binary(value)}")
