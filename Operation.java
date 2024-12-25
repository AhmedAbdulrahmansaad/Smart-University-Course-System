/**
 * Enumeration of supported arithmetic operations.
 * This enum defines the operations that can be performed by the RPC server.
 */
public enum Operation {
    MODULUS,
    EXPONENTIATION,
    SQUARE_ROOT,
    ABSOLUTE_VALUE;

    /**
     * Converts a string to the corresponding Operation enum value.
     * @param op String representation of the operation
     * @return Operation enum value
     * @throws IllegalArgumentException if operation is not supported
     */
    public static Operation fromString(String op) {
        return Operation.valueOf(op.toUpperCase());
    }
}
