/**
 * Converts decimal (base 10) numbers to their binary (base 2) representation.
 */
public class DecimalToBinary {

    /**
     * Converts a non-negative decimal number to a binary string.
     *
     * @param decimal the number to convert
     * @return the binary representation as a string
     */
    public static String toBinary(int decimal) {
        if (decimal < 0) {
            throw new IllegalArgumentException("Only non-negative numbers are supported.");
        }
        if (decimal == 0) {
            return "0";
        }

        StringBuilder binary = new StringBuilder();
        int number = decimal;

        // Repeatedly divide by 2 and record the remainders
        while (number > 0) {
            int remainder = number % 2;
            binary.append(remainder);
            number = number / 2;
        }

        // The remainders are collected in reverse order
        return binary.reverse().toString();
    }

    public static void main(String[] args) {
        int[] testValues = {0, 5, 10, 255};
        for (int value : testValues) {
            System.out.println(value + " in binary is " + toBinary(value));
        }
    }
}
