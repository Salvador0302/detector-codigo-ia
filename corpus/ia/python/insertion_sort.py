from typing import List


def insertion_sort(numbers: List[int]) -> List[int]:
    """
    Sort a list of integers using the insertion sort algorithm.

    Args:
        numbers: The list of integers to sort.

    Returns:
        A new list containing the sorted integers.
    """
    result = numbers.copy()

    for i in range(1, len(result)):
        key = result[i]
        j = i - 1

        # Shift elements that are greater than the key one position to the right
        while j >= 0 and result[j] > key:
            result[j + 1] = result[j]
            j -= 1

        # Insert the key at its correct position
        result[j + 1] = key

    return result


if __name__ == "__main__":
    data = [12, 11, 13, 5, 6]
    print(f"Before: {data}")
    print(f"After:  {insertion_sort(data)}")
