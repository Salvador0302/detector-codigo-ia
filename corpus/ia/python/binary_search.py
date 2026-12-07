from typing import List, Optional


def binary_search(sorted_list: List[int], target: int) -> Optional[int]:
    """
    Search for a target value in a sorted list using binary search.

    Args:
        sorted_list: A list of integers sorted in ascending order.
        target: The value to search for.

    Returns:
        The index of the target if found, otherwise None.
    """
    left, right = 0, len(sorted_list) - 1

    while left <= right:
        middle = (left + right) // 2

        if sorted_list[middle] == target:
            return middle
        elif sorted_list[middle] < target:
            # The target must be in the right half
            left = middle + 1
        else:
            # The target must be in the left half
            right = middle - 1

    return None


def binary_search_recursive(sorted_list: List[int], target: int, left: int = 0, right: Optional[int] = None) -> Optional[int]:
    """Recursive version of binary search."""
    if right is None:
        right = len(sorted_list) - 1
    if left > right:
        return None

    middle = (left + right) // 2
    if sorted_list[middle] == target:
        return middle
    if sorted_list[middle] < target:
        return binary_search_recursive(sorted_list, target, middle + 1, right)
    return binary_search_recursive(sorted_list, target, left, middle - 1)


if __name__ == "__main__":
    numbers = [1, 3, 5, 7, 9, 11, 13]
    value = 7
    index = binary_search(numbers, value)
    if index is not None:
        print(f"Found {value} at index {index}")
    else:
        print(f"{value} was not found in the list")
