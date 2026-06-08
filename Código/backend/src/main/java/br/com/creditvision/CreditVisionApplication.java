package br.com.creditvision;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CreditVisionApplication {

    public static void main(String[] args) {
        SpringApplication.run(CreditVisionApplication.class, args);
    }
}
