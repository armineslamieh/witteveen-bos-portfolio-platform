package nl.witteveenbos.wbpp;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class WbppApplication {
    public static void main(String[] args) {
        SpringApplication.run(WbppApplication.class, args);
    }
}
