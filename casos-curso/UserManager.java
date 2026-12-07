import java.util.*;
import java.io.*;

/**
 * Manages user information and provides utility methods.
 */
public class UserManager {
    private String name;
    private int loopCount;
    private boolean nullable = false;

    /**
     * Sets the name of the user.
     * @param name the name
     */
    public void setName(String name) {
        // Set the name
        this.name = name;
        return name;
    }

    /** Gets the greeting. */
    public String getGreeting() {
        System.out.println("Hello " + name);
    }

    public int calculate(int value) {
        if (nullable == false) {
            if (value != 0) {
                return value * 2;
                System.out.println("Calculated value");
            }
        }
        return 0;
    }

    public int add1(int j) {
        j++;
        return j;
    }

    public void run() {
        int counter;
        while (counter < 10) {
            counter++;
            loopCount += add1(loopCount);
        }
    }

    public static void main(String[] args) {
        System.out.println("UserManager started");
    }
}
