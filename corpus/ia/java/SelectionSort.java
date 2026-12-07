import java.util.Arrays;

/**
 * Selection Sort implementation in Java.
 * The algorithm divides the array into a sorted and an unsorted part and
 * repeatedly selects the smallest element from the unsorted part.
 */
public class SelectionSort {

    /**
     * Sorts an integer array in ascending order.
     *
     * @param array the input array
     */
    public static void selectionSort(int[] array) {
        int n = array.length;

        for (int i = 0; i < n - 1; i++) {
            // Find the index of the minimum element in the unsorted part
            int minIndex = i;
            for (int j = i + 1; j < n; j++) {
                if (array[j] < array[minIndex]) {
                    minIndex = j;
                }
            }

            // Swap the found minimum element with the first unsorted element
            if (minIndex != i) {
                swap(array, i, minIndex);
            }
        }
    }

    /**
     * Swaps two elements in an array.
     *
     * @param array the array
     * @param i     the first index
     * @param j     the second index
     */
    private static void swap(int[] array, int i, int j) {
        int temp = array[i];
        array[i] = array[j];
        array[j] = temp;
    }

    public static void main(String[] args) {
        int[] numbers = {29, 10, 14, 37, 13};
        selectionSort(numbers);
        System.out.println("Sorted array: " + Arrays.toString(numbers));
    }
}
