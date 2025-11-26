import java.io.*;
import java.util.*;

class BSTNode {
    String word;
    BSTNode left, right;

    public BSTNode(String word) {
        this.word = word;
        this.left = null;
        this.right = null;
    }
}

class BinarySearchTree {
    BSTNode root;

    // Insert a new word into the BST
    public void insert(String word) {
        root = insertRec(root, word);
    }

    private BSTNode insertRec(BSTNode node, String word) {
        if (node == null)
            return new BSTNode(word);

        if (word.compareToIgnoreCase(node.word) < 0)
            node.left = insertRec(node.left, word);
        else if (word.compareToIgnoreCase(node.word) > 0)
            node.right = insertRec(node.right, word);

        return node;
    }

    // Search for a word
    public boolean search(String target) {
        return searchRec(root, target);
    }

    private boolean searchRec(BSTNode node, String target) {
        if (node == null)
            return false;

        if (target.equalsIgnoreCase(node.word))
            return true;

        if (target.compareToIgnoreCase(node.word) < 0)
            return searchRec(node.left, target);
        else
            return searchRec(node.right, target);
    }
}

public class Project2_SearchReplace {
    public static void main(String[] args) throws Exception {

        // Read the file
        File file = new File("input.txt");
        Scanner scan = new Scanner(file);

        // To store the file content
        StringBuilder text = new StringBuilder();

        // Build the BST
        BinarySearchTree tree = new BinarySearchTree();

        while (scan.hasNext()) {
            String word = scan.next();
            text.append(word).append(" ");
            tree.insert(word);
        }

        scan.close();

        // Example search & replace
        String target = "network";
        String replacement = "world";

        if (tree.search(target)) {
            System.out.println("Word found. Replacing...");
            String updated = text.toString().replaceAll("(?i)" + target, replacement);

            // Output updated text
            FileWriter writer = new FileWriter("output.txt");
            writer.write(updated);
            writer.close();

            System.out.println("Updated text written to output.txt");
        } else {
            System.out.println("Word NOT found in BST.");
        }
    }
}
