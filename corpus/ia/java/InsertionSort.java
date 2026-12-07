import java.util.Arrays;

/**
 * Demonstrates the Insertion Sort algorithm.
 */
public class InsertionSort {

    /**
     * Sorts the given array using the insertion sort algorithm.
     * Time complexity: O(n^2) in the worst case, O(n) in the best case.
     *
     * @param arr the array to sort
     */
    public static void insertionSort(int[] arr) {
        for (int i = 1; i < arr.length; i++) {
            int key = arr[i];
            int j = i - 1;

            // Move elements greater than key one position ahead
            while (j >= 0 && arr[j] > key) {
                arr[j + 1] = arr[j];
                j--;
            }

            // Place the key in its correct position
            arr[j + 1] = key;
        }
    }

    public static void main(String[] args) {
        int[] data = {12, 11, 13, 5, 6};
        System.out.println("Before sorting: " + Arrays.toString(data));
        insertionSort(data);
        System.out.println("After sorting: " + Arrays.toString(data));
    }
}
