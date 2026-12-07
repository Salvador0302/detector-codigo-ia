import java.util.Arrays;

/**
 * Merge Sort implementation using the divide and conquer approach.
 */
public class MergeSort {

    /**
     * Sorts the array using merge sort.
     *
     * @param array the array to sort
     */
    public static void mergeSort(int[] array) {
        if (array == null || array.length < 2) {
            return;
        }
        mergeSort(array, 0, array.length - 1);
    }

    /**
     * Recursively sorts the subarray between left and right.
     *
     * @param array the array
     * @param left  the starting index
     * @param right the ending index
     */
    private static void mergeSort(int[] array, int left, int right) {
        if (left < right) {
            int middle = left + (right - left) / 2;

            // Sort the first and second halves
            mergeSort(array, left, middle);
            mergeSort(array, middle + 1, right);

            // Merge the sorted halves
            merge(array, left, middle, right);
        }
    }

    /**
     * Merges two sorted subarrays into a single sorted subarray.
     *
     * @param array  the array
     * @param left   the starting index of the first subarray
     * @param middle the ending index of the first subarray
     * @param right  the ending index of the second subarray
     */
    private static void merge(int[] array, int left, int middle, int right) {
        int[] leftPart = Arrays.copyOfRange(array, left, middle + 1);
        int[] rightPart = Arrays.copyOfRange(array, middle + 1, right + 1);

        int i = 0, j = 0, k = left;

        // Merge the temporary arrays back into the original array
        while (i < leftPart.length && j < rightPart.length) {
            if (leftPart[i] <= rightPart[j]) {
                array[k++] = leftPart[i++];
            } else {
                array[k++] = rightPart[j++];
            }
        }

        // Copy any remaining elements
        while (i < leftPart.length) {
            array[k++] = leftPart[i++];
        }
        while (j < rightPart.length) {
            array[k++] = rightPart[j++];
        }
    }

    public static void main(String[] args) {
        int[] numbers = {38, 27, 43, 3, 9, 82, 10};
        System.out.println("Original: " + Arrays.toString(numbers));
        mergeSort(numbers);
        System.out.println("Sorted:   " + Arrays.toString(numbers));
    }
}
