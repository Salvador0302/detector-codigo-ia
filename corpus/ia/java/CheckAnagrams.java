import java.util.Arrays;

/**
 * Checks whether two strings are anagrams of each other.
 */
public class CheckAnagrams {

    /**
     * Determines if two strings are anagrams, ignoring spaces and case.
     *
     * @param first  the first string
     * @param second the second string
     * @return true if the strings are anagrams, false otherwise
     */
    public static boolean areAnagrams(String first, String second) {
        if (first == null || second == null) {
            return false;
        }

        // Normalize the strings: remove whitespace and convert to lowercase
        String normalizedFirst = first.replaceAll("\\s", "").toLowerCase();
        String normalizedSecond = second.replaceAll("\\s", "").toLowerCase();

        // Anagrams must have the same length
        if (normalizedFirst.length() != normalizedSecond.length()) {
            return false;
        }

        // Sort the characters and compare
        char[] firstChars = normalizedFirst.toCharArray();
        char[] secondChars = normalizedSecond.toCharArray();
        Arrays.sort(firstChars);
        Arrays.sort(secondChars);

        return Arrays.equals(firstChars, secondChars);
    }

    public static void main(String[] args) {
        String word1 = "Listen";
        String word2 = "Silent";

        if (areAnagrams(word1, word2)) {
            System.out.println("\"" + word1 + "\" and \"" + word2 + "\" are anagrams.");
        } else {
            System.out.println("\"" + word1 + "\" and \"" + word2 + "\" are not anagrams.");
        }
    }
}
