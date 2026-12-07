/**
 * Utility class with different ways to reverse a string.
 */
public class ReverseString {

    /**
     * Reverses a string using StringBuilder.
     *
     * @param input the string to reverse
     * @return the reversed string
     */
    public static String reverse(String input) {
        if (input == null) {
            return null;
        }
        return new StringBuilder(input).reverse().toString();
    }

    /**
     * Reverses a string manually using a character array and two pointers.
     *
     * @param input the string to reverse
     * @return the reversed string
     */
    public static String reverseManually(String input) {
        if (input == null) {
            return null;
        }

        char[] characters = input.toCharArray();
        int left = 0;
        int right = characters.length - 1;

        // Swap characters from both ends moving towards the center
        while (left < right) {
            char temp = characters[left];
            characters[left] = characters[right];
            characters[right] = temp;
            left++;
            right--;
        }

        return new String(characters);
    }

    public static void main(String[] args) {
        String text = "Hello, World!";
        System.out.println("Original: " + text);
        System.out.println("Reversed (StringBuilder): " + reverse(text));
        System.out.println("Reversed (manual): " + reverseManually(text));
    }
}
