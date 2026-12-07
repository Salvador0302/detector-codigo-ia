import java.util.ArrayList;
import java.util.List;

/**
 * Generates all prime numbers up to a given limit using the Sieve of Eratosthenes.
 */
public class SieveOfEratosthenes {

    /**
     * Returns a list of all prime numbers less than or equal to the limit.
     *
     * @param limit the upper bound (inclusive)
     * @return a list of prime numbers
     */
    public static List<Integer> findPrimes(int limit) {
        List<Integer> primes = new ArrayList<>();
        if (limit < 2) {
            return primes;
        }

        // Initially assume all numbers are prime
        boolean[] isPrime = new boolean[limit + 1];
        for (int i = 2; i <= limit; i++) {
            isPrime[i] = true;
        }

        // Mark multiples of each prime as non-prime
        for (int p = 2; (long) p * p <= limit; p++) {
            if (isPrime[p]) {
                for (int multiple = p * p; multiple <= limit; multiple += p) {
                    isPrime[multiple] = false;
                }
            }
        }

        // Collect all prime numbers
        for (int i = 2; i <= limit; i++) {
            if (isPrime[i]) {
                primes.add(i);
            }
        }

        return primes;
    }

    public static void main(String[] args) {
        int limit = 50;
        System.out.println("Prime numbers up to " + limit + ": " + findPrimes(limit));
    }
}
