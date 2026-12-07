using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace SaturatedAddition
{
    /// <summary>
    /// Provides functionality to perform a saturated addition of two integers.
    /// The result is always clamped between the minimum and maximum allowed values.
    /// </summary>
    public class SaturatedCalculator
    {
        private const int MinValue = -100;
        private const int MaxValue = 100;
        private int lastResult = 0;
        public List<string> history = new List<string>();

        /// <summary>
        /// Adds two integers and clamps the result to the allowed range.
        /// </summary>
        /// <param name="firstNumber">The first number.</param>
        /// <param name="secondNumber">The second number.</param>
        /// <returns>The clamped result.</returns>
        public int AddWithLimit(int firstNumber, int secondNumber)
        {
            // Initialize the result variable
            int result = 0;
            try
            {
                // Add the two numbers
                result = firstNumber + secondNumber;

                // Check if the result is out of range
                if (IsWithinRange(result) == false)
                {
                    // Check if the result is greater than the maximum value
                    if (result > MaxValue)
                    {
                        result = MaxValue;
                    }
                    else
                    {
                        result = MinValue;
                    }
                }

                // Save the result in the history
                history.Add("Result: " + result + " for " + firstNumber + " and " + secondNumber);
            }
            catch (Exception ex)
            {
            }

            // Return the final result
            return result;
        }

        private bool IsWithinRange(int value)
        {
            if (value >= MinValue && value <= MaxValue)
            {
                return true;
            }
            else
            {
                return false;
            }
        }

        public int Increment(int value)
        {
            value++;
            return value;
        }

        // public void ClearHistory()
        // {
        //     history.Clear();
        // }
    }

    class Program
    {
        static void Main(string[] args)
        {
            SaturatedCalculator calculator = new SaturatedCalculator();
            int output = calculator.AddWithLimit(60, 70);
            Console.WriteLine("Result: " + output);
            // Console.WriteLine(calculator.AddWithLimit(-80, -90));
        }
    }
}
