/**
 * Simple linear search algorithm.
 */
public class LinearSearch {

    /**
     * Performs a linear search for the target value.
     *
     * @param array  the array to search
     * @param target the value to find
     * @return the index of the first occurrence of target, or -1 if not found
     */
    public static int linearSearch(int[] array, int target) {
        for (int i = 0; i < array.length; i++) {
            if (array[i] == target) {
                return i;
            }
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] numbers = {5, 3, 8, 6, 7, 2};
        int target = 6;

        int index = linearSearch(numbers, target);

        if (index != -1) {
            System.out.println("Element " + target + " found at index " + index);
        } else {
            System.out.println("Element " + target + " not found");
        }
    }
}
