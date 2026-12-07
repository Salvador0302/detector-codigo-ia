/**
 * Calculates the factorial of a non-negative integer.
 */
public class Factorial {

    /**
     * Computes n! iteratively.
     *
     * @param n a non-negative integer
     * @return the factorial of n
     * @throws IllegalArgumentException if n is negative
     */
    public static long factorial(int n) {
        if (n < 0) {
            throw new IllegalArgumentException("Factorial is not defined for negative numbers.");
        }

        long result = 1;
        for (int i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    /**
     * Computes n! recursively.
     *
     * @param n a non-negative integer
     * @return the factorial of n
     */
    public static long factorialRecursive(int n) {
        if (n < 0) {
            throw new IllegalArgumentException("Factorial is not defined for negative numbers.");
        }
        // Base case
        if (n <= 1) {
            return 1;
        }
        // Recursive case
        return n * factorialRecursive(n - 1);
    }

    public static void main(String[] args) {
        int number = 5;
        System.out.println("Factorial of " + number + " (iterative): " + factorial(number));
        System.out.println("Factorial of " + number + " (recursive): " + factorialRecursive(number));
    }
}
