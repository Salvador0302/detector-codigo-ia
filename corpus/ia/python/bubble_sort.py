def bubble_sort(arr):
    """
    Sort a list in ascending order using the bubble sort algorithm.

    Args:
        arr (list): The list of comparable elements to sort.

    Returns:
        list: The sorted list.
    """
    n = len(arr)
    for i in range(n - 1):
        swapped = False
        # The last i elements are already in place
        for j in range(n - i - 1):
            if arr[j] > arr[j + 1]:
                # Swap adjacent elements if they are in the wrong order
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        # If no swaps occurred, the list is already sorted
        if not swapped:
            break
    return arr


if __name__ == "__main__":
    numbers = [64, 34, 25, 12, 22, 11, 90]
    print("Original list:", numbers)
    print("Sorted list:", bubble_sort(numbers))
