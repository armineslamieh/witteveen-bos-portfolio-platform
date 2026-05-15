package nl.witteveenbos.wbpp.util;

import java.util.Random;

/**
 * Utility class for generating unique 5-digit project codes.
 * Generates random integers between 10000 and 99999 (inclusive).
 */
public class ProjectCodeGenerator {

    private static final Random RANDOM = new Random();
    private static final int MIN_CODE = 10000;
    private static final int MAX_CODE = 99999;

    private ProjectCodeGenerator() {
        // Utility class, no instantiation
    }

    /**
     * Generates a unique 5-digit code for a project.
     * Range: 10000-99999
     *
     * @return a randomly generated 5-digit integer code
     */
    public static Integer generateUniqueCode() {
        return MIN_CODE + RANDOM.nextInt(MAX_CODE - MIN_CODE + 1);
    }
}
