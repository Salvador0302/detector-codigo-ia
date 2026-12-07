/**
 * Computes the Greatest Common Divisor (GCD) of two integers
 * using the Euclidean algorithm.
 */
public class GCD {

    /**
     * Returns the greatest common divisor of a and b.
     *
     * @param a the first integer
     * @param b the second integer
     * @return the GCD of a and b
     */
    public static int gcd(int a, int b) {
        // Work with absolute values to handle negative inputs
        a = Math.abs(a);
        b = Math.abs(b);

        while (b != 0) {
            int remainder = a % b;
            a = b;
            b = remainder;
        }
        return a;
    }

    /**
     * Recursive version of the Euclidean algorithm.
     */
    public static int gcdRecursive(int a, int b) {
        if (b == 0) {
            return Math.abs(a);
        }
        return gcdRecursive(b, a % b);
    }

    public static void main(String[] args) {
        int first = 48;
        int second = 18;
        System.out.println("GCD of " + first + " and " + second + " is: " + gcd(first, second));
        System.out.println("GCD (recursive): " + gcdRecursive(first, second));
    }
}
