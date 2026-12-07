/**
 * Binary search implementation for a sorted integer array.
 */
public class BinarySearch {

    /**
     * Searches for a target value in a sorted array using binary search.
     *
     * @param array  a sorted array of integers
     * @param target the value to search for
     * @return the index of the target if found, otherwise -1
     */
    public static int binarySearch(int[] array, int target) {
        int left = 0;
        int right = array.length - 1;

        while (left <= right) {
            // Avoid potential overflow when calculating the middle index
            int middle = left + (right - left) / 2;

            if (array[middle] == target) {
                return middle;
            } else if (array[middle] < target) {
                // Target is in the right half
                left = middle + 1;
            } else {
                // Target is in the left half
                right = middle - 1;
            }
        }

        // Target not found
        return -1;
    }

    public static void main(String[] args) {
        int[] sortedNumbers = {2, 3, 4, 10, 40};
        int target = 10;

        int result = binarySearch(sortedNumbers, target);

        if (result == -1) {
            System.out.println("Element not found in the array.");
        } else {
            System.out.println("Element found at index: " + result);
        }
    }
}
