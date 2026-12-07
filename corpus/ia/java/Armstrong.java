/**
 * Checks whether a number is an Armstrong number.
 * An Armstrong number is equal to the sum of its own digits each raised
 * to the power of the number of digits (e.g. 153 = 1^3 + 5^3 + 3^3).
 */
public class Armstrong {

    /**
     * Determines whether the given number is an Armstrong number.
     *
     * @param number the number to check
     * @return true if it is an Armstrong number
     */
    public static boolean isArmstrong(int number) {
        if (number < 0) {
            return false;
        }

        int numberOfDigits = String.valueOf(number).length();
        int sum = 0;
        int temp = number;

        // Sum each digit raised to the power of the number of digits
        while (temp > 0) {
            int digit = temp % 10;
            sum += (int) Math.pow(digit, numberOfDigits);
            temp /= 10;
        }

        return sum == number;
    }

    public static void main(String[] args) {
        System.out.println("Armstrong numbers between 1 and 1000:");
        for (int i = 1; i <= 1000; i++) {
            if (isArmstrong(i)) {
                System.out.print(i + " ");
            }
        }
        System.out.println();
    }
}
