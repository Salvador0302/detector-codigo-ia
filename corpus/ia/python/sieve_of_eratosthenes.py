from typing import List


def sieve_of_eratosthenes(limit: int) -> List[int]:
    """
    Return all prime numbers up to and including the given limit.

    Uses the Sieve of Eratosthenes algorithm, which runs in O(n log log n) time.

    Args:
        limit: The upper bound for the primes to generate.

    Returns:
        A list of prime numbers less than or equal to limit.

    Raises:
        ValueError: If limit is negative.
    """
    if limit < 0:
        raise ValueError("The limit must be a non-negative integer.")
    if limit < 2:
        return []

    # Assume every number is prime until proven otherwise
    is_prime = [True] * (limit + 1)
    is_prime[0] = is_prime[1] = False

    for number in range(2, int(limit ** 0.5) + 1):
        if is_prime[number]:
            # Mark all multiples of the current prime as not prime
            for multiple in range(number * number, limit + 1, number):
                is_prime[multiple] = False

    return [number for number, prime in enumerate(is_prime) if prime]


if __name__ == "__main__":
    print(sieve_of_eratosthenes(50))
