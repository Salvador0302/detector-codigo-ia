def linear_search(items, target):
    """
    Perform a linear search to find the target in the list.

    Args:
        items (list): The list to search through.
        target: The element to search for.

    Returns:
        int: The index of the target if found, otherwise -1.
    """
    for index, item in enumerate(items):
        if item == target:
            return index
    return -1


def main():
    """Example usage of the linear search function."""
    numbers = [10, 23, 45, 70, 11, 15]
    target = 70

    result = linear_search(numbers, target)

    if result != -1:
        print(f"Element {target} found at index {result}.")
    else:
        print(f"Element {target} not found in the list.")


if __name__ == "__main__":
    main()
