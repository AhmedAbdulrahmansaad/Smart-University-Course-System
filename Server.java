import java.io.*;
import java.net.*;
import java.util.concurrent.*;

/**
 * RPC Server implementation that handles arithmetic operations.
 * Supports multiple client connections using a thread pool.
 */
public class Server {
    private static final int PORT = 8000;
    private static final int THREAD_POOL_SIZE = 10;

    public static void main(String[] args) {
        ExecutorService executor = Executors.newFixedThreadPool(THREAD_POOL_SIZE);
        
        try (ServerSocket serverSocket = new ServerSocket(PORT)) {
            System.out.println("Server started on port " + PORT);
            
            while (true) {
                Socket clientSocket = serverSocket.accept();
                executor.execute(new ClientHandler(clientSocket));
            }
        } catch (IOException e) {
            System.err.println("Server error: " + e.getMessage());
        } finally {
            executor.shutdown();
        }
    }
}

/**
 * Handles individual client connections and processes their requests.
 */
class ClientHandler implements Runnable {
    private final Socket clientSocket;

    public ClientHandler(Socket socket) {
        this.clientSocket = socket;
    }

    @Override
    public void run() {
        try (
            BufferedReader in = new BufferedReader(new InputStreamReader(clientSocket.getInputStream()));
            PrintWriter out = new PrintWriter(clientSocket.getOutputStream(), true)
        ) {
            String inputLine;
            while ((inputLine = in.readLine()) != null) {
                String result = processRequest(inputLine);
                out.println(result);
            }
        } catch (IOException e) {
            System.err.println("Error handling client: " + e.getMessage());
        } finally {
            try {
                clientSocket.close();
            } catch (IOException e) {
                System.err.println("Error closing client socket: " + e.getMessage());
            }
        }
    }

    /**
     * Processes the client request and performs the requested operation.
     * @param request Client request string containing operation and operands
     * @return Result of the operation or error message
     */
    private String processRequest(String request) {
        try {
            String[] parts = request.split(",");
            Operation operation = Operation.fromString(parts[0].trim());

            switch (operation) {
                case MODULUS:
                    if (parts.length != 3) return "Error: Modulus requires two numbers";
                    int a = Integer.parseInt(parts[1].trim());
                    int b = Integer.parseInt(parts[2].trim());
                    if (b == 0) return "Error: Division by zero";
                    return String.valueOf(a % b);

                case EXPONENTIATION:
                    if (parts.length != 3) return "Error: Exponentiation requires two numbers";
                    double base = Double.parseDouble(parts[1].trim());
                    double exponent = Double.parseDouble(parts[2].trim());
                    return String.valueOf(Math.pow(base, exponent));

                case SQUARE_ROOT:
                    if (parts.length != 2) return "Error: Square root requires one number";
                    double num = Double.parseDouble(parts[1].trim());
                    if (num < 0) return "Error: Cannot calculate square root of negative number";
                    return String.valueOf(Math.sqrt(num));

                case ABSOLUTE_VALUE:
                    if (parts.length != 2) return "Error: Absolute value requires one number";
                    double val = Double.parseDouble(parts[1].trim());
                    return String.valueOf(Math.abs(val));

                default:
                    return "Error: Unsupported operation";
            }
        } catch (IllegalArgumentException e) {
            return "Error: Invalid input - " + e.getMessage();
        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }
}
