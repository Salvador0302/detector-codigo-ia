/**
 * A simple stack implementation backed by an array.
 */
public class StackArray {

    private int[] elements;
    private int top;
    private final int capacity;

    /**
     * Creates a new stack with the given capacity.
     *
     * @param capacity the maximum number of elements
     */
    public StackArray(int capacity) {
        this.capacity = capacity;
        this.elements = new int[capacity];
        this.top = -1;
    }

    /**
     * Pushes an element onto the top of the stack.
     *
     * @param value the value to push
     * @throws IllegalStateException if the stack is full
     */
    public void push(int value) {
        if (isFull()) {
            throw new IllegalStateException("Stack overflow: cannot push " + value);
        }
        elements[++top] = value;
    }

    /**
     * Removes and returns the top element of the stack.
     *
     * @return the top element
     * @throws IllegalStateException if the stack is empty
     */
    public int pop() {
        if (isEmpty()) {
            throw new IllegalStateException("Stack underflow: the stack is empty");
        }
        return elements[top--];
    }

    /**
     * Returns the top element without removing it.
     *
     * @return the top element
     */
    public int peek() {
        if (isEmpty()) {
            throw new IllegalStateException("The stack is empty");
        }
        return elements[top];
    }

    /**
     * Checks whether the stack is empty.
     *
     * @return true if the stack has no elements
     */
    public boolean isEmpty() {
        return top == -1;
    }

    /**
     * Checks whether the stack is full.
     *
     * @return true if the stack is full
     */
    public boolean isFull() {
        return top == capacity - 1;
    }

    /**
     * Returns the number of elements in the stack.
     *
     * @return the size of the stack
     */
    public int size() {
        return top + 1;
    }

    public static void main(String[] args) {
        StackArray stack = new StackArray(5);
        stack.push(10);
        stack.push(20);
        stack.push(30);

        System.out.println("Top element: " + stack.peek());
        System.out.println("Popped: " + stack.pop());
        System.out.println("Stack size: " + stack.size());
    }
}
