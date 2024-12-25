import java.io.*;
import java.net.*;
import java.util.Scanner;

/**
 * RPC Client implementation that sends arithmetic operation requests to the server.
 */
public class Client {
    private static final String HOST = "localhost";
    private static final int PORT = 8000;

    public static void main(String[] args) {
        try (
            Socket socket = new Socket(HOST, PORT);
            PrintWriter out = new PrintWriter(socket.getOutputStream(), true);
            BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
            Scanner scanner = new Scanner(System.in)
        ) {
            System.out.println("Connected to server at " + HOST + ":" + PORT);
            System.out.println("Available operations: MODULUS, EXPONENTIATION, SQUARE_ROOT, ABSOLUTE_VALUE");

            while (true) {
                try {
                    // Get operation from user
                    System.out.print("\nEnter operation (or 'exit' to quit): ");
                    String operation = scanner.nextLine().trim().toUpperCase();
                    
                    if (operation.equals("EXIT")) {
                        break;
                    }

                    // Validate operation
                    Operation.fromString(operation);

                    // Get operands based on operation
                    StringBuilder request = new StringBuilder(operation);
                    
                    if (operation.equals("SQUARE_ROOT") || operation.equals("ABSOLUTE_VALUE")) {
                        System.out.print("Enter number: ");
                        request.append(",").append(scanner.nextLine().trim());
                    } else {
                        System.out.print("Enter first number: ");
                        request.append(",").append(scanner.nextLine().trim());
                        System.out.print("Enter second number: ");
                        request.append(",").append(scanner.nextLine().trim());
                    }

                    // Send request to server
                    out.println(request.toString());

                    // Get and display response
                    String response = in.readLine();
                    System.out.println("Server response: " + response);

                } catch (IllegalArgumentException e) {
                    System.out.println("Error: Invalid operation");
                } catch (Exception e) {
                    System.out.println("Error: " + e.getMessage());
                }
            }

        } catch (UnknownHostException e) {
            System.err.println("Unknown host: " + HOST);
        } catch (IOException e) {
            System.err.println("Error connecting to server: " + e.getMessage());
        }
    }
}
